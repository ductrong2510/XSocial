import User from '~/models/schemas/User.shema'
import databaseService from './database.services'
import { signToken, verifyToken } from '~/utils/jwt'
import { hashPassword } from '~/utils/crypto'
import { TokenType, UserVerifyStatus } from '~/constants/enums'
import { RegisterReqBody, UpdateMeReqBody } from '~/models/requests/Users.requests'
import { USERS_MESSAGES } from '~/constants/messages'
import RefreshToken from '~/models/schemas/RefreshTokens.schema'
import { ObjectId } from 'mongodb'
import ms from 'ms'
import Follower from '~/models/schemas/Follower.schema'
import { sendForgotPasswordEmail, sendVerifyRegisterEmail } from '~/utils/email'

class UsersService {
  private async signAccessToken({ user_id, verify }: { user_id: string; verify: UserVerifyStatus }) {
    return signToken({
      payload: {
        user_id,
        tokenType: TokenType.AccessToken,
        verify
      },
      privateKey: process.env.JWT_ACCESS_TOKEN_SECRET as string,
      options: {
        expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN as ms.StringValue
      }
    })
  }
  private async signRefreshToken({
    user_id,
    verify,
    exp
  }: {
    user_id: string
    verify: UserVerifyStatus
    exp?: number
  }) {
    if (exp) {
      return signToken({
        payload: {
          user_id,
          tokenType: TokenType.RefreshToken,
          verify,
          exp
        },
        privateKey: process.env.JWT_REFRESH_TOKEN_SECRET as string
      })
    }
    return signToken({
      payload: {
        user_id,
        tokenType: TokenType.RefreshToken,
        verify
      },
      privateKey: process.env.JWT_REFRESH_TOKEN_SECRET as string,
      options: {
        expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN as ms.StringValue
      }
    })
  }
  private async signAccessAndRefreshToken(payload: { user_id: string; verify: UserVerifyStatus }) {
    const [access_token, refresh_token] = await Promise.all([
      this.signAccessToken(payload),
      this.signRefreshToken(payload)
    ])
    return {
      access_token,
      refresh_token
    }
  }
  private decodedRefreshToken(refresh_token: string) {
    return verifyToken({
      token: refresh_token,
      secretOrPublicKey: process.env.JWT_REFRESH_TOKEN_SECRET as string
    })
  }
  async signEmailVerifyToken({ user_id, verify }: { user_id: string; verify: UserVerifyStatus }) {
    const email_verify_token = await signToken({
      payload: {
        user_id,
        tokenType: TokenType.EmailVerifyToken,
        verify
      },
      privateKey: process.env.JWT_EMAIL_VERIFY_TOKEN_SECRET as string,
      options: {
        expiresIn: process.env.EMAIL_VERIFY_TOKEN_EXPIRES_IN as ms.StringValue
      }
    })
    await databaseService.users.updateOne(
      { _id: new ObjectId(user_id) },
      {
        $set: {
          email_verify_token
        }
      }
    )
    return email_verify_token
  }
  async signForgotPasswordToken({ user_id, verify }: { user_id: string; verify: UserVerifyStatus }) {
    return signToken({
      payload: {
        user_id,
        tokenType: TokenType.ForgotPasswordToken,
        verify
      },
      privateKey: process.env.JWT_FORGOT_PASSWORD_TOKEN_SECRET as string,
      options: {
        expiresIn: process.env.FORGOT_PASSWORD_TOKEN_EXPIRES_IN as ms.StringValue
      }
    })
  }

  async checkExistEmail(email: string) {
    const user = await databaseService.users.findOne({ email })
    return Boolean(user)
  }

