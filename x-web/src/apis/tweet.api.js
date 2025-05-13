import http from '@/utils/http'

export const URL_BOOKMARKS = 'bookmarks'
export const URL_LIKES = 'likes'
export const URL_TWEETS = 'tweets'
export const URL_SEARCH_CONTENT = 'search'
export const URL_SEARCH_HASHTAG = 'search/hashtag'
export const URL_USER_POST = 'tweets/users/'

const tweetApi = {
  getNewfeeds(params) {
    return http.get(URL_TWEETS, {
      params
    })
  },
  getBookmarks(params) {
    return http.get(URL_BOOKMARKS, {
      params
    })
  },
  getTweetDetail(tweet_id) {
    return http.get(`${URL_TWEETS}/${tweet_id}`)
  },
  getTweetComments(tweet_id, params) {
    return http.get(URL_TWEETS + '/' + tweet_id + '/children', {
      params
    })
  },
  like(tweet_id) {
    return http.post(URL_LIKES, { tweet_id })
  },
  bookmark(tweet_id) {
    return http.post(URL_BOOKMARKS, { tweet_id })
  },
  unlike(tweet_id) {
    return http.delete(URL_LIKES + '/' + tweet_id)
  },
  unbookmark(tweet_id) {
    return http.delete(URL_BOOKMARKS + '/' + tweet_id)
  },
  createTweet(body) {
    return http.post(URL_TWEETS, body)
  },
  searchContent(params) {
    return http.get(URL_SEARCH_CONTENT, {
      params
    })
  },
  searchHashtag(params) {
    return http.get(URL_SEARCH_HASHTAG, {
      params
    })
  },
  getUserPost(params, user_id) {
    return http.get(URL_USER_POST + user_id, {
      params
    })
  }
}

export default tweetApi
