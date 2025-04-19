import { checkSchema } from 'express-validator'
import { isEmpty, without } from 'lodash'
import { ObjectId } from 'mongodb'
import { MediaType, TweetAudience, TweetType } from '~/constants/enums'
import { TWEETS_MESSAGES } from '~/constants/messages'
import databaseService from '~/services/database.services'
import { numberEnumArray } from '~/utils/common'
import { validate } from '~/utils/validate'

const tweetTypes = numberEnumArray(TweetType)
const tweetAudiences = numberEnumArray(TweetAudience)
const mediaTypes = numberEnumArray(MediaType)

export const createTweetValidator = validate(
  checkSchema({
    type: {
      isIn: {
        options: [tweetTypes],
        errorMessage: TWEETS_MESSAGES.INVALID_TYPE
      }
    },
    audience: {
      isIn: {
        options: [tweetAudiences],
        errorMessage: TWEETS_MESSAGES.INVALID_AUDIENCE
      }
    },
    content: {
      custom: {
        options: (value, { req }) => {
          if (req.body.type === TweetType.Retweet && value !== '') {
            throw new Error(TWEETS_MESSAGES.CONTENT_MUST_BE_EMPTY_STRING)
          }
          if (
            without(tweetTypes, TweetType.Retweet).includes(req.body.type) &&
            isEmpty(req.body.mentions) &&
            isEmpty(req.body.hashtags) &&
            value === ''
          ) {
            throw new Error(TWEETS_MESSAGES.CONTENT_MUST_BE_A_NON_EMPTY_STRING)
          }
          return true
        }
      }
    },
    parent_id: {
      custom: {
        options: (value, { req }) => {
          if (without(tweetTypes, TweetType.Tweet).includes(req.body.type) && !ObjectId.isValid(value)) {
            throw new Error(TWEETS_MESSAGES.PARENT_ID_MUST_BE_A_VALID_TWEET_ID)
          }
          if (req.body.type === TweetType.Tweet && value !== null) {
            throw new Error(TWEETS_MESSAGES.PARENT_ID_MUST_BE_NULL)
          }
          return true
        }
      }
    },
    hashtags: {
      isArray: true,
      custom: {
        options: (value) => {
          if (value.some((item: any) => typeof item !== 'string')) {
            throw new Error(TWEETS_MESSAGES.HASHTAGS_MUST_BE_AN_ARRAY_OF_STRING)
          }
          return true
        }
      }
    },
    mentions: {
      isArray: true,
      custom: {
        options: (value) => {
          if (value.some((item: any) => !ObjectId.isValid(item))) {
            throw new Error(TWEETS_MESSAGES.MENTIONS_MUST_BE_AN_ARRAY_OF_USER_ID)
          }
          return true
        }
      }
    },
    medias: {
      isArray: true,
      custom: {
        options: (value) => {
          if (value.some((item: any) => typeof item.url !== 'string' || !mediaTypes.includes(item.type))) {
            throw new Error(TWEETS_MESSAGES.MEDIAS_MUST_BE_AN_ARRAY_OF_MEDIA_OBJECT)
          }
          return true
        }
      }
    }
  })
)

export const tweetIdValidator = validate(
  checkSchema(
    {
      tweet_id: {
        isMongoId: {
          errorMessage: TWEETS_MESSAGES.INVALID_TWEET_ID
        },
        custom: {
          options: async (value) => {
            const tweet = await databaseService.tweets.findOne({ _id: new ObjectId(value as string) })
            if (!tweet) {
              throw new Error(TWEETS_MESSAGES.TWEET_NOT_FOUND)
            }
            return true
          }
        }
      }
    },
    ['body', 'params']
  )
)
