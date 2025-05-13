import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { authSchema } from '@/utils/rules'
import path from '@/constants/path'
import { Link } from 'react-router-dom'
import XSvg from '@/components/Svgs/XSvg'
import { MdEmail, MdPassword } from 'react-icons/md'
import { useMutation } from '@tanstack/react-query'
import authApi from '@/apis/auth.api'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { isAxiosUnprocessableEntity } from '@/utils/utils'

export default function ForgotPassword() {
  const navigate = useNavigate()
  const {
    register,
    handleSubmit,
    formState: { errors },
    setError
  } = useForm({
    resolver: yupResolver(authSchema.pick(['email']))
  })

  const forgotPasswordMutation = useMutation({
    mutationFn: authApi.forgotPassword,
    onSuccess() {
      toast.success('Đã gửi yêu cầu đặt lại mật khẩu, kiểm tra email của bạn')
      navigate(path.login)
    }
  })

  const onSubmit = handleSubmit((data) => {
    forgotPasswordMutation.mutate(data, {
      onError: (error) => {
        if (isAxiosUnprocessableEntity(error)) {
          const formError = error.response?.data.errors
          if (formError?.email.msg === 'User not found') {
            setError('email', {
              type: 'server',
              message: 'Email không tồn tại!'
            })
          }
        }
      }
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
            <h1 className='text-4xl font-extrabold text-white'>Quên mật khẩu</h1>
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

            <button className='w-full p-2 border border-primary-blue rounded-full text-primary-blue cursor-pointer hover:opacity-90'>
              Xác nhận
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
