import User from '~/models/schemas/User.shema'
import databaseService from './database.services'
import { signToken } from '~/utils/jwt'
import { hashPassword } from '~/utils/crypto'
import { TokenType } from '~/constants/enums'
import { RegisterReqBody } from '~/models/requests/Users.requests'
import { USERS_MESSAGES } from '~/constants/messages'
import { RefreshToken } from '~/models/schemas/RefreshTokens.schema'
import { ObjectId } from 'mongodb'

class UsersService {
  private async signAccessToken(user_id: string) {
    return signToken({
      payload: {
        user_id,
        tokenType: TokenType.AccessToken
      },
      options: {
        expiresIn: '15m'
      }
    })
  }
  private async signRefreshToken(user_id: string) {
    return signToken({
      payload: {
        user_id,
        tokenType: TokenType.RefreshToken
      },
      options: {
        expiresIn: '100d'
      }
    })
  }
  private async singAccessAndRefreshToken(user_id: string) {
    const [access_token, refresh_token] = await Promise.all([
      this.signAccessToken(user_id),
      this.signRefreshToken(user_id)
    ])
    return {
      access_token,
      refresh_token
    }
  }

  async checkExistEmail(email: string) {
    const user = await databaseService.users.findOne({ email })
    return Boolean(user)
  }

  async register(payload: RegisterReqBody) {
    const result = await databaseService.users.insertOne(
      new User({
        ...payload,
        date_of_birth: new Date(payload.date_of_birth),
        password: hashPassword(payload.password)
      })
    )
    const user_id = result.insertedId.toString()
    const { access_token, refresh_token } = await this.singAccessAndRefreshToken(user_id)
    await databaseService.refresh_tokens.insertOne(
      new RefreshToken({
        token: refresh_token,
        user_id: new ObjectId(user_id)
      })
    )
    return {
      access_token,
      refresh_token
    }
  }
  async login(user_id: string) {
    const { access_token, refresh_token } = await this.singAccessAndRefreshToken(user_id)
    await databaseService.refresh_tokens.insertOne(
      new RefreshToken({
        token: refresh_token,
        user_id: new ObjectId(user_id)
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
}

const usersService = new UsersService()
export default usersService
