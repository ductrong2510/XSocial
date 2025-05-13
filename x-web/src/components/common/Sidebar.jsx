import { Link, NavLink } from 'react-router-dom'
import XSvg from '../Svgs/XSvg'
import path from '@/constants/path'
import { BiLogOut } from 'react-icons/bi'
import { useMutation } from '@tanstack/react-query'
import { clearLS, getRefreshTokenFromLS } from '@/utils/auth'
import authApi from '@/apis/auth.api'
import { useContext } from 'react'
import { AppContext } from '@/contexts/app.context'

export default function Sidebar() {
  const { profile, reset } = useContext(AppContext)
  const refresh_token = getRefreshTokenFromLS()
  const logoutMutation = useMutation({
    mutationFn: () => authApi.logout({ refresh_token })
  })

  const handleLogout = () => {
    logoutMutation.mutate()
    clearLS()
    reset()
  }
  return (
    <div className='sticky flex flex-col justify-between top-0 left-0 h-screen w-68 px-2.5 overflow-y-auto'>
      <div className='flex flex-col'>
        <Link to={path.home} className='px-2.5 py-3'>
          <XSvg className='size-7 fill-white' />
        </Link>
        <NavLink
          to={path.home}
          className={({ isActive }) =>
            `relative min-h-14 flex gap-5 items-center px-2.5 py-3.5 ${isActive ? 'text-primary-blue' : 'text-white'}`
          }
          end
        >
          <svg
            className='size-7.5 absolute left-2.5 top-3.5'
            viewBox='0 0 30 30'
            fill='none'
            xmlns='http://www.w3.org/2000/svg'
          >
            <path
              d='M28.2249 9.18744L15.5937 2.37119C15.2224 2.17119 14.7762 2.17119 14.4062 2.37119L1.7812 9.18744C1.1737 9.51744 0.947447 10.2749 1.27495 10.8824C1.49995 11.3012 1.9312 11.5387 2.37495 11.5387C2.57495 11.5387 2.77995 11.4912 2.9687 11.3887L3.8862 10.8937L5.8737 24.9562C6.1437 26.4737 7.5112 27.5337 9.1987 27.5337H20.8012C22.4887 27.5337 23.8562 26.4737 24.1287 24.9237L26.1137 10.8924L27.0349 11.3899C27.6412 11.7187 28.3999 11.4924 28.7274 10.8849C29.0562 10.2774 28.8274 9.51869 28.2224 9.19119L28.2249 9.18744ZM14.9999 19.2937C12.7562 19.2937 10.9374 17.4749 10.9374 15.2312C10.9374 12.9874 12.7562 11.1687 14.9999 11.1687C17.2437 11.1687 19.0624 12.9874 19.0624 15.2312C19.0624 17.4749 17.2437 19.2937 14.9999 19.2937Z'
              fill='currentColor'
            />
          </svg>
          <span className='ml-12 text-xl font-bold'>Trang chủ</span>
        </NavLink>
        <NavLink
          to={path.explore}
          className={({ isActive }) =>
            `relative min-h-14 flex gap-5 items-center px-2.5 py-3.5 ${isActive ? 'text-primary-blue' : 'text-white'}`
          }
        >
          <svg
            className='size-7.5 absolute left-2.5 top-3.5'
            viewBox='0 0 24 24'
            fill='none'
            xmlns='http://www.w3.org/2000/svg'
          >
            <path
              d='M10.25 4.25c-3.314 0-6 2.686-6 6s2.686 6 6 6c1.657 0 3.155-.67 4.243-1.757 1.087-1.088 1.757-2.586 1.757-4.243 0-3.314-2.686-6-6-6zm-9 6c0-4.971 4.029-9 9-9s9 4.029 9 9c0 1.943-.617 3.744-1.664 5.215l4.475 4.474-2.122 2.122-4.474-4.475c-1.471 1.047-3.272 1.664-5.215 1.664-4.971 0-9-4.029-9-9z'
              fill='currentColor'
            />
          </svg>
          <span className='ml-12 text-xl font-bold'>Khám phá</span>
        </NavLink>
        <NavLink
          to={path.message}
          className={({ isActive }) =>
            `relative min-h-14 flex gap-5 items-center px-2.5 py-3.5 ${isActive ? 'text-primary-blue' : 'text-white'}`
          }
        >
          <svg
            className='size-7.5 absolute left-2.5 top-3.5'
            viewBox='0 0 30 30'
            fill='none'
            xmlns='http://www.w3.org/2000/svg'
          >
            <path
              d='M24.0625 3.77246H5.9375C4.04125 3.77246 2.5 5.31496 2.5 7.21246V22.8312C2.5 24.7287 4.04125 26.2725 5.9375 26.2725H24.0625C25.9587 26.2725 27.5 24.7287 27.5 22.8312V7.21246C27.5 5.31496 25.9587 3.77246 24.0625 3.77246ZM5.9375 5.64746H24.0625C24.925 5.64746 25.625 6.34746 25.625 7.20996V8.10246L15.5625 14.8112C15.2212 15.0362 14.78 15.0387 14.4375 14.8087L4.375 8.10246V7.20996C4.375 6.34746 5.075 5.64746 5.9375 5.64746ZM24.0625 24.395H5.9375C5.075 24.395 4.375 23.695 4.375 22.8325V10.3L13.425 16.3375C13.9037 16.6575 14.4525 16.8175 15 16.8175C15.55 16.8175 16.0963 16.6575 16.575 16.3387L25.625 10.3012V22.8287C25.625 23.6912 24.925 24.3912 24.0625 24.3912V24.395Z'
              fill='currentColor'
            />
          </svg>

          <span className='ml-12 text-xl font-bold'>Tin nhắn</span>
        </NavLink>
        <NavLink
          to={path.bookmarks}
          className={({ isActive }) =>
            `relative min-h-14 flex gap-5 items-center px-2.5 py-3.5 ${isActive ? 'text-primary-blue' : 'text-white'}`
          }
        >
          <svg
            className='size-7.5 absolute left-2.5 top-3.5'
            viewBox='0 0 24 24'
            fill='none'
            xmlns='http://www.w3.org/2000/svg'
          >
            <path
              d='M19.9 23.5C19.743 23.5 19.588 23.45 19.458 23.356L12 17.928L4.54198 23.358C4.31398 23.522 4.01198 23.548 3.75998 23.418C3.50998 23.291 3.34998 23.033 3.34998 22.751V5.59998C3.34998 4.35998 4.35998 3.34998 5.59998 3.34998H18.398C19.638 3.34998 20.648 4.35998 20.648 5.59998V22.75C20.648 23.032 20.49 23.29 20.238 23.418C20.132 23.473 20.015 23.5 19.898 23.5H19.9ZM12 16.25C12.155 16.25 12.31 16.298 12.44 16.394L19.15 21.277V5.59998C19.15 5.18798 18.813 4.84998 18.4 4.84998H5.59998C5.18698 4.84998 4.84998 5.18798 4.84998 5.59998V21.277L11.56 16.394C11.69 16.298 11.845 16.25 12 16.25Z'
              fill='currentColor'
            />
          </svg>

          <span className='ml-12 text-xl font-bold'>Dấu trang</span>
        </NavLink>
        <NavLink
          to={`/${profile.username}`}
          className={({ isActive }) =>
            `relative min-h-14 flex gap-5 items-center px-2.5 py-3.5 ${isActive ? 'text-primary-blue' : 'text-white'}`
          }
        >
          <svg
            className='size-7.5 absolute left-2.5 top-3.5'
            viewBox='0 0 30 30'
            fill='none'
            xmlns='http://www.w3.org/2000/svg'
          >
            <path
              d='M15 14.7699C16.6938 14.7699 18.59 14.5824 19.8 13.1999C20.8175 12.0374 21.1475 10.2399 20.8075 7.70995C20.3325 4.1787 18.1613 2.06995 15 2.06995C11.8388 2.06995 9.6675 4.1787 9.1925 7.71245C8.8525 10.2399 9.1825 12.0374 10.2 13.1999C11.41 14.5837 13.3063 14.7699 15 14.7699ZM11.05 7.95995C11.2525 6.45995 12.0338 3.94495 15 3.94495C17.9663 3.94495 18.7475 6.4612 18.95 7.95995C19.2088 9.89745 19.0213 11.2437 18.3875 11.9662C17.8188 12.6162 16.805 12.8949 15 12.8949C13.195 12.8949 12.1813 12.6162 11.6125 11.9662C10.9788 11.2437 10.7913 9.8962 11.05 7.95995ZM25.35 24.0449C24.2538 19.6374 19.9975 16.5574 15 16.5574C10.0025 16.5574 5.74625 19.6374 4.65 24.0449C4.435 24.9099 4.615 25.7949 5.14375 26.4699C5.65375 27.1199 6.44375 27.4949 7.31 27.4949H22.69C23.5563 27.4949 24.3463 27.1199 24.8563 26.4699C25.3863 25.7949 25.565 24.9112 25.3488 24.0449H25.35ZM23.38 25.3149C23.2225 25.5149 22.985 25.6224 22.69 25.6224H7.31C7.01625 25.6224 6.7775 25.5162 6.62 25.3149C6.44875 25.0974 6.395 24.7999 6.47 24.4974C7.3575 20.9287 10.8663 18.4349 15 18.4349C19.1338 18.4349 22.6425 20.9274 23.53 24.4974C23.605 24.7999 23.5513 25.0974 23.38 25.3149Z'
              fill='currentColor'
            />
          </svg>

          <span className='ml-12 text-xl font-bold'>Hồ sơ</span>
        </NavLink>
      </div>
      <div className='pt-2.5 pb-5 flex items-center'>
        <div className='size-10 rounded-full overflow-hidden flex-shrink-0'>
          <img src={profile.avatar || '/avatar-placeholder.png'} alt='' className='w-full h-full object-cover' />
        </div>
        <Link to={''} className='ml-2.5 overflow-hidden'>
          <h3 className='text-[16px] text-white font-bold line-clamp-2 text-ellipsis'>{profile.name}</h3>
          <span className='text-[16px] text-dark-6 line-clamp-1 text-ellipsis'>@{profile.username}</span>
        </Link>
        <button className='ml-auto cursor-pointer' onClick={handleLogout}>
          <BiLogOut className='text-white size-7' />
        </button>
      </div>
    </div>
  )
}
