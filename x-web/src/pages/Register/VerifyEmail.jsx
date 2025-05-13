import authApi from '@/apis/auth.api'
import { URL_GETME } from '@/apis/user.api'
import path from '@/constants/path'
import useQueryParams from '@/hooks/useQueryParams'
import { setAccessTokenToLS, setProfileToLS, setRefreshTokenToLS } from '@/utils/auth'
import http from '@/utils/http'
import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'

export default function VerifyEmail() {
  const queryParams = useQueryParams()
  const token = queryParams.token
  const navigate = useNavigate()
  const [message, setMessage] = useState('')

  const handleClick = () => {
    navigate(path.home)
    window.location.reload()
  }

  useEffect(() => {
    const verifyEmail = async () => {
      try {
        const res = await authApi.verifyEmail(token)
        if (res.data.result) {
          const { access_token, refresh_token } = res.data.result
          console.log(access_token, refresh_token)
          setAccessTokenToLS(access_token)
          setRefreshTokenToLS(refresh_token)
          setMessage('Xác thực email thành công')
          const meRes = await http.get(URL_GETME)
          if (meRes.data.result) {
            setProfileToLS(meRes.data.result)
          }
        } else {
          setMessage('Email của bạn đã được xác thực trước đó')
        }
      } catch (error) {
        setMessage('Link không hợp lệ, vui lòng gửi lại yêu cầu xác thực mới!')
        console.log(error)
      }
    }
    verifyEmail()
  }, [token])
  return (
    <div className='h-screen bg-black flex flex-col items-center justify-center text-white'>
      <p className='text-xl mb-4 text-center'>{message}</p>
      <button className='underline underline-offset-2 text-2xl cursor-pointer' onClick={handleClick}>
        Trang chủ
      </button>
    </div>
  )
}
