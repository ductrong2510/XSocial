import { NextFunction, Request, Response } from 'express'
import { ParamsDictionary } from 'express-serve-static-core'
import { Pagination } from '~/models/requests/Tweets.requests'
import hashtagsService from '~/services/hashtags.services'

export const getHashtagsTrendingController = async (
  req: Request<ParamsDictionary, any, any, Pagination>,
  res: Response,
  next: NextFunction
) => {
  const page = Number(req.query.page)
  const limit = Number(req.query.limit)
  const result = await hashtagsService.getTrendingHashtags({ page, limit })
  res.json({
    message: 'Get hashtags trending success',
    result
  })
}
