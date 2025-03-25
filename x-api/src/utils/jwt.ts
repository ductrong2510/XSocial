import jwt, { SignOptions } from 'jsonwebtoken'
import { TokenPayload } from '~/models/requests/Users.requests'

export const signToken = ({
  payload,
  privateKey = process.env.JWT_SECRET as string,
  options = {
    algorithm: 'HS256'
  }
}: {
  payload: string | Buffer | object
  privateKey?: string
  options?: SignOptions
}) => {
  return new Promise<string>((resolve, reject) => {
    jwt.sign(payload, privateKey, options, (err, token) => {
      if (err) {
        throw reject(err)
      }
      resolve(token as string)
    })
  })
}

export const verifyToken = ({ token }: { token: string }) => {
  return new Promise<TokenPayload>((resolve, reject) => {
    jwt.verify(token, process.env.JWT_SECRET as string, (error, decoded) => {
      if (error) {
        throw reject(error)
      }
      resolve(decoded as TokenPayload)
    })
  })
}
