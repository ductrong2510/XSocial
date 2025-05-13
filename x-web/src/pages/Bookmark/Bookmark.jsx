import tweetApi from '@/apis/tweet.api'
import Header from '@/components/common/Header'
import Post from '@/components/common/Post'
import Spinner from '@/components/skeletons/Spinner'
import useQueryParams from '@/hooks/useQueryParams'
import { useQuery } from '@tanstack/react-query'

export default function Bookmark() {
  const queryParams = useQueryParams()
  const params = {
    page: Number(queryParams.page) || 1,
    limit: Number(queryParams.limit) || 10
  }
  const { data, isPending } = useQuery({
    queryKey: ['bookmarks'],
    queryFn: () => tweetApi.getBookmarks(params)
  })
  const bookmarks = data?.data.tweets

  return (
    <div className='border-x border-x-dark-4 min-h-[101vh]'>
      {/* Header */}
      <Header title='Dấu trang' allow_forward />
      <div className='flex flex-col gap-3'>
        {isPending ? (
          <Spinner />
        ) : (
          !bookmarks && <p className='text-2xl text-dark-4 text-center'>Chưa có bài viết được lưu!</p>
        )}
        {bookmarks && bookmarks.map((tweet) => <Post key={tweet._id} tweet={tweet} />)}
      </div>
    </div>
  )
}
