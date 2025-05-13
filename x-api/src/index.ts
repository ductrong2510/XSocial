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
import { createServer } from 'http'
import { Server } from 'socket.io'
import cors from 'cors'
import '~/utils/s3'
import hashtagsRouter from '~/routes/hashtags.routes'

config()

const PORT = process.env.PORT || 6603
const app = express()
const expressCorsOptions = {
  origin: 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  credentials: true
}
app.use(cors(expressCorsOptions))
const httpServer = createServer(app)
const io = new Server(httpServer, {
  /* options */
})

const onlineUsers = new Map()
io.on('connection', (socket) => {
  console.log('user connected:', socket.id)
  const user_id = socket.handshake.auth._id
  onlineUsers.set([user_id], { socket_id: socket.id })

  socket.on('send message', (data) => {
    const { receiver_user_id, content } = data
    const recipientSocketId = onlineUsers.get(receiver_user_id)
    if (recipientSocketId) {
      socket.to(recipientSocketId).emit('new private message', {
        from: user_id,
        content: content
      })
    }
  })
})

initFolder()

app.use(express.json())
databaseService.connect().then(() => {
  databaseService.indexUsers()
  databaseService.indexRefreshTokens()
  databaseService.indexFollowers()
  databaseService.indexTweets()
  databaseService.indexHashtags()
})

app.use('/users', usersRouter)
app.use('/medias', mediasRouter)
app.use('/static/image', express.static(UPLOAD_IMAGES_DIR))
app.use('/static/video', express.static(UPLOAD_VIDEOS_DIR))
app.use('/tweets', tweetsRouter)
app.use('/bookmarks', bookmarksRouter)
app.use('/likes', likesRouter)
app.use('/search', searchRouter)
app.use('/hashtags', hashtagsRouter)
app.use(defaultErrorHandler)

httpServer.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`)
})
