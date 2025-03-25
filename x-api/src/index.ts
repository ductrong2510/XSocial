import express from 'express'
import usersRouter from './routes/users.routes'
import databaseService from './services/database.services'
import { config } from 'dotenv'
import { defaultErrorHandler } from './middlewares/errors.middlewares'

config()
const PORT = 6603
const app = express()
app.use(express.json())
databaseService.connect()
app.use('/users', usersRouter)
app.use(defaultErrorHandler)
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`)
})
