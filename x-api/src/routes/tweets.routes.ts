import { Router } from 'express'
import { createTweetController } from '~/controllers/tweets.controller'
import { createTweetValidator } from '~/middlewares/tweets.middlewares'
import { accessTokenValidator, verifiedUserValidator } from '~/middlewares/users.middlewares'

const tweetsRouter = Router()

tweetsRouter.post('/', accessTokenValidator, verifiedUserValidator, createTweetValidator, createTweetController)

export default tweetsRouter
