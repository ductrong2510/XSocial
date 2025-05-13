import { Router } from 'express'
import { getHashtagsTrendingController } from '~/controllers/hashtags.controller'
import { paginationValidator } from '~/middlewares/tweets.middlewares'
import { wrapRequestHandler } from '~/utils/handlers'

const hashtagsRouter = Router()

hashtagsRouter.get('/trending', paginationValidator, wrapRequestHandler(getHashtagsTrendingController))

export default hashtagsRouter
