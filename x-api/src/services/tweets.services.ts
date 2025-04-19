import { CreateTweetReqBody } from '~/models/requests/Tweets.requests'
import databaseService from './database.services'
import Tweet from '~/models/schemas/Tweet.schema'
import { ObjectId, WithId } from 'mongodb'
import Hashtag from '~/models/schemas/Hashtag.schema'

class TweetsService {
  async getHashtagDocument(hashtag: string) {
    const result = await databaseService.hashtags.findOneAndUpdate(
      {
        name: hashtag
      },
      {
        $setOnInsert: new Hashtag({
          _id: new ObjectId(),
          name: hashtag
        })
      },
      {
        upsert: true,
        returnDocument: 'after'
      }
    )
    return (result as WithId<Hashtag>)._id
  }
  async createTweet(user_id: string, body: CreateTweetReqBody) {
    const hashtagDocuments = await Promise.all(body.hashtags.map((hashtag) => this.getHashtagDocument(hashtag)))
    const result = await databaseService.tweets.insertOne(
      new Tweet({
        type: body.type,
        audience: body.audience,
        content: body.content,
        mentions: body.mentions,
        hashtags: hashtagDocuments,
        parent_id: body.parent_id ? new ObjectId(body.parent_id) : null,
        user_id: new ObjectId(user_id),
        medias: body.medias
      })
    )
    const tweet = await databaseService.tweets.findOne({ _id: result.insertedId })
    return tweet
  }
  async increaseView(tweet_id: ObjectId, user_id?: string) {
    const inc = user_id ? { user_views: 1 } : { guest_views: 1 }
    const result = await databaseService.tweets.findOneAndUpdate(
      {
        _id: tweet_id
      },
      {
        $inc: inc,
        $currentDate: {
          updated_at: true
        }
      },
      {
        returnDocument: 'after',
        projection: {
          user_views: 1,
          guest_views: 1
        }
      }
    )
    return result as WithId<{ user_views: number; guest_views: number }>
  }
}

const tweetsService = new TweetsService()
export default tweetsService
