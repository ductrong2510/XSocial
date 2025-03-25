import { Request, Response, NextFunction } from 'express'
import { RegisterReqBody } from '~/models/requests/Users.requests'
import usersService from '~/services/users.services'

export const registerController = async (
  req: Request<any, any, RegisterReqBody>,
  res: Response,
  next: NextFunction
) => {
  const result = await usersService.register(req.body)
  res.status(200).json({
    message: 'Register success',
    result
  })
}
