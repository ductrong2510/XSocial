import { MediaQueryType, PeopleFollow } from '~/constants/enums'
import { Pagination } from './Tweets.requests'

export interface SearchQuery extends Pagination {
  content: string
  people_follow?: PeopleFollow
  media_type?: MediaQueryType
}
