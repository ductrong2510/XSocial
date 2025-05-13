import tweetApi from '@/apis/tweet.api'
import Header from '@/components/common/Header'
import Post from '@/components/common/Post'
import Spinner from '@/components/skeletons/Spinner'
import useQueryParams from '@/hooks/useQueryParams'
import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'

export default function PostDetail() {
  const { tweet_id } = useParams()
  const queryParams = useQueryParams()
  const params = {
    page: queryParams.page || '1',
    limit: queryParams.limit || '10',
    tweet_type: 2
  }
  const { data: tweetDetailData, isPending: tweetPending } = useQuery({
    queryKey: ['posts', tweet_id],
    queryFn: () => tweetApi.getTweetDetail(tweet_id, params)
  })
  const { data: commentsData, isPending: commentsPending } = useQuery({
    queryKey: ['posts', tweet_id, params],
    queryFn: () => tweetApi.getTweetComments(tweet_id, params)
  })
  const tweetDetail = tweetDetailData?.data.result
  const comments = commentsData?.data.tweets

  return (
    <div className='border-x border-x-dark-4 min-h-[101vh]'>
      <Header title='Bài viết' allow_forward />
      {tweetPending || commentsPending ? (
        <Spinner />
      ) : (
        !tweetDetail && <p className='py-5 text-2xl text-dark-6 text-center'>Bài đăng không tồn tại!</p>
      )}
      {tweetDetail && (
        <>
          <Post tweet={tweetDetail} />
          {comments && comments.map((tweet) => <Post tweet={tweet} />)}
        </>
      )}
    </div>
  )
}
