import { Request, Response, NextFunction } from 'express'
import { ParamsDictionary } from 'express-serve-static-core'
import { ObjectId } from 'mongodb'
import { TweetType } from '~/constants/enums'
import { TWEETS_MESSAGES } from '~/constants/messages'
import {
  CreateTweetReqBody,
  Pagination,
  TweetChildrenQuery,
  TweetParam,
  UserTweetQuery
} from '~/models/requests/Tweets.requests'
import { TokenPayload } from '~/models/requests/Users.requests'
import Tweet from '~/models/schemas/Tweet.schema'
import tweetsService from '~/services/tweets.services'

export const createTweetController = async (
  req: Request<ParamsDictionary, any, CreateTweetReqBody>,
  res: Response,
  next: NextFunction
) => {
  const { user_id } = req.decoded_authorization as TokenPayload
  const result = await tweetsService.createTweet(user_id, req.body)
  res.json({
    message: TWEETS_MESSAGES.CREATE_TWEET_SUCCESSFULLY,
    result
  })
}

export const getTweetController = async (req: Request<TweetParam>, res: Response, next: NextFunction) => {
  const tweet = req.tweet as Tweet
  const views = await tweetsService.increaseView(tweet._id as ObjectId, req.decoded_authorization?.user_id)
  const result = {
    ...tweet,
    guest_views: views.guest_views,
    user_views: views.user_views
  }
  res.json({
    message: TWEETS_MESSAGES.GET_TWEET_SUCCESSFULLY,
    result
  })
}

export const getTweetChildrenController = async (
  req: Request<TweetParam, any, any, TweetChildrenQuery>,
  res: Response,
  next: NextFunction
) => {
  const user_id = req.decoded_authorization?.user_id
  const tweet_id = req.params.tweet_id
  const type = Number(req.query.tweet_type) as TweetType
  const limit = Number(req.query.limit)
  const page = Number(req.query.page)
  const result = await tweetsService.getTweetChildren({ tweet_id, limit, page, type, user_id })
  res.json({
    message: 'Get tweet children successfully',
    tweets: result.tweets,
    type,
    pagination: {
      page: result.page,
      limit: result.limit,
      total_page: Math.ceil(result.total / limit)
    }
  })
}

export const getNewFeedsController = async (
  req: Request<ParamsDictionary, any, any, Pagination>,
  res: Response,
  next: NextFunction
) => {
  const page = Number(req.query.page)
  const limit = Number(req.query.limit)
  const { user_id } = req.decoded_authorization as TokenPayload
  const result = await tweetsService.getNewFeeds({ user_id, page, limit })
  res.json({
    message: 'Get new feeds successfully',
    tweets: result.tweets,
    pagination: {
      page: result.page,
      limit: result.limit,
      total_page: Math.ceil(result.total / limit)
    }
  })
}

export const getUserTweetController = async (
  req: Request<ParamsDictionary, any, any, UserTweetQuery>,
  res: Response,
  next: NextFunction
) => {
  const page = Number(req.query.page)
  const limit = Number(req.query.limit)
  const type = req.query.type
  const author_id = req.params.user_id
  const user_id = req.decoded_authorization?.user_id
  const result = await tweetsService.getUserTweet({ author_id, user_id, page, limit, type })
  res.json({
    message: "Get user's tweets successfully",
    tweets: result.tweets,
    pagination: {
      page,
      limit,
      total_page: Math.ceil(result.total / limit)
    }
  })
}
