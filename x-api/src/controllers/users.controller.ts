import { Request, Response, NextFunction } from 'express'
import { ParamsDictionary } from 'express-serve-static-core'
import { ObjectId } from 'mongodb'
import { UserVerifyStatus } from '~/constants/enums'
import HTTP_STATUS from '~/constants/httpStatus'
import { USERS_MESSAGES } from '~/constants/messages'
import { ErrorWithStatus } from '~/models/Errors'
import { RegisterReqBody, ResetPasswordReqBody, TokenPayload } from '~/models/requests/Users.requests'
import User from '~/models/schemas/User.shema'
import databaseService from '~/services/database.services'
import usersService from '~/services/users.services'

export const registerController = async (
  req: Request<ParamsDictionary, any, RegisterReqBody>,
  res: Response,
  next: NextFunction
) => {
  const result = await usersService.register(req.body)
  res.status(200).json({
    message: USERS_MESSAGES.REGISTER_SUCCESS,
    result
  })
}

export const loginController = async (req: Request, res: Response, next: NextFunction) => {
  const user = req.user as User
  const user_id = user._id as ObjectId
  const verify = user.verify
  const result = await usersService.login({ user_id: user_id.toString(), verify })
  res.status(200).json({
    message: USERS_MESSAGES.LOGIN_SUCCESS,
    result
  })
}

export const logoutController = async (req: Request, res: Response, next: NextFunction) => {
  const refresh_token = req.body.refresh_token
  const result = await usersService.logout(refresh_token)
  res.status(200).json(result)
}

export const refreshTokenController = async (req: Request, res: Response, next: NextFunction) => {
  const refresh_token = req.body.refresh_token
  const { user_id, verify, exp } = req.decoded_refresh_token as TokenPayload
  const result = await usersService.refreshToken({ user_id, verify, refresh_token, exp })
  res.json({
    message: USERS_MESSAGES.REFRESH_TOKEN_SUCCESS,
    result
  })
}

export const verifyEmailController = async (req: Request, res: Response, next: NextFunction) => {
  const { user_id, verify } = req.decoded_email_verify_token as TokenPayload
  const user = await databaseService.users.findOne({ _id: new ObjectId(user_id) })
  if (user === null) {
    res.status(HTTP_STATUS.NOT_FOUND).json({
      message: USERS_MESSAGES.USER_NOT_FOUND
    })
    return
  }
  if (user.email_verify_token === '') {
    res.json({
      message: USERS_MESSAGES.EMAIL_ALREADY_VERIFIED_BEFORE
    })
    return
  }
  const result = await usersService.verifyEmail({ user_id, verify })
  res.json({
    message: USERS_MESSAGES.EMAIL_VERIFY_SUCCESS,
    result
  })
}

export const resendVerifyEmailController = async (req: Request, res: Response, next: NextFunction) => {
  const { user_id, verify } = req.decoded_authorization as TokenPayload
  const user = await databaseService.users.findOne({ _id: new ObjectId(user_id) })
  if (user === null) {
    res.status(HTTP_STATUS.NOT_FOUND).json({
      message: USERS_MESSAGES.USER_NOT_FOUND
    })
    return
  }
  if (user.verify !== UserVerifyStatus.Unverified) {
    res.json({
      message: USERS_MESSAGES.EMAIL_ALREADY_VERIFIED_BEFORE
    })
    return
  }
  await usersService.signEmailVerifyToken({ user_id, verify })
  res.json({
    message: USERS_MESSAGES.RESEND_VERIFY_EMAIL_SUCCESS
  })
}

export const forgotPasswordController = async (req: Request, res: Response, next: NextFunction) => {
  const { _id, verify } = req.user as User
  const user_id = (_id as ObjectId).toString()
  const result = await usersService.forgortPassword({ user_id, verify, email: req.body.email })
  res.json(result)
}

export const verifyForgotPasswordController = async (req: Request, res: Response, next: NextFunction) => {
  res.json({
    message: USERS_MESSAGES.VERIFY_FORGOT_PASSWORD_SUCCESS
  })
}

export const resetPasswordController = async (
  req: Request<ParamsDictionary, any, ResetPasswordReqBody>,
  res: Response,
  next: NextFunction
) => {
  const { user_id } = req.decoded_forgot_password_token as TokenPayload
  const { password } = req.body
  const result = await usersService.resetPassword(user_id, password)
  res.json(result)
}

export const getMeController = async (req: Request, res: Response, next: NextFunction) => {
  const { user_id } = req.decoded_authorization as TokenPayload
  const result = await usersService.getMe(user_id)
  res.json({
    message: USERS_MESSAGES.GET_ME_SUCCESS,
    result
  })
}

export const updateMeController = async (req: Request, res: Response, next: NextFunction) => {
  const { user_id } = req.decoded_authorization as TokenPayload
  const { body } = req
  const result = await usersService.updateMe(user_id, body)
  res.json({
    message: USERS_MESSAGES.UPDATE_ME_SUCCESS,
    result
  })
}

export const getUserProfileController = async (req: Request, res: Response, next: NextFunction) => {
  const { username } = req.params
  const user_id = req.user?._id
  const result = await usersService.getUserProfile(username, user_id)
  if (!result) {
    throw new ErrorWithStatus({
      message: USERS_MESSAGES.USER_NOT_FOUND,
      status: HTTP_STATUS.NOT_FOUND
    })
  }
  res.json({
    message: USERS_MESSAGES.GET_PROFILE_SUCCESS,
    result
  })
}

export const followUserController = async (req: Request, res: Response, next: NextFunction) => {
  const { user_id: followed_user_id } = req.params
  const { user_id } = req.decoded_authorization as TokenPayload
  const follow = await databaseService.followers.findOne({
    user_id: new ObjectId(user_id),
    followed_user_id: new ObjectId(followed_user_id)
  })
  if (follow) {
    res.json({
      message: USERS_MESSAGES.FOLLOWED
    })
    return
  }
  await usersService.followUser(user_id, followed_user_id)
  res.json({
    message: USERS_MESSAGES.FOLLOW_SUCCESS
  })
}

export const unfollowUserController = async (req: Request, res: Response, next: NextFunction) => {
  const { user_id: followed_user_id } = req.params
  const { user_id } = req.decoded_authorization as TokenPayload
  const follow = await databaseService.followers.findOne({
    user_id: new ObjectId(user_id),
    followed_user_id: new ObjectId(followed_user_id)
  })
  if (!follow) {
    res.status(404).json({
      message: USERS_MESSAGES.USER_NOT_FOUND,
      status: HTTP_STATUS.NOT_FOUND
    })
    return
  }
  await usersService.unfollowUser(user_id, followed_user_id)
  res.json({
    message: USERS_MESSAGES.UNFOLLOW_SUCCESS
  })
}

export const changePasswordController = async (req: Request, res: Response, next: NextFunction) => {
  const { user_id } = req.decoded_authorization as TokenPayload
  const { password } = req.body
  await usersService.changePassword(user_id, password)
  res.json({
    message: USERS_MESSAGES.CHANGE_PASSWORD_SUCCESS
  })
}