  async register(payload: RegisterReqBody) {
    const _id = new ObjectId()
    const user_id = _id.toString()
    const result = await databaseService.users.insertOne(
      new User({
        ...payload,
        _id,
        date_of_birth: new Date(payload.date_of_birth),
        password: hashPassword(payload.password),
        username: `user${user_id}`
      })
    )
    const [token, email_verify_token] = await Promise.all([
      this.signAccessAndRefreshToken({ user_id, verify: UserVerifyStatus.Unverified }),
      this.signEmailVerifyToken({ user_id, verify: UserVerifyStatus.Unverified })
    ])
    const { access_token, refresh_token } = token
    const { iat, exp } = await this.decodedRefreshToken(refresh_token)
    await databaseService.refresh_tokens.insertOne(
      new RefreshToken({
        token: refresh_token,
        user_id: new ObjectId(user_id),
        iat,
        exp
      })
    )
    try {
      await sendVerifyRegisterEmail(payload.email, email_verify_token)
      console.log('Gui VerifyRegisterEmail thanh cong!')
    } catch (error) {
      console.log('Chua gui duoc email')
    }
    return {
      access_token,
      refresh_token
    }
  }
  async login({ user_id, verify }: { user_id: string; verify: UserVerifyStatus }) {
    const { access_token, refresh_token } = await this.signAccessAndRefreshToken({ user_id, verify })
    const { iat, exp } = await this.decodedRefreshToken(refresh_token)
    await databaseService.refresh_tokens.insertOne(
      new RefreshToken({
        token: refresh_token,
        user_id: new ObjectId(user_id),
        iat,
        exp
      })
    )
    return {
      access_token,
      refresh_token
    }
  }
  async logout(refresh_token: string) {
    await databaseService.refresh_tokens.deleteOne({ token: refresh_token })
    return {
      message: USERS_MESSAGES.LOGOUT_SUCCESS
    }
  }
  async refreshToken({
    user_id,
    verify,
    refresh_token,
    exp
  }: {
    user_id: string
    verify: UserVerifyStatus
    refresh_token: string
    exp: number
  }) {
    const [new_access_token, new_refresh_token] = await Promise.all([
      this.signAccessToken({ user_id, verify }),
      this.signRefreshToken({ user_id, verify, exp }),
      databaseService.refresh_tokens.deleteOne({ token: refresh_token })
    ])
    const { iat } = await this.decodedRefreshToken(new_refresh_token)
    await databaseService.refresh_tokens.insertOne(
      new RefreshToken({
        user_id: new ObjectId(user_id),
        token: new_refresh_token,
        iat,
        exp
      })
    )
    return {
      access_token: new_access_token,
      refresh_token: new_refresh_token
    }
  }
  async verifyEmail({ user_id, verify }: { user_id: string; verify: UserVerifyStatus }) {
    await databaseService.users.updateOne(
      { _id: new ObjectId(user_id) },
      {
        $set: {
          email_verify_token: '',
          verify: UserVerifyStatus.Verified
        },
        $currentDate: {
          updated_at: true
        }
      }
    )
    const { access_token, refresh_token } = await this.signAccessAndRefreshToken({ user_id, verify })
    return {
      access_token,
      refresh_token
    }
  }
  async forgortPassword({ user_id, verify, email }: { user_id: string; verify: UserVerifyStatus; email: string }) {
    const forgot_password_token = await this.signForgotPasswordToken({ user_id, verify })
    await databaseService.users.updateOne(
      { _id: new ObjectId(user_id) },
      {
        $set: {
          forgot_password_token
        },
        $currentDate: {
          updated_at: true
        }
      }
    )
    try {
      await sendForgotPasswordEmail(email, forgot_password_token)
      console.log('Gui ForgotPasswordEmail thanh cong!')
    } catch (error) {
      console.log('Chua gui duoc email')
    }
    return {
      message: USERS_MESSAGES.CHECK_EMAIL_TO_RESET_PASSWORD
    }
  }
  async resetPassword(user_id: string, password: string) {
    await databaseService.users.updateOne(
      { _id: new ObjectId(user_id) },
      {
        $set: {
          forgot_password_token: '',
          password: hashPassword(password)
        },
        $currentDate: {
          updated_at: true
        }
      }
    )
    return {
      message: USERS_MESSAGES.RESET_PASSWORD_SUCCESS
    }
  }
  async getMe(user_id: string) {
    const result = await databaseService.users.findOne(
      {
        _id: new ObjectId(user_id)
      },
      {
        projection: {
          password: 0,
          forgot_password_token: 0
        }
      }
    )
    const [following, followed] = await Promise.all([
      databaseService.followers.countDocuments({
        user_id: new ObjectId(user_id)
      }),
      databaseService.followers.countDocuments({
        followed_user_id: new ObjectId(user_id)
      })
    ])
    return {
      ...result,
      following,
      followed
    }
  }
  async updateMe(user_id: string, payload: UpdateMeReqBody) {
    const result = await databaseService.users.findOneAndUpdate(
      {
        _id: new ObjectId(user_id)
      },
      {
        $set: payload,
        $currentDate: {
          updated_at: true
        }
      },
      {
        returnDocument: 'after',
        projection: {
          password: 0,
          email_verify_token: 0,
          forgot_password_token: 0
        }
      }
    )
    return result
  }
  async getUserProfile(username: string, user_id?: ObjectId) {
    const result = await databaseService.users.findOne(
      {
        username
      },
      {
        projection: {
          password: 0,
          email_verify_token: 0,
          forgot_password_token: 0,
          verify: 0,
          updated_at: 0
        }
      }
    )
    if (!result) return null
    const [following, followed] = await Promise.all([
      databaseService.followers.countDocuments({
        user_id: new ObjectId(result._id)
      }),
      databaseService.followers.countDocuments({
        followed_user_id: new ObjectId(result._id)
      })
    ])
    let isFollowed = false
    if (user_id) {
      const followed = await databaseService.followers.countDocuments({
        user_id,
        followed_user_id: result._id
      })
      isFollowed = Boolean(followed)
    }
    return { ...result, following, followed, isFollowed }
  }
  async followUser(user_id: string, followed_user_id: string) {
    await databaseService.followers.insertOne(
      new Follower({ user_id: new ObjectId(user_id), followed_user_id: new ObjectId(followed_user_id) })
    )
  }
  async unfollowUser(user_id: string, followed_user_id: string) {
    await databaseService.followers.deleteOne(
      new Follower({ user_id: new ObjectId(user_id), followed_user_id: new ObjectId(followed_user_id) })
    )
  }
  async changePassword(user_id: string, password: string) {
    await databaseService.users.updateOne(
      {
        _id: new ObjectId(user_id)
      },
      {
        $set: {
          password: hashPassword(password)
        },
        $currentDate: {
          updated_at: true
        }
      }
    )
  }
}

const usersService = new UsersService()
export default usersService
