import authApi from '@/apis/auth.api'
import XSvg from '@/components/Svgs/XSvg'
import path from '@/constants/path'
import { authSchema } from '@/utils/rules'
import { yupResolver } from '@hookform/resolvers/yup'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { MdPassword } from 'react-icons/md'
import { useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'

export default function ResetPassword() {
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(authSchema.pick(['password', 'confirm_password']))
  })

  const navigate = useNavigate()
  const location = useLocation()
  const token = location.state?.token

  const resetPasswordMutation = useMutation({
    mutationFn: authApi.resetPassword,
    onSuccess() {
      toast.success('Đặt lại mật khẩu thành công')
      navigate(path.login)
    },
    onError(error) {
      const errorMessage = error.response?.data.message || 'Invalid or expired token.'
      toast.error(errorMessage)
      setTimeout(() => {
        navigate(path.login)
      }, 2000)
    }
  })

  const onSubmit = handleSubmit((data) => {
    resetPasswordMutation.mutate({
      ...data,
      forgot_password_token: token
    })
  })

  return (
    <div className='container'>
      <div className='grid grid-cols-2 h-screen bg-black'>
        <div className='hidden lg:flex items-center justify-center'>
          <XSvg className='lg:w-2/3 fill-white' />
        </div>
        <div className='flex min-w-max flex-col justify-center items-center'>
          <form className='flex gap-4 flex-col' onSubmit={onSubmit}>
            <XSvg className='w-24 lg:hidden fill-white' />
            <h1 className='text-4xl font-extrabold text-white'>Đặt lại mật khẩu</h1>
            <div className='mb-1'>
              <label htmlFor='email' className='flex items-center gap-1 mb-2 text-sm font-medium text-white'>
                <MdPassword />
                Mật khẩu mới
              </label>
              <input
                type='text'
                id='email'
                className='border border-gray-600 text-sm rounded-lg focus:ring-primary focus:border-primary block w-full p-2.5  placeholder-gray-400 text-white'
                {...register('email')}
              />
              <p className='mt-1 text-red-500 min-h-[1.25rem] text-sm'>{errors.password?.message}</p>
            </div>
            <div className='mb-1'>
              <label htmlFor='password' className='flex items-center gap-1 mb-2 text-sm font-medium text-white'>
                <MdPassword />
                Nhập lại mật khẩu mới
              </label>
              <input
                type='password'
                id='password'
                className='border border-gray-600 text-sm rounded-lg focus:ring-primary focus:border-primary block w-full p-2.5  placeholder-gray-400 text-white'
                {...register('password')}
              />
              <p className='mt-1 text-red-500 min-h-[1.25rem] text-sm'>{errors.confirm_password?.message}</p>
            </div>

            <button className='w-full p-2 border border-primary-blue rounded-full text-primary-blue cursor-pointer hover:opacity-90'>
              Xác nhận
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
