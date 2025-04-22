import { Request, Response, NextFunction } from 'express'
import { ParamsDictionary } from 'express-serve-static-core'
import { MediaQueryType, MediaType, PeopleFollow } from '~/constants/enums'
import { SearchQuery } from '~/models/requests/Search.requests'
import searchServices from '~/services/search.services'

export const searchController = async (
  req: Request<ParamsDictionary, any, any, SearchQuery>,
  res: Response,
  next: NextFunction
) => {
  const user_id = req.decoded_authorization?.user_id as string
  const page = Number(req.query.page)
  const limit = Number(req.query.limit)
  const searchObj: any = {
    user_id,
    page,
    limit,
    content: req.query.content
  }

  const mediaType = req.query.media_type
  const peopleFollow = req.query.people_follow
  if (mediaType) {
    if (mediaType === MediaQueryType.Image) {
      searchObj['media_type'] = MediaType.Image
    } else if (mediaType === MediaQueryType.Video) {
      searchObj['media_type'] = MediaType.Video
    }
  }
  if (peopleFollow) {
    if (peopleFollow === PeopleFollow.Everyone) {
      searchObj['people_follow'] = PeopleFollow.Everyone
    } else if (peopleFollow === PeopleFollow.Following) {
      searchObj['people_follow'] = PeopleFollow.Following
    }
  }

  const result = await searchServices.search(searchObj)
  res.json({
    message: 'Search Successfully',
    tweets: result.tweets,
    pagination: {
      page,
      limit,
      total_page: Math.ceil(result.total / limit)
    }
  })
}

export const searchByHashtagController = async (
  req: Request<ParamsDictionary, any, any, SearchQuery>,
  res: Response,
  next: NextFunction
) => {
  const user_id = req.decoded_authorization?.user_id as string
  const page = Number(req.query.page)
  const limit = Number(req.query.limit)
  const searchObj: any = {
    user_id,
    page,
    limit,
    content: req.query.content
  }
  const result = await searchServices.searchByHashtag(searchObj)
  res.json({
    message: 'Search By Hashtag Successfully',
    tweets: result.tweets,
    pagination: {
      page,
      limit,
      total_page: Math.ceil(result.total / limit)
    }
  })
}
