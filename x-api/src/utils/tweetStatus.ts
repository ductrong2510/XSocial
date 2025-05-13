import { ObjectId } from 'mongodb'
import Tweet from '~/models/schemas/Tweet.schema'
import databaseService from '~/services/database.services'

export const isLikedArr = async (user_id: string, tweets: Tweet[]) => {
  const likedArray = await Promise.all(
    tweets.map((tweet) => databaseService.likes.findOne({ user_id: new ObjectId(user_id), tweet_id: tweet._id }))
  )
  return likedArray.map((item) => Boolean(item))
}

export const isBookmarkedArr = async (user_id: string, tweets: Tweet[]) => {
  const bookmarkedArray = await Promise.all(
    tweets.map((tweet) => databaseService.bookmarks.findOne({ user_id: new ObjectId(user_id), tweet_id: tweet._id }))
  )
  return bookmarkedArray.map((item) => Boolean(item))
}
