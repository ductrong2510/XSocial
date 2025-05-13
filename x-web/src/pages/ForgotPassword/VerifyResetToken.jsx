import authApi from '@/apis/auth.api'
import path from '@/constants/path'
import useQueryParams from '@/hooks/useQueryParams'
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'

export default function VerifyResetToken() {
  const navigate = useNavigate()
  const queryParams = useQueryParams()
  const { token } = queryParams
  useEffect(() => {
    const verifyToken = async () => {
      try {
        await authApi.verifyForgotPassword(token)
        navigate({
          pathname: path.resetPassword,
          state: {
            token
          }
        })
      } catch (error) {
        const errorMessage = error.response?.data.message || 'Invalid or expired token.'
        toast.error(errorMessage)
        navigate(path.forgotPassword)
      }
    }
    verifyToken()
  }, [navigate, token])
  return <div></div>
}
