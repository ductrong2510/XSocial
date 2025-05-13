import { CreateTweetReqBody } from '~/models/requests/Tweets.requests'
import databaseService from './database.services'
import Tweet from '~/models/schemas/Tweet.schema'
import { ObjectId, WithId } from 'mongodb'
import Hashtag from '~/models/schemas/Hashtag.schema'
import { TweetType } from '~/constants/enums'
import { isBookmarkedArr, isLikedArr } from '~/utils/tweetStatus'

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

  async getTweetChildren({
    tweet_id,
    type,
    page,
    limit,
    user_id
  }: {
    tweet_id: string
    type: TweetType
    page: number
    limit: number
    user_id?: string
  }) {
    const inc = user_id ? { user_views: 1 } : { guest_view: 1 }
    const [tweets, total] = await Promise.all([
      databaseService.tweets
        .aggregate<Tweet>([
          {
            $match: {
              parent_id: new ObjectId(tweet_id),
              type
            }
          },
          {
            $skip: limit * (page - 1)
          },
          {
            $limit: limit
          },
          {
            $lookup: {
              from: 'users',
              localField: 'user_id',
              foreignField: '_id',
              as: 'user'
            }
          },
          {
            $unwind: {
              path: '$user'
            }
          },
          {
            $lookup: {
              from: 'hashtags',
              localField: 'hashtags',
              foreignField: '_id',
              as: 'hashtags'
            }
          },
          {
            $lookup: {
              from: 'users',
              localField: 'mentions',
              foreignField: '_id',
              as: 'mentions'
            }
          },
          {
            $addFields: {
              mentions: {
                $map: {
                  input: '$mentions',
                  as: 'mention',
                  in: {
                    _id: '$$mention._id',
                    name: '$$mention.name',
                    username: '$$mention.username',
                    email: '$$mention.email'
                  }
                }
              }
            }
          },
          {
            $lookup: {
              from: 'bookmarks',
              localField: '_id',
              foreignField: 'tweet_id',
              as: 'bookmarks'
            }
          },
          {
            $lookup: {
              from: 'likes',
              localField: '_id',
              foreignField: 'tweet_id',
              as: 'likes'
            }
          },
          {
            $lookup: {
              from: 'tweets',
              localField: '_id',
              foreignField: 'parent_id',
              as: 'tweet_childrens'
            }
          },
          {
            $addFields: {
              bookmarks: {
                $size: '$bookmarks'
              },
              likes: {
                $size: '$likes'
              },
              retweet_count: {
                $size: {
                  $filter: {
                    input: '$tweet_childrens',
                    as: 'tweet',
                    cond: {
                      $eq: ['$$tweet.type', TweetType.Retweet]
                    }
                  }
                }
              },
              comment_count: {
                $size: {
                  $filter: {
                    input: '$tweet_childrens',
                    as: 'tweet',
                    cond: {
                      $eq: ['$$tweet.type', TweetType.Comment]
                    }
                  }
                }
              },
              quote_count: {
                $size: {
                  $filter: {
                    input: '$tweet_childrens',
                    as: 'tweet',
                    cond: {
                      $eq: ['$$tweet.type', TweetType.QuoteTweet]
                    }
                  }
                }
              }
            }
          },
          {
            $project: {
              tweet_childrens: 0,
              user: {
                date_of_birth: 0,
                password: 0,
                forgot_password_token: 0,
                twitter_circle: 0,
                email_verify_token: 0
              }
            }
          }
        ])
        .toArray(),
      databaseService.tweets.countDocuments({
        parent_id: new ObjectId(tweet_id),
        type
      })
    ])
    const ids = tweets.map((tweet) => tweet._id as ObjectId)
    await databaseService.tweets.updateMany(
      {
        _id: {
          $in: ids
        }
      },
      {
        $inc: inc,
        $currentDate: {
          created_at: true
        }
      }
    )
    tweets.forEach((tweet) => {
      tweet.user_views += inc.user_views || 0
      tweet.guest_views += inc.guest_view || 0
      tweet.updated_at = new Date()
    })
    return {
      tweets,
      page,
      limit,
      total,
      type
    }
  }

  async getNewFeeds({ page, limit, user_id }: { page: number; limit: number; user_id: string }) {
    const user_id_obj = new ObjectId(user_id)
    const followed_user_ids = await databaseService.followers.find({ user_id: user_id_obj }).toArray()
    const ids = followed_user_ids.map((item) => item.followed_user_id)
    ids.push(user_id_obj)
    const [tweets, total] = await Promise.all([
      databaseService.tweets
        .aggregate<Tweet>([
          // {
          //   $match: {
          //     user_id: {
          //       $in: ids
          //     }
          //   }
          // },
          {
            $match: {
              type: TweetType.Tweet
            }
          },
          {
            $sort: {
              created_at: -1
            }
          },
          {
            $lookup: {
              from: 'users',
              localField: 'user_id',
              foreignField: '_id',
              as: 'user'
            }
          },
          {
            $unwind: {
              path: '$user'
            }
          },
          {
            $match: {
              $or: [
                {
                  audience: 0
                },
                {
                  $and: [
                    {
                      audience: 1
                    },
                    {
                      'user.twitter_circle': user_id_obj
                    }
                  ]
                },
                {
                  user_id: user_id_obj
                }
              ]
            }
          },
          {
            $skip: limit * (page - 1)
          },
          {
            $limit: limit
          },
          {
            $lookup: {
              from: 'hashtags',
              localField: 'hashtags',
              foreignField: '_id',
              as: 'hashtags'
            }
          },
          {
            $lookup: {
              from: 'users',
              localField: 'mentions',
              foreignField: '_id',
              as: 'mentions'
            }
          },
          {
            $addFields: {
              mentions: {
                $map: {
                  input: '$mentions',
                  as: 'mention',
                  in: {
                    _id: '$$mention._id',
                    name: '$$mention.name',
                    username: '$$mention.username',
                    email: '$$mention.email'
                  }
                }
              }
            }
          },
          {
            $lookup: {
              from: 'bookmarks',
              localField: '_id',
              foreignField: 'tweet_id',
              as: 'bookmarks'
            }
          },
          {
            $lookup: {
              from: 'likes',
              localField: '_id',
              foreignField: 'tweet_id',
              as: 'likes'
            }
          },
          {
            $lookup: {
              from: 'tweets',
              localField: '_id',
              foreignField: 'parent_id',
              as: 'tweet_childrens'
            }
          },
          {
            $addFields: {
              bookmarks: {
                $size: '$bookmarks'
              },
              likes: {
                $size: '$likes'
              },
              retweet_count: {
                $size: {
                  $filter: {
                    input: '$tweet_childrens',
                    as: 'tweet',
                    cond: {
                      $eq: ['$$tweet.type', TweetType.Retweet]
                    }
                  }
                }
              },
              comment_count: {
                $size: {
                  $filter: {
                    input: '$tweet_childrens',
                    as: 'tweet',
                    cond: {
                      $eq: ['$$tweet.type', TweetType.Comment]
                    }
                  }
                }
              },
              quote_count: {
                $size: {
                  $filter: {
                    input: '$tweet_childrens',
                    as: 'tweet',
                    cond: {
                      $eq: ['$$tweet.type', TweetType.QuoteTweet]
                    }
                  }
                }
              }
            }
          },
          {
            $project: {
              tweet_childrens: 0,
              user: {
                date_of_birth: 0,
                password: 0,
                forgot_password_token: 0,
                twitter_circle: 0,
                email_verify_token: 0
              }
            }
          }
        ])
        .toArray(),
      databaseService.tweets
        .aggregate([
          {
            $match: {
              user_id: {
                $in: ids
              }
            }
          },
          {
            $lookup: {
              from: 'users',
              localField: 'user_id',
              foreignField: '_id',
              as: 'user'
            }
          },
          {
            $unwind: {
              path: '$user'
            }
          },
          {
            $match: {
              $or: [
                {
                  audience: 0
                },
                {
                  $and: [
                    {
                      audience: 1
                    },
                    {
                      'user.twitter_circle': user_id_obj
                    }
                  ]
                },
                {
                  user_id: user_id_obj
                }
              ]
            }
          },
          { $count: 'total' }
        ])
        .toArray()
    ])
    const tweet_ids = tweets.map((tweet) => tweet._id as ObjectId)
    await databaseService.tweets.updateMany(
      {
        _id: {
          $in: tweet_ids
        }
      },
      {
        $inc: { user_views: 1 },
        $currentDate: {
          updated_at: true
        }
      }
    )
    tweets.forEach((tweet) => {
      tweet.user_views += 1
      tweet.updated_at = new Date()
    })
    const likedArray = await isLikedArr(user_id, tweets)
    const bookmarkedArray = await isBookmarkedArr(user_id, tweets)
    const result = tweets.map((tweet, index) => ({
      ...tweet,
      is_liked: likedArray[index],
      is_bookmarked: bookmarkedArray[index]
    }))
    return {
      tweets: result,
      limit,
      page,
      total: total[0]?.total || 0
    }
  }

  async getUserTweet({
    author_id,
    page,
    limit,
    user_id,
    type
  }: {
    user_id?: string
    author_id: string
    page: number
    limit: number
    type: string
  }) {
    const user_id_obj = new ObjectId(user_id)
    let types: TweetType[] = []
    if (type === 'post') types = [TweetType.Tweet, TweetType.Retweet, TweetType.QuoteTweet]
    else if (type === 'reply') types = [TweetType.Comment]
    const [tweets, total] = await Promise.all([
      databaseService.tweets
        .aggregate<Tweet>([
          // {
          //   $match: {
          //     user_id: {
          //       $in: ids
          //     }
          //   }
          // },
          {
            $match: {
              user_id: new ObjectId(author_id),
              type: {
                $in: types
              }
            }
          },
          {
            $sort: {
              created_at: -1
            }
          },
          {
            $lookup: {
              from: 'users',
              localField: 'user_id',
              foreignField: '_id',
              as: 'user'
            }
          },
          {
            $unwind: {
              path: '$user'
            }
          },
          {
            $match: {
              $or: [
                {
                  audience: 0
                },
                {
                  $and: [
                    {
                      audience: 1
                    },
                    {
                      'user.twitter_circle': user_id_obj
                    }
                  ]
                },
                {
                  user_id: user_id_obj
                }
              ]
            }
          },
          {
            $skip: limit * (page - 1)
          },
          {
            $limit: limit
          },
          {
            $lookup: {
              from: 'hashtags',
              localField: 'hashtags',
              foreignField: '_id',
              as: 'hashtags'
            }
          },
          {
            $lookup: {
              from: 'users',
              localField: 'mentions',
              foreignField: '_id',
              as: 'mentions'
            }
          },
          {
            $addFields: {
              mentions: {
                $map: {
                  input: '$mentions',
                  as: 'mention',
                  in: {
                    _id: '$$mention._id',
                    name: '$$mention.name',
                    username: '$$mention.username',
                    email: '$$mention.email'
                  }
                }
              }
            }
          },
          {
            $lookup: {
              from: 'bookmarks',
              localField: '_id',
              foreignField: 'tweet_id',
              as: 'bookmarks'
            }
          },
          {
            $lookup: {
              from: 'likes',
              localField: '_id',
              foreignField: 'tweet_id',
              as: 'likes'
            }
          },
          {
            $lookup: {
              from: 'tweets',
              localField: '_id',
              foreignField: 'parent_id',
              as: 'tweet_childrens'
            }
          },
          {
            $addFields: {
              bookmarks: {
                $size: '$bookmarks'
              },
              likes: {
                $size: '$likes'
              },
              retweet_count: {
                $size: {
                  $filter: {
                    input: '$tweet_childrens',
                    as: 'tweet',
                    cond: {
                      $eq: ['$$tweet.type', TweetType.Retweet]
                    }
                  }
                }
              },
              comment_count: {
                $size: {
                  $filter: {
                    input: '$tweet_childrens',
                    as: 'tweet',
                    cond: {
                      $eq: ['$$tweet.type', TweetType.Comment]
                    }
                  }
                }
              },
              quote_count: {
                $size: {
                  $filter: {
                    input: '$tweet_childrens',
                    as: 'tweet',
                    cond: {
                      $eq: ['$$tweet.type', TweetType.QuoteTweet]
                    }
                  }
                }
              }
            }
          },
          {
            $project: {
              tweet_childrens: 0,
              user: {
                date_of_birth: 0,
                password: 0,
                forgot_password_token: 0,
                twitter_circle: 0,
                email_verify_token: 0
              }
            }
          }
        ])
        .toArray(),
      databaseService.tweets
        .aggregate([
          {
            $match: {
              user_id: new ObjectId(author_id),
              type: {
                $in: types
              }
            }
          },
          {
            $lookup: {
              from: 'users',
              localField: 'user_id',
              foreignField: '_id',
              as: 'user'
            }
          },
          {
            $unwind: {
              path: '$user'
            }
          },
          {
            $match: {
              $or: [
                {
                  audience: 0
                },
                {
                  $and: [
                    {
                      audience: 1
                    },
                    {
                      'user.twitter_circle': user_id_obj
                    }
                  ]
                },
                {
                  user_id: user_id_obj
                }
              ]
            }
          },
          { $count: 'total' }
        ])
        .toArray()
    ])
    const tweet_ids = tweets.map((tweet) => tweet._id as ObjectId)
    await databaseService.tweets.updateMany(
      {
        _id: {
          $in: tweet_ids
        }
      },
      {
        $inc: { user_views: 1 },
        $currentDate: {
          updated_at: true
        }
      }
    )
    tweets.forEach((tweet) => {
      tweet.user_views += 1
      tweet.updated_at = new Date()
    })
    let likedArray: boolean[] = [],
      bookmarkedArray: boolean[] = []
    if (user_id) {
      likedArray = await isLikedArr(user_id, tweets)
      bookmarkedArray = await isBookmarkedArr(user_id, tweets)
    }
    const result = tweets.map((tweet, index) => ({
      ...tweet,
      is_liked: Boolean(likedArray[index]),
      is_bookmarked: Boolean(bookmarkedArray[index])
    }))
    return {
      tweets: result,
      total: total[0]?.total || 0
    }
  }
}

const tweetsService = new TweetsService()
export default tweetsService
