import Hashtag from '~/models/schemas/Hashtag.schema'
import databaseService from '~/services/database.services'

class HashTagsService {
  async getTrendingHashtags({ page, limit }: { page: number; limit: number }) {
    const hashtags = await databaseService.hashtags
      .aggregate<Hashtag>([
        {
          $lookup: {
            from: 'tweets',
            localField: '_id',
            foreignField: 'hashtags',
            as: 'tweets'
          }
        },
        {
          $addFields: {
            tweet_count: {
              $size: '$tweets'
            }
          }
        },
        {
          $unset: 'tweets'
        },
        {
          $sort: {
            tweet_count: -1,
            created_at: -1
          }
        },
        {
          $skip: limit * (page - 1)
        },
        {
          $limit: limit
        }
      ])
      .toArray()
    return hashtags
  }
}

const hashtagsService = new HashTagsService()
export default hashtagsService
