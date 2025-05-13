import { Link } from 'react-router-dom'
import SearchInput from './SearchInput'
import { useContext } from 'react'
import { AppContext } from '@/contexts/app.context'
import { useMatch, createSearchParams } from 'react-router-dom'
import path from '@/constants/path'
import { useQuery } from '@tanstack/react-query'
import hashtagApi from '@/apis/hashtag.api'

export default function RightPannel() {
  const { profile } = useContext(AppContext)
  const matches = useMatch(path.explore)
  const isExplore = Boolean(matches)

  const { data: hashtagsTrendingData } = useQuery({
    queryKey: ['hashtags'],
    queryFn: () => hashtagApi.getTrendingHashtags({ page: 1, limit: 8 })
  })
  const hashtagsTrending = hashtagsTrendingData?.data.result || []

  return (
    <div className='w-[350px] hidden lg:block ml-7.5 py-2.5 sticky -top-20 right-0'>
      {!isExplore && <SearchInput />}
      {profile && profile.verify === 0 && (
        <div className='mt-4 px-4 py-2.5 rounded-2xl bg-black border border-dark-3'>
          <h2 className='text-white text-xl font-bold'>Xác thực Email!</h2>
          <p className='text-white mt-3'>Bạn chưa xác thực email. Hãy xác thực để mở khóa các tính năng mới.</p>
          <Link
            to={''}
            className='mt-3 py-2 px-3 rounded-full text-white inline-block min-w-18 text-center bg-primary-blue font-semibold hover:opacity-90'
          >
            Xác thực
          </Link>
        </div>
      )}

      <div className='mt-4 px-4 py-2.5 rounded-2xl text-white bg-black border border-dark-3'>
        <h2 className='text-xl font-bold pb-3'>Những điều đang diễn ra</h2>
        {hashtagsTrending?.map((hashtag) => (
          <Link
            key={hashtag._id}
            to={{
              pathname: path.explore,
              search: createSearchParams({
                hashtag: hashtag.name
              }).toString()
            }}
            state={{ searchText: `#${hashtag.name}` }}
            className='block py-1'
          >
            <div className='text-dark-6 text-sm'>Chủ đề nổi trội</div>
            <div className='font-bold'>#{hashtag.name}</div>
            <div className='text-dark-6 text-xs'>{hashtag.tweet_count} bài đăng</div>
          </Link>
        ))}
      </div>
    </div>
  )
}
