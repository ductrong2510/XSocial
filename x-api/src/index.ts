import express from 'express'
import usersRouter from './routes/users.routes'
import databaseService from './services/database.services'
import { config } from 'dotenv'
import { defaultErrorHandler } from './middlewares/errors.middlewares'
import { initFolder } from './utils/file'
import mediasRouter from './routes/medias.routes'
import { UPLOAD_IMAGES_DIR, UPLOAD_VIDEOS_DIR } from './constants/dir'
import tweetsRouter from './routes/tweets.routes'
import bookmarksRouter from './routes/bookmarks.routes'
import likesRouter from './routes/likes.routes'
import searchRouter from './routes/search.routes'

config()
const PORT = process.env.PORT || 6603
const app = express()

initFolder()

app.use(express.json())
databaseService.connect().then(() => {
  databaseService.indexUsers()
  databaseService.indexRefreshTokens()
  databaseService.indexFollowers()
  databaseService.indexTweets()
})

app.use('/users', usersRouter)
app.use('/medias', mediasRouter)
app.use('/static/image', express.static(UPLOAD_IMAGES_DIR))
app.use('/static/video', express.static(UPLOAD_VIDEOS_DIR))
app.use('/tweets', tweetsRouter)
app.use('/bookmarks', bookmarksRouter)
app.use('/likes', likesRouter)
app.use('/search', searchRouter)
app.use(defaultErrorHandler)
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`)
})
