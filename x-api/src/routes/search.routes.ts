import { Router } from 'express'
import { searchByHashtagController, searchController } from '~/controllers/search.controller'
import { searchValidator } from '~/middlewares/search.middlewares'
import { paginationValidator } from '~/middlewares/tweets.middlewares'
import { accessTokenValidator } from '~/middlewares/users.middlewares'
import { wrapRequestHandler } from '~/utils/handlers'

const searchRouter = Router()

searchRouter.get('/', paginationValidator, accessTokenValidator, searchValidator, wrapRequestHandler(searchController))

searchRouter.get(
  '/hashtag',
  paginationValidator,
  accessTokenValidator,
  searchValidator,
  wrapRequestHandler(searchByHashtagController)
)

export default searchRouter
