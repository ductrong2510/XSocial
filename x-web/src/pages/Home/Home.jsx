import CreatePost from '@/components/common/CreatePost'
import Header from '@/components/common/Header'
import Post from '@/components/common/Post'
import Spinner from '@/components/skeletons/Spinner'
import { fetchTweetsAPI } from '@/utils/tweetsPagination'
import { useInfiniteQuery } from '@tanstack/react-query'
import { Fragment } from 'react'
import { useRef } from 'react'
import { useEffect } from 'react'

export default function Home() {
  const { data, fetchNextPage, isFetchingNextPage, hasNextPage, isLoading } = useInfiniteQuery({
    queryKey: ['newfeeds'],
    queryFn: ({ pageParam }) => fetchTweetsAPI({ pageParam, tweetAPIEndpoint: 'getNewfeeds' }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      console.log('Last Page Data:', lastPage)
      const nextPage = lastPage.nextPage // Hoặc logic tính toán nextPage của bạn
      console.log('Calculated Next Page Param:', nextPage)
      return lastPage.nextPage
    }
  })

  const observerTarget = useRef(null)

  useEffect(() => {
    if (!observerTarget.current) {
      console.warn('Observer target is null')
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage()
        }
      },
      {
        threshold: 0.8
      }
    )
    if (observerTarget.current) {
      observer.observe(observerTarget.current)
    }
    return () => {
      if (observerTarget.current) {
        // eslint-disable-next-line react-hooks/exhaustive-deps
        observer.unobserve(observerTarget.current)
      }
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage, observerTarget])

  return (
    <div className='min-h-[101vh] border-x border-x-dark-4'>
      <Header title='Trang chủ' />
      <CreatePost />
      {data?.pages &&
        data.pages.map((pageData, pageIndex) => (
          <Fragment key={pageIndex}>
            {pageData.items.map((tweet) => (
              <Post key={tweet._id} tweet={tweet} />
            ))}
          </Fragment>
        ))}
      <div ref={observerTarget} className='h-px' />
      {isLoading && <Spinner />}
      {isFetchingNextPage && <p className='p-3 text-center text-dark-6'>Đang tải thêm ...</p>}
    </div>
  )
}
