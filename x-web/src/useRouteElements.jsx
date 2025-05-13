import { Navigate, Outlet, useRoutes } from 'react-router-dom'
import path from './constants/path'
import Login from './pages/Login/Login'
import Register from './pages/Register/Register'
import { useContext } from 'react'
import { AppContext } from './contexts/app.context'
import MainLayout from './layouts/MainLayout/MainLayout'
import Home from './pages/Home/Home'
import Profile from './pages/Profile/Profile'
import Bookmark from './pages/Bookmark/Bookmark'
import PostDetail from './pages/PostDetail/PostDetail'
import ForgotPassword from './pages/ForgotPassword/ForgotPassword'
import VerifyResetToken from './pages/ForgotPassword/VerifyResetToken'
import ResetPassword from './pages/ForgotPassword/ResetPassword'
import VerifyEmail from './pages/Register/VerifyEmail'
import Explore from './pages/Explore/Explore'

function RejectedRoute() {
  const { isAuthenticated } = useContext(AppContext)
  if (isAuthenticated) {
    return <Navigate to={path.home} replace />
  }
  return <Outlet />
}

function ProtectedRoute() {
  const { isAuthenticated } = useContext(AppContext)
  if (!isAuthenticated) {
    return <Navigate to={path.login} replace />
  }
  return <Outlet />
}

export default function useRouteElements() {
  const routeElements = useRoutes([
    {
      path: `${path.posts}/:tweet_id`,
      element: (
        <MainLayout>
          <PostDetail />
        </MainLayout>
      )
    },
    {
      path: path.verifyResetToken,
      element: <VerifyResetToken />
    },
    {
      path: path.verifyEmail,
      element: <VerifyEmail />
    },
    {
      path: '',
      element: <ProtectedRoute />,
      children: [
        {
          path: path.home,
          element: (
            <MainLayout>
              <Home />
            </MainLayout>
          )
        },
        {
          path: path.bookmarks,
          element: (
            <MainLayout>
              <Bookmark />
            </MainLayout>
          )
        },
        {
          path: path.explore,
          element: (
            <MainLayout>
              <Explore />
            </MainLayout>
          )
        },
        {
          path: path.userProfile,
          element: (
            <MainLayout>
              <Profile />
            </MainLayout>
          )
        }
      ]
    },
    {
      path: '',
      element: <RejectedRoute />,
      children: [
        {
          path: path.login,
          element: <Login />
        },
        {
          path: path.register,
          element: <Register />
        },
        {
          path: path.forgotPassword,
          element: <ForgotPassword />
        },
        {
          path: path.resetPassword,
          element: <ResetPassword />
        }
      ]
    }
  ])
  return routeElements
}
