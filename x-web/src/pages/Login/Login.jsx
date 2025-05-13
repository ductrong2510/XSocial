import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { authSchema } from '@/utils/rules'
import path from '@/constants/path'
import { Link } from 'react-router-dom'
import XSvg from '@/components/Svgs/XSvg'
import { MdEmail, MdPassword } from 'react-icons/md'
import { useMutation } from '@tanstack/react-query'
import authApi from '@/apis/auth.api'
import { useContext } from 'react'
import { AppContext } from '@/contexts/app.context'
import { getProfileFromLS } from '@/utils/auth'

export default function Login() {
  const { setIsAuthenticated, setProfile } = useContext(AppContext)

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(authSchema.pick(['email', 'password']))
  })

  const loginMutation = useMutation({
    mutationFn: authApi.login,
    onSuccess() {
      setIsAuthenticated(true)
      setProfile(getProfileFromLS())
    }
  })

  const onSubmit = handleSubmit((data) => {
    loginMutation.mutate(data)
  })

  return (
    <div className='container'>
      <div className='flex h-screen bg-black'>
        <div className='flex-1 hidden lg:flex items-center justify-center'>
          <XSvg className='lg:w-2/3 fill-white' />
        </div>
        <div className='flex-1 flex flex-col justify-center items-center'>
          <form className='flex gap-4 flex-col' onSubmit={onSubmit}>
            <XSvg className='w-24 lg:hidden fill-white' />
            <h1 className='text-4xl font-extrabold text-white'>Welcome to XSocial</h1>
            <div className='mb-1'>
              <label htmlFor='email' className='flex items-center gap-1 mb-2 text-sm font-medium text-white'>
                <MdEmail />
                Email
              </label>
              <input
                type='text'
                id='email'
                className='border border-gray-600 text-sm rounded-lg focus:ring-primary focus:border-primary block w-full p-2.5  placeholder-gray-400 text-white'
                {...register('email')}
              />
              <p className='mt-1 text-red-500 min-h-[1.25rem] text-sm'>{errors.email?.message}</p>
            </div>
            <div className='mb-1'>
              <label htmlFor='password' className='flex items-center gap-1 mb-2 text-sm font-medium text-white'>
                <MdPassword />
                Mật khẩu
              </label>
              <input
                type='password'
                id='password'
                className='border border-gray-600 text-sm rounded-lg focus:ring-primary focus:border-primary block w-full p-2.5  placeholder-gray-400 text-white'
                {...register('password')}
              />
              <p className='mt-1 text-red-500 min-h-[1.25rem] text-sm'>{errors.password?.message}</p>
            </div>

            <button className='w-full p-2 border border-primary-blue rounded-full text-primary-blue cursor-pointer hover:opacity-90'>
              Đăng nhập
            </button>
          </form>
          <div className='flex gap-2 mt-4'>
            <p className='text-white text-lg'>Bạn mới biết đến XSocial?</p>
            <Link to={path.register} className='text-white text-lg text-center underline'>
              Đăng ký
            </Link>
          </div>
          <div className='mt-3'>
            <div className='text-white text-center'>hoặc</div>
            <Link to={path.forgotPassword} className='mt-2 text-center text-white underline underline-offset-2'>
              Quên mật khẩu
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
