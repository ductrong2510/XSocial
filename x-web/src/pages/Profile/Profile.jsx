import { Link } from 'react-router-dom'
import Post from '@/components/common/Post'
import { Button } from '@/components/ui/button'
import Header from '@/components/common/Header'
import { useContext } from 'react'
import { AppContext } from '@/contexts/app.context'
import { formatJoinDate, isAxiosUnprocessableEntity } from '@/utils/utils'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useState } from 'react'
import { format } from 'date-fns'
import { CalendarIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { updateProfileSchema } from '@/utils/rules'
import { useMemo } from 'react'
import { useInfiniteQuery, useMutation, useQuery } from '@tanstack/react-query'
import userApi from '@/apis/user.api'
import mediaApi from '@/apis/media.api'
import { toast } from 'react-toastify'
import { useEffect } from 'react'
import { setProfileToLS } from '@/utils/auth'
import { useParams } from 'react-router-dom'
import clsx from 'clsx'
import tweetApi from '@/apis/tweet.api'
import Spinner from '@/components/skeletons/Spinner'
import { fetchTweetsAPI } from '@/utils/tweetsPagination'
import { useRef } from 'react'
import { Fragment } from 'react'

export default function Profile() {
  const { profile: myProfile, setProfile } = useContext(AppContext)
  const { username: usernameParam } = useParams()
  const isMe = usernameParam === myProfile.username
  console.log(usernameParam)

  const {
    data: profileData,
    refetch,
    isError
  } = useQuery({
    queryKey: ['me'],
    queryFn: userApi.getMe,
    enabled: isMe
  })
  const { data: userProfileData, isPending: userProfilePending } = useQuery({
    queryKey: ['userProfile', usernameParam],
    queryFn: () => userApi.getUserProfile(usernameParam),
    enabled: !isMe
  })
  const userProfile = userProfileData?.data.result
  const profile = isMe ? myProfile : userProfile
  const [isFollowed, setIsFollowed] = useState(!!profile?.isFollowed)

  useEffect(() => {
    if (!isError && profileData) {
      setProfile(profileData.data.result)
    }
  }, [profileData, setProfile, isError])

  const [tweetType, setTweetType] = useState('post')
  const [openEdit, setOpenEdit] = useState(false)
  const [date, setDate] = useState(new Date(myProfile.date_of_birth))
  const [avatarFile, setAvatarFile] = useState()
  const [coverPhotoFile, setCoverPhotoFile] = useState()
  const avatarPreview = useMemo(() => (avatarFile ? URL.createObjectURL(avatarFile) : ''), [avatarFile])
  const coverPhotoPreview = useMemo(() => (coverPhotoFile ? URL.createObjectURL(coverPhotoFile) : ''), [coverPhotoFile])

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue
  } = useForm({
    resolver: yupResolver(updateProfileSchema)
  })

  const updateProfileMutation = useMutation({
    mutationFn: userApi.updateProfile,
    onSuccess() {
      toast.success('Cập nhật thành công!')
      refetch()
        .then((result) => {
          setProfileToLS(result.data)
        })
        .catch((error) => {
          toast.error(error.message)
        })
      setOpenEdit(false)
      setAvatarFile(null)
      setCoverPhotoFile(null)
    }
  })

  // const { data: userTweetsData, isPending } = useQuery({
  //   queryKey: ['userPosts', { user_id: profile?._id, tweetType }],
  //   queryFn: () =>
  //     tweetApi.getUserPost(profile._id, {
  //       page: 1,
  //       limit: 10,
  //       type: tweetType
  //     })
  // })

  const {
    data: userTweets,
    fetchNextPage,
    isFetchingNextPage,
    hasNextPage,
    isPending
  } = useInfiniteQuery({
    queryKey: ['userPosts', { user_id: profile?._id, tweetType }],
    queryFn: ({ pageParam }) =>
      fetchTweetsAPI({ pageParam, tweetAPIEndpoint: 'getUserPost', user_id: profile?._id, type: tweetType }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      return lastPage.nextPage
    }
  })
  const observerTarget = useRef(null)
  useEffect(() => {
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
  const noPosts = !userTweets || !userTweets.pages || userTweets.pages.every((page) => page.items.length === 0)

  const handleFollow = async () => {
    try {
      setIsFollowed(!isFollowed)
      if (isFollowed) {
        await userApi.unfollow(profile._id)
      } else {
        await userApi.follow(profile._id)
      }
    } catch (error) {
      toast.error(error.response?.data.message || error.message)
    }
  }

  const handleType = (type) => {
    console.log(type)
    setTweetType(type)
  }

  const onOpenChange = () => {
    setOpenEdit(!openEdit)
    setAvatarFile(null)
    setCoverPhotoFile(null)
  }

  const handleImageChange = (e, imageName) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 307200 || !file.type.includes('image')) {
        // 300KB
        toast.error('Dung lượng file tối đa 300 KB. Định dạng: .JPEG, .PNG', {
          position: 'top-center'
        })
      } else {
        if (imageName === 'avatar') setAvatarFile(file)
        else setCoverPhotoFile(file)
      }
    }
  }

  const onSubmit = handleSubmit(
    async (data) => {
      try {
        if (avatarFile) {
          const form = new FormData()
          form.append('image', avatarFile)
          const res = await mediaApi.uploadImage(form)
          const avatar = res?.data.result[0].url
          data['avatar'] = avatar
        }
        if (coverPhotoFile) {
          const form = new FormData()
          form.append('image', avatarFile)
          const res = await mediaApi.uploadImage(form)
          const coverPhoto = res?.data.result[0].url
          data['cover_photo'] = coverPhoto
        }
        const body = Object.fromEntries(Object.entries(data).filter(([key, value]) => value !== myProfile[key]))
        if (date.toISOString() !== myProfile.date_of_birth) {
          body['date_of_birth'] = date.toISOString()
        }
        updateProfileMutation.mutate(body, {
          onError: (error) => {
            if (isAxiosUnprocessableEntity(error)) {
              const formError = error.response.data?.errors
              Object.keys(formError).forEach((key) => {
                toast.error(formError[key].msg)
              })
            }
          }
        })
      } catch (error) {
        console.log(error)
      }
    },
    () => {
      Object.keys(errors).forEach((key) => {
        toast.error(errors[key].message)
      })
    }
  )

  useEffect(() => {
    setValue('name', myProfile.name)
    setValue('username', myProfile.username)
    setValue('bio', myProfile.bio)
    setValue('location', myProfile.location)
    setValue('website', myProfile.website)
  }, [myProfile, setValue])

  if (!profile)
    return (
      <div className='border-x border-x-dark-4 min-h-[101vh]'>
        <Header title='User unknow' allow_forward />
        <p className='p-4 text-2xl text-center text-dark-6'>Người dùng không tồn tại!</p>
      </div>
    )
  else if (!isMe && userProfilePending) {
    return (
      <div className='border-x border-x-dark-4 min-h-[101vh]'>
        <Header title='Loading...' allow_forward />
        <Spinner />
      </div>
    )
  }
  return (
    <div className='border-x border-x-dark-4 min-h-[101vh]'>
      {/* Header */}
      <Header title={profile.name} allow_forward />
      {/* Cover photo */}
      <div className='relative'>
        <div className='pt-[33%]' />
        <img
          src={coverPhotoPreview || profile.cover_photo || '/cover.jpg'}
          alt=''
          className='absolute top-0 left-0 w-full h-full object-cover'
        />
      </div>
      {/* Avatar */}
      <div className='flex justify-between items-center flex-wrap px-4'>
        <div className='relative z-10 w-1/4 min-w-12 rounded-full overflow-hidden mt-[-15%] mb-3'>
          <img
            src={avatarPreview || profile.avatar || '/avatar-placeholder.png'}
            alt=''
            className='w-full aspect-square object-cover'
          />
        </div>
        <div className='flex items-center gap-2'>
          {/* <button className='h-10 min-w-25 px-4 flex items-center justify-center rounded-full font-bold text-primary-blue border border-primary-blue cursor-pointer hover:opacity-90'>
            Chỉnh sửa
          </button> */}
          {!isMe && (
            <>
              <button className='text-white rounded-full border border-dark-6 p-1 cursor-pointer'>
                <svg className='w-5' viewBox='0 0 22 22' fill='none' xmlns='http://www.w3.org/2000/svg'>
                  <path
                    fillRule='evenodd'
                    clipRule='evenodd'
                    d='M3.42204 3.3986C7.62017 -0.799534 14.4267 -0.799534 18.6248 3.3986C22.823 7.59674 22.823 14.4033 18.6248 18.6014C17.3912 19.835 15.4959 20.963 13.3839 21.4682C11.2615 21.9759 8.86459 21.8653 6.70144 20.5286C6.5892 20.4592 6.51734 20.4149 6.46306 20.3832C6.42621 20.3618 6.40983 20.3536 6.40649 20.3519C6.37003 20.3377 6.35776 20.3362 6.35669 20.336C6.35497 20.3357 6.34132 20.3336 6.29965 20.3368C6.30693 20.3362 6.29953 20.3359 6.25527 20.3459C6.20826 20.3566 6.14639 20.3725 6.04199 20.3996L6.0155 20.4064C5.4091 20.5636 4.91717 20.6911 4.52114 20.7658C4.12285 20.8409 3.73632 20.881 3.36448 20.8053C2.28322 20.5852 1.43819 19.7402 1.21814 18.659C1.14246 18.2871 1.18253 17.9006 1.25763 17.5023C1.33231 17.1063 1.45982 16.6143 1.617 16.0079L1.62387 15.9814C1.65094 15.877 1.66687 15.8152 1.6775 15.7682C1.68748 15.724 1.68715 15.7166 1.6866 15.7239C1.68976 15.6827 1.68762 15.6689 1.68728 15.6668C1.68698 15.6647 1.68503 15.6517 1.67131 15.6166C1.6696 15.6132 1.66143 15.597 1.64011 15.5606C1.60858 15.5068 1.56441 15.4356 1.49511 15.3241C0.156531 13.1701 0.0172084 10.7994 0.514813 8.68213C1.00983 6.57586 2.14237 4.67827 3.42204 3.3986ZM17.5642 4.45926C13.9518 0.846913 8.09505 0.846913 4.4827 4.45926C3.39398 5.54798 2.40416 7.19937 1.97503 9.02531C1.54849 10.8402 1.68323 12.785 2.76913 14.5323C2.77898 14.5482 2.78885 14.564 2.79872 14.5798C2.90213 14.7457 3.0045 14.91 3.06314 15.0572C3.16805 15.3207 3.20389 15.5559 3.1822 15.8386C3.17011 15.9962 3.12747 16.1598 3.0866 16.3166C3.08301 16.3304 3.07943 16.3441 3.07589 16.3578C2.91021 16.997 2.79584 17.4399 2.73166 17.7803C2.66681 18.1241 2.67147 18.2786 2.68801 18.3598C2.78803 18.8513 3.17214 19.2354 3.66362 19.3354C3.74485 19.352 3.89931 19.3566 4.24318 19.2918C4.58357 19.2276 5.02643 19.1132 5.66564 18.9475C5.67934 18.944 5.69309 18.9404 5.70689 18.9368C5.86359 18.896 6.02697 18.8534 6.18408 18.8413C6.46644 18.8194 6.69992 18.8547 6.96321 18.959C7.11011 19.0172 7.27502 19.1194 7.44202 19.2229C7.45799 19.2328 7.47399 19.2427 7.48999 19.2526C9.23664 20.332 11.2033 20.4475 13.0349 20.0093C14.877 19.5687 16.5261 18.5788 17.5642 17.5407C21.1765 13.9284 21.1765 8.07161 17.5642 4.45926Z'
                    fill='currentColor'
                  />
                  <path
                    d='M8.05288 10.8578C8.05288 11.4101 7.60517 11.8578 7.05288 11.8578C6.5006 11.8578 6.05288 11.4101 6.05288 10.8578C6.05288 10.3055 6.5006 9.85779 7.05288 9.85779C7.60517 9.85779 8.05288 10.3055 8.05288 10.8578Z'
                    fill='currentColor'
                  />
                  <path
                    d='M12.0529 10.8578C12.0529 11.4101 11.6052 11.8578 11.0529 11.8578C10.5006 11.8578 10.0529 11.4101 10.0529 10.8578C10.0529 10.3055 10.5006 9.85779 11.0529 9.85779C11.6052 9.85779 12.0529 10.3055 12.0529 10.8578Z'
                    fill='currentColor'
                  />
                  <path
                    d='M16.0529 10.8578C16.0529 11.4101 15.6052 11.8578 15.0529 11.8578C14.5006 11.8578 14.0529 11.4101 14.0529 10.8578C14.0529 10.3055 14.5006 9.85779 15.0529 9.85779C15.6052 9.85779 16.0529 10.3055 16.0529 10.8578Z'
                    fill='currentColor'
                  />
                </svg>
              </button>
              <button
                onClick={handleFollow}
                className={clsx(
                  'h-10 min-w-25 px-4 flex items-center justify-center rounded-full font-bold border border-primary-blue cursor-pointer hover:opacity-90',
                  {
                    'text-primary-blue': isFollowed,
                    'bg-primary-blue text-white': !isFollowed
                  }
                )}
              >
                {isFollowed ? 'Đã theo dõi' : 'Theo dõi'}
              </button>
            </>
          )}
          {isMe && (
            <Dialog open={openEdit} onOpenChange={onOpenChange}>
              <DialogTrigger asChild>
                <button className='h-10 min-w-25 px-4 flex items-center justify-center rounded-full font-bold text-primary-blue border border-primary-blue cursor-pointer hover:opacity-90'>
                  Chỉnh sửa
                </button>
              </DialogTrigger>
              <DialogContent className='sm:max-w-md'>
                <form onSubmit={onSubmit}>
                  <DialogHeader>
                    <DialogTitle>Cập nhật Profile</DialogTitle>
                    <DialogDescription>
                      Thay đổi thông tin cá nhân của bạn tại đây. Nhấn lưu khi hoàn tất.
                    </DialogDescription>
                  </DialogHeader>
                  <div className='grid gap-4 py-4'>
                    <div className='grid grid-cols-4 items-center gap-4'>
                      <Label htmlFor='name' className='text-right'>
                        Họ tên
                      </Label>
                      <Input id='name' className='col-span-3' {...register('name')} />
                    </div>
                    <div className='grid grid-cols-4 items-center gap-4'>
                      <Label htmlFor='name' className='text-right'>
                        Username
                      </Label>
                      <Input id='username' className='col-span-3' {...register('username')} />
                    </div>
                    <div className='grid grid-cols-4 items-center gap-4'>
                      <Label htmlFor='name' className='text-right'>
                        Tiểu sử
                      </Label>
                      <Input id='bio' {...register('bio')} className='col-span-3' />
                    </div>
                    <div className='grid grid-cols-4 items-center gap-4'>
                      <Label htmlFor='name' className='text-right'>
                        Vị trí
                      </Label>
                      <Input id='location' {...register('location')} className='col-span-3' />
                    </div>
                    <div className='grid grid-cols-4 items-center gap-4'>
                      <Label htmlFor='name' className='text-right'>
                        Website
                      </Label>
                      <Input id='website' {...register('website')} className='col-span-3' />
                    </div>
                    <div className='grid grid-cols-4 items-center gap-4'>
                      <Label htmlFor='name' className='text-right'>
                        Ngày sinh
                      </Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant={'outline'}
                            className={cn(
                              'justify-start text-left font-normal col-span-3',
                              !date && 'text-muted-foreground'
                            )}
                          >
                            <CalendarIcon className='mr-2 h-4 w-4' />
                            {date ? format(date, 'PPP') : <span>Pick a date</span>}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className='w-auto p-0'>
                          <Calendar mode='single' selected={date} onSelect={setDate} />
                        </PopoverContent>
                      </Popover>
                      {/* <Input
                      id='date_of_birth'
                      name='date_of_birth'
                      value={profile.date_of_birth}
                      onChange={handleInputChange}
                      className='col-span-3'
                    /> */}
                    </div>
                    <div className='grid grid-cols-4 items-center gap-4'>
                      <Label htmlFor='avatar' className='text-right'>
                        Ảnh đại diện
                      </Label>
                      <Input
                        id='avatar'
                        type='file'
                        className='col-span-3'
                        onChange={(e) => handleImageChange(e, 'avatar')}
                      />
                      {/* <Input
                      id='avatar'
                      name='avatar'
                      value={profile.avatar}
                      onChange={handleInputChange}
                      className='col-span-3'
                    /> */}
                    </div>
                    <div className='grid grid-cols-4 items-center gap-4'>
                      <Label htmlFor='cover_photo' className='text-right'>
                        Ảnh bìa
                      </Label>
                      <Input
                        id='cover_photo'
                        type='file'
                        className='col-span-3'
                        onChange={(e) => handleImageChange(e, 'cover')}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type='button' variant='outline' onClick={onOpenChange}>
                      Hủy
                    </Button>
                    <Button type='submit'>Lưu thay đổi</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>
      <div className='px-4'>
        <div className='flex items-center gap-2 text-white'>
          <h1 className='text-xl font-bold'>{profile.name}</h1>
          <div className='h-6 rounded-full border-[0.5px] border-dark-6'>
            <button to={''} className='h-full px-3 flex items-center'>
              <svg viewBox='0 0 22 22' aria-hidden='true' className='size-4 mr-1 text-primary-blue'>
                <g>
                  <path
                    d='M20.396 11c-.018-.646-.215-1.275-.57-1.816-.354-.54-.852-.972-1.438-1.246.223-.607.27-1.264.14-1.897-.131-.634-.437-1.218-.882-1.687-.47-.445-1.053-.75-1.687-.882-.633-.13-1.29-.083-1.897.14-.273-.587-.704-1.086-1.245-1.44S11.647 1.62 11 1.604c-.646.017-1.273.213-1.813.568s-.969.854-1.24 1.44c-.608-.223-1.267-.272-1.902-.14-.635.13-1.22.436-1.69.882-.445.47-.749 1.055-.878 1.688-.13.633-.08 1.29.144 1.896-.587.274-1.087.705-1.443 1.245-.356.54-.555 1.17-.574 1.817.02.647.218 1.276.574 1.817.356.54.856.972 1.443 1.245-.224.606-.274 1.263-.144 1.896.13.634.433 1.218.877 1.688.47.443 1.054.747 1.687.878.633.132 1.29.084 1.897-.136.274.586.705 1.084 1.246 1.439.54.354 1.17.551 1.816.569.647-.016 1.276-.213 1.817-.567s.972-.854 1.245-1.44c.604.239 1.266.296 1.903.164.636-.132 1.22-.447 1.68-.907.46-.46.776-1.044.908-1.681s.075-1.299-.165-1.903c.586-.274 1.084-.705 1.439-1.246.354-.54.551-1.17.569-1.816zM9.662 14.85l-3.429-3.428 1.293-1.302 2.072 2.072 4.4-4.794 1.347 1.246z'
                    fill='currentColor'
                  />
                </g>
              </svg>
              <span className='text-sm font-semibold'>Được xác nhận</span>
            </button>
          </div>
        </div>
        <div className='text-dark-6'>@{profile.username}</div>
        <div className='mt-2.5 text-white'>{profile.bio}</div>
        <div className='mt-2.5 flex items-center gap-2.5 flex-wrap text-dark-6'>
          {profile.website && (
            <div className='flex items-center gap-2'>
              <svg className='w-4' viewBox='0 0 24 24' aria-hidden='true'>
                <g>
                  <path
                    d='M18.36 5.64c-1.95-1.96-5.11-1.96-7.07 0L9.88 7.05 8.46 5.64l1.42-1.42c2.73-2.73 7.16-2.73 9.9 0 2.73 2.74 2.73 7.17 0 9.9l-1.42 1.42-1.41-1.42 1.41-1.41c1.96-1.96 1.96-5.12 0-7.07zm-2.12 3.53l-7.07 7.07-1.41-1.41 7.07-7.07 1.41 1.41zm-12.02.71l1.42-1.42 1.41 1.42-1.41 1.41c-1.96 1.96-1.96 5.12 0 7.07 1.95 1.96 5.11 1.96 7.07 0l1.41-1.41 1.42 1.41-1.42 1.42c-2.73 2.73-7.16 2.73-9.9 0-2.73-2.74-2.73-7.17 0-9.9z'
                    fill='currentColor'
                  />
                </g>
              </svg>

              <a href={profile.website} target='_blank' className='text-primary-blue/80 underline'>
                {profile.website}
              </a>
            </div>
          )}
          {profile.location && (
            <div className='flex items-center gap-2'>
              <svg className='w-4' viewBox='0 0 15 17' fill='none' xmlns='http://www.w3.org/2000/svg'>
                <path
                  d='M7.49999 10.3327C5.84699 10.3327 4.50195 8.98844 4.50195 7.33544C4.50195 5.68244 5.84779 4.33582 7.49999 4.33582C9.1522 4.33582 10.498 5.68165 10.498 7.33386C10.498 8.98607 9.1522 10.3303 7.49999 10.3303V10.3327ZM7.49999 5.5249C6.50249 5.5249 5.68945 6.33715 5.68945 7.33544C5.68945 8.33373 6.50249 9.1444 7.49999 9.1444C8.49749 9.1444 9.31054 8.33294 9.31054 7.33465C9.31054 6.33636 8.49749 5.52332 7.49999 5.52332V5.5249Z'
                  fill='currentColor'
                />
                <path
                  d='M14.3811 7.46296C14.3811 3.67087 11.2936 0.583374 7.49994 0.583374C3.70627 0.583374 0.618774 3.67087 0.618774 7.46296C0.618774 8.96871 1.09615 10.3985 1.99865 11.5978L2.00102 11.5962L2.00657 11.6081C3.2954 13.2469 6.97665 16.1657 7.13261 16.2885C7.24186 16.3755 7.37169 16.4175 7.50073 16.4175C7.62978 16.4175 7.75961 16.3755 7.86886 16.2893C8.02482 16.1665 11.7061 13.2492 12.9949 11.6089L13.0004 11.5978L13.002 11.5994C13.9045 10.3992 14.3811 8.97108 14.3811 7.46454V7.46296ZM7.49994 15.063C6.53094 14.2792 3.92161 12.1219 2.94311 10.879C2.19894 9.88942 1.80627 8.70825 1.80627 7.46533C1.80627 4.32558 4.36098 1.77087 7.49994 1.77087C10.6389 1.77087 13.1936 4.32479 13.1936 7.46296C13.1936 8.70587 12.8001 9.88704 12.0568 10.8774C11.0783 12.1203 8.46894 14.2768 7.49994 15.0614V15.063Z'
                  fill='currentColor'
                />
              </svg>
              <span>{profile.location}</span>
            </div>
          )}
          <div className='flex items-center gap-2'>
            <svg className='w-4' viewBox='0 0 17 17' fill='none' xmlns='http://www.w3.org/2000/svg'>
              <path
                d='M14.6021 0.583374H2.39775C1.39709 0.583374 0.583252 1.39721 0.583252 2.39787V14.6022C0.583252 15.6029 1.39709 16.4167 2.39775 16.4167H14.6021C15.6028 16.4167 16.4166 15.6029 16.4166 14.6022V2.39787C16.4166 1.39721 15.6028 0.583374 14.6021 0.583374ZM15.2291 14.6022C15.2291 14.9482 14.948 15.2292 14.6021 15.2292H2.39775C2.05179 15.2292 1.77075 14.9482 1.77075 14.6022V4.08096C1.77075 3.735 2.051 3.45554 2.39617 3.45396H14.6037C14.9488 3.45396 15.2291 3.735 15.2291 4.07937V14.6038V14.6022Z'
                fill='#8899A6'
              />
              <path
                d='M4.56685 6.94437C5.12869 6.94437 5.58414 6.48892 5.58414 5.92708C5.58414 5.36525 5.12869 4.90979 4.56685 4.90979C4.00502 4.90979 3.54956 5.36525 3.54956 5.92708C3.54956 6.48892 4.00502 6.94437 4.56685 6.94437Z'
                fill='#8899A6'
              />
              <path
                d='M4.56685 10.4324C5.12869 10.4324 5.58414 9.97695 5.58414 9.41512C5.58414 8.85328 5.12869 8.39783 4.56685 8.39783C4.00502 8.39783 3.54956 8.85328 3.54956 9.41512C3.54956 9.97695 4.00502 10.4324 4.56685 10.4324Z'
                fill='#8899A6'
              />
              <path
                d='M12.4328 6.94437C12.9947 6.94437 13.4501 6.48892 13.4501 5.92708C13.4501 5.36525 12.9947 4.90979 12.4328 4.90979C11.871 4.90979 11.4155 5.36525 11.4155 5.92708C11.4155 6.48892 11.871 6.94437 12.4328 6.94437Z'
                fill='#8899A6'
              />
              <path
                d='M12.4328 10.4324C12.9947 10.4324 13.4501 9.97695 13.4501 9.41512C13.4501 8.85328 12.9947 8.39783 12.4328 8.39783C11.871 8.39783 11.4155 8.85328 11.4155 9.41512C11.4155 9.97695 11.871 10.4324 12.4328 10.4324Z'
                fill='#8899A6'
              />
              <path
                d='M8.49996 6.94437C9.06179 6.94437 9.51725 6.48892 9.51725 5.92708C9.51725 5.36525 9.06179 4.90979 8.49996 4.90979C7.93812 4.90979 7.48267 5.36525 7.48267 5.92708C7.48267 6.48892 7.93812 6.94437 8.49996 6.94437Z'
                fill='#8899A6'
              />
              <path
                d='M8.49996 10.4324C9.06179 10.4324 9.51725 9.97695 9.51725 9.41512C9.51725 8.85328 9.06179 8.39783 8.49996 8.39783C7.93812 8.39783 7.48267 8.85328 7.48267 9.41512C7.48267 9.97695 7.93812 10.4324 8.49996 10.4324Z'
                fill='#8899A6'
              />
              <path
                d='M4.56685 13.8604C5.12869 13.8604 5.58414 13.4049 5.58414 12.8431C5.58414 12.2813 5.12869 11.8258 4.56685 11.8258C4.00502 11.8258 3.54956 12.2813 3.54956 12.8431C3.54956 13.4049 4.00502 13.8604 4.56685 13.8604Z'
                fill='#8899A6'
              />
              <path
                d='M8.49996 13.8604C9.06179 13.8604 9.51725 13.4049 9.51725 12.8431C9.51725 12.2813 9.06179 11.8258 8.49996 11.8258C7.93812 11.8258 7.48267 12.2813 7.48267 12.8431C7.48267 13.4049 7.93812 13.8604 8.49996 13.8604Z'
                fill='#8899A6'
              />
            </svg>
            <span>{formatJoinDate(profile.created_at)}</span>
          </div>
        </div>
        <div className='mt-2.5 flex items-center flex-wrap gap-4.5'>
          <span className='text-dark-6'>
            <strong className='text-white'>{profile.following || 0}</strong> Đang theo dõi
          </span>
          <span className='text-dark-6'>
            <strong className='text-white'>{profile.followed || 0}</strong> Người theo dõi
          </span>
        </div>
      </div>
      <div className='mt-4 flex items-center mb-4'>
        <button
          className={clsx('flex-1 font-bold p-4 text-center text-white border-b-2 cursor-pointer hover:bg-dark-1', {
            'border-b-primary-blue': tweetType === 'post',
            'border-b-transparent': tweetType !== 'post'
          })}
          onClick={() => handleType('post')}
        >
          Bài đăng
        </button>
        <button
          className={clsx('flex-1 font-bold p-4 text-center text-white border-b-2 cursor-pointer hover:bg-dark-1', {
            'border-b-primary-blue': tweetType === 'reply',
            'border-b-transparent': tweetType !== 'reply'
          })}
          onClick={() => handleType('reply')}
        >
          Các phản hồi
        </button>
      </div>
      <div className='flex flex-col gap-4'>
        {isPending && <Spinner />}
        {noPosts && (
          <p className='p-4 text-2xl font-semibold text-dark-6 text-center'>Chưa có bài đăng hoặc phản hồi!</p>
        )}
        {!noPosts &&
          userTweets.pages.map((pageData, pageIndex) => (
            <Fragment key={pageIndex}>
              {pageData.items.map((tweet) => (
                <Post tweet={tweet} />
              ))}
            </Fragment>
          ))}
      </div>
    </div>
  )
}
