import { Link } from 'react-router-dom'
import SearchInput from './SearchInput'

export default function RightPannel() {
  return (
    <div className='max-w-[348px] hidden lg:block ml-7.5 py-2.5 sticky top-0 right-0'>
      <SearchInput />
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
      <div className='mt-4 px-4 py-2.5 rounded-2xl bg-black border border-dark-3'>
        <h2 className='text-white text-xl font-bold'>Những điều đang diễn ra</h2>
      </div>
    </div>
  )
}
