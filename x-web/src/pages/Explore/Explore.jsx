import tweetApi from '@/apis/tweet.api'
import Post from '@/components/common/Post'
import SearchInput from '@/components/common/SearchInput'
import Spinner from '@/components/skeletons/Spinner'
import useQueryParams from '@/hooks/useQueryParams'
import { useQuery } from '@tanstack/react-query'
import { omit } from 'lodash'
import { useNavigate, useLocation } from 'react-router-dom'

export default function Explore() {
  const navigate = useNavigate()
  const location = useLocation()
  const queryParams = useQueryParams()
  const query = {
    content: queryParams.content,
    hashtag: queryParams.hashtag,
    page: queryParams.page || 1,
    limit: queryParams.limit || 10
  }
  const hasSearched = Boolean(query.content || query.hashtag)
  const searchText = location.state?.searchText || ''

  const { data: postsWithContentData, isFetching: postsWithContentFetching } = useQuery({
    queryKey: ['content', query.content],
    queryFn: () => tweetApi.searchContent(omit(query, 'hashtag')),
    enabled: Boolean(query.content)
  })
  const { data: postsWithHashtagData, isFetching: postsWithHashtagFetching } = useQuery({
    queryKey: ['content', query.hashtag],
    queryFn: () => tweetApi.searchHashtag({ ...omit(query, ['content', 'hashtag']), content: query.hashtag }),
    enabled: Boolean(query.hashtag)
  })
  const postsWithContent = postsWithContentData?.data.tweets || []
  const postsWithHashtag = postsWithHashtagData?.data.tweets || []

  return (
    <div className='border-x border-x-dark-4 min-h-[101vh]'>
      <div className='p-4 flex items-center gap-9 border-b border-b-dark-4'>
        <button className='text-primary-blue cursor-pointer' onClick={() => navigate(-1)}>
          <svg className='w-5' viewBox='0 0 17 14' fill='none' xmlns='http://www.w3.org/2000/svg'>
            <path
              d='M16 6H3.41399L7.70699 1.707C8.09699 1.317 8.09699 0.683997 7.70699 0.292997C7.31699 -0.0980028 6.68399 -0.0970028 6.29299 0.292997L0.292988 6.293C-0.0970117 6.683 -0.0970117 7.316 0.292988 7.707L6.29299 13.707C6.48799 13.902 6.74299 14 6.99999 14C7.25699 14 7.51199 13.902 7.70699 13.707C8.09699 13.317 8.09699 12.684 7.70699 12.293L3.41399 8H16C16.553 8 17 7.553 17 7C17 6.447 16.553 6 16 6Z'
              fill='currentColor'
            />
          </svg>
        </button>
        <div className='flex-1'>
          <SearchInput defaultValue={searchText} />
        </div>
      </div>

      {!hasSearched && <p className='p-4 text-dark-6 text-2xl text-center'>Nhập từ khoá để tìm kiếm...</p>}
      {hasSearched &&
        !postsWithContentFetching &&
        !postsWithHashtagFetching &&
        !postsWithContent.length &&
        !postsWithHashtag.length && <p className='p-4 text-dark-6 text-2xl text-center'>Không tìm thấy kết quả!</p>}
      {postsWithContentFetching && postsWithHashtagFetching && <Spinner />}
      {(postsWithContent.length > 0 || postsWithHashtag.length > 0) && (
        <>
          {postsWithContent.map((tweet) => (
            <Post key={tweet._id} tweet={tweet} />
          ))}
          {postsWithHashtag.map((tweet) => (
            <Post key={tweet._id} tweet={tweet} />
          ))}
        </>
      )}
    </div>
  )
}
