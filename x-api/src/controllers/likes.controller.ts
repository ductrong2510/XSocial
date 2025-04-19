import { Request, Response, NextFunction } from 'express'
import { ParamsDictionary } from 'express-serve-static-core'
import { LIKE_MESSAGES } from '~/constants/messages'
import { BookmarkLikeTweetReqBody } from '~/models/requests/BookmarksLikes.requests'
import { TokenPayload } from '~/models/requests/Users.requests'
import likesService from '~/services/likes.services'

export const likeController = async (
  req: Request<ParamsDictionary, any, BookmarkLikeTweetReqBody>,
  res: Response,
  next: NextFunction
) => {
  const { user_id } = req.decoded_authorization as TokenPayload
  await likesService.likeTweet(user_id, req.body.tweet_id)
  res.json({
    message: LIKE_MESSAGES.LIKE_SUCCESSFULLY
  })
}

export const unlikeController = async (req: Request, res: Response, next: NextFunction) => {
  const { user_id } = req.decoded_authorization as TokenPayload
  await likesService.unlikeTweet(user_id, req.params.tweet_id)
  res.json({
    message: LIKE_MESSAGES.UNLIKE_SUCCESSFULLY
  })
}
