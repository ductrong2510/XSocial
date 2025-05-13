import tweetApi from '@/apis/tweet.api'
import axios from 'axios'

export const fetchTweetsAPI = async ({ pageParam = 1, tweetAPIEndpoint, user_id, type }) => {
  try {
    const response = await tweetApi[tweetAPIEndpoint](
      {
        page: pageParam,
        limit: 10,
        type
      },
      user_id
    )

    const tweets = response.data.tweets
    const pagination = response.data.pagination

    const nextPage = pagination.page < pagination.total_page ? pagination.page + 1 : undefined

    return {
      items: tweets,
      currentPage: pagination.page,
      nextPage: nextPage,
      totalPages: pagination.total_page
    }
  } catch (error) {
    console.error('Error fetching new feed:', error)
    if (axios.isAxiosError(error) && error.response?.status === 404 && pageParam > 1) {
      console.warn(`Page ${pageParam} not found, assuming no more data.`)
      return {
        items: [],
        currentPage: pageParam,
        nextPage: undefined,
        totalPages: pageParam - 1
      }
    }
    throw error
  }
}
