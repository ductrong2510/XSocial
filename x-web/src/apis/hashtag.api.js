import http from '@/utils/http'

const URL_GET_HASHTAGS_TRENDING = 'hashtags/trending'

const hashtagApi = {
  getTrendingHashtags(params) {
    return http.get(URL_GET_HASHTAGS_TRENDING, {
      params
    })
  }
}

export default hashtagApi
