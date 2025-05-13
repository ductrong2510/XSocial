import { Request, Response, NextFunction } from 'express'
import { ParamsDictionary } from 'express-serve-static-core'
import { BOOKMARK_MESSAGES } from '~/constants/messages'
import { BookmarkLikeTweetReqBody } from '~/models/requests/BookmarksLikes.requests'
import { Pagination } from '~/models/requests/Tweets.requests'
import { TokenPayload } from '~/models/requests/Users.requests'
import bookmarksService from '~/services/bookmarks.services'

export const bookmarkController = async (
  req: Request<ParamsDictionary, any, BookmarkLikeTweetReqBody>,
  res: Response,
  next: NextFunction
) => {
  const { user_id } = req.decoded_authorization as TokenPayload
  await bookmarksService.bookmarkTweet(user_id, req.body.tweet_id)
  res.json({
    message: BOOKMARK_MESSAGES.BOOKMARK_SUCCESSFULLY
  })
}

export const unbookmarkController = async (req: Request, res: Response, next: NextFunction) => {
  const { user_id } = req.decoded_authorization as TokenPayload
  await bookmarksService.unbookmarkTweet(user_id, req.params.tweet_id)
  res.json({
    message: BOOKMARK_MESSAGES.UNBOOKMARK_SUCCESSFULLY
  })
}

export const getBookmarksController = async (
  req: Request<ParamsDictionary, any, any, Pagination>,
  res: Response,
  next: NextFunction
) => {
  const { user_id } = req.decoded_authorization as TokenPayload
  const page = Number(req.query.page)
  const limit = Number(req.query.limit)
  const result = await bookmarksService.getBookmarks({ user_id, page, limit })
  res.json({
    message: 'GET BOOKMARKS SUCCESS',
    tweets: result.tweets,
    pagination: {
      page,
      limit,
      total_page: Math.ceil(result.total / limit)
    }
  })
}
