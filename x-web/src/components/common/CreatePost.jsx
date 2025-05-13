import { useState } from 'react'
import { useRef } from 'react'
import { toast } from 'react-toastify'
import { Textarea } from '../ui/textarea'
import SmartImage from './SmartImage'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import tweetApi from '@/apis/tweet.api'
import { useMemo } from 'react'
import mediaApi from '@/apis/media.api'
import { getHashtagsFromContent, isAxiosUnprocessableEntity } from '@/utils/utils'
import { useContext } from 'react'
import { AppContext } from '@/contexts/app.context'

export default function CreatePost({ parent_id = null, type = 0 }) {
  const { profile } = useContext(AppContext)
  const queryClient = useQueryClient()
  const inputImageRef = useRef(null)
  const [imageFile, setImageFile] = useState(null)
  const [text, setText] = useState('')
  const previewImage = useMemo(() => (imageFile ? URL.createObjectURL(imageFile) : ''), [imageFile])

  const createTweetMutation = useMutation({
    mutationFn: (body) => tweetApi.createTweet(body),
    onSuccess() {
      setImageFile(null)
      setText('')
      toast.success('Đăng bài viết thành công!')

      if (type === 0 || type === 1) {
        queryClient.invalidateQueries(['userPosts', { user_id: profile?._id, type: 'post' }])
      } else if (type === 2) {
        queryClient.invalidateQueries(['userPosts', { user_id: profile?._id, type: 'reply' }])
      }
    }
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (text.trim() === '') {
        toast.error('Nội dung không được bỏ trống')
        throw new Error('Nội dung không được bỏ trống')
      }
      console.log(text)
      let image = null
      if (imageFile) {
        const form = new FormData()
        form.append('image', imageFile)
        const res = await mediaApi.uploadImage(form)
        image = res?.data.result[0]
        console.log(image)
      }
      const medias = []
      if (image) medias.push(image)
      const hashtags = getHashtagsFromContent(text)
      createTweetMutation.mutate({
        type,
        audience: 0,
        content: text.trim(),
        parent_id,
        hashtags,
        mentions: [],
        medias
      })
    } catch (error) {
      if (isAxiosUnprocessableEntity(error)) {
        const formError = error.response?.data.errors
        if (formError) {
          Object.keys(formError).forEach((key) => {
            toast.error(formError[key].msg)
          })
        }
      }
    }
  }
  const handleTypeText = (e) => {
    setText(e.target.value)
  }
  const handleUpload = () => {
    inputImageRef.current?.click()
  }
  const onInputFile = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 307200 || !file.type.includes('image')) {
        // 300KB
        toast.error('Dụng lượng file tối đa 300 KB. Định dạng:.JPEG, .PNG', {
          position: 'top-center'
        })
      } else setImageFile(file)
    }
  }
  return (
    <div className='flex gap-3 px-4 py-2 border border-dark-3'>
      <div className='size-10 rounded-full overflow-hidden flex-shrink-0'>
        <img src={profile?.avatar || '/avatar-placeholder.png'} alt='' className='w-full h-full object-cover' />
      </div>
      <form className='flex-1' onSubmit={handleSubmit}>
        <Textarea
          className='text-white border-0'
          placeholder='Chuyện gì đang diễn ra...'
          value={text}
          onChange={handleTypeText}
        />
        {/* Image preview */}
        {previewImage && (
          <div className='p-1 w-1/3 relative'>
            <button
              type='button'
              className='absolute z-5 size-7 top-2 right-2 text-white bg-gray-500 p-1 rounded-full flex items-center justify-center cursor-pointer'
              onClick={() => setImageFile(null)}
            >
              <svg
                xmlns='http://www.w3.org/2000/svg'
                viewBox='0 0 24 24'
                fill='none'
                stroke='currentColor'
                strokeWidth={2}
                strokeLinecap='round'
                strokeLinejoin='round'
                className='size-6'
              >
                <path d='M18 6 6 18' />
                <path d='m6 6 12 12' />
              </svg>
            </button>
            <SmartImage src={previewImage} alt='' />
          </div>
        )}
        {/* Buttons */}
        <div className='flex items-center pt-4 pb-2 border-t border-t-dark-4'>
          {type === 0 && (
            <>
              <input type='file' ref={inputImageRef} onChange={onInputFile} hidden />
              <button type='button' className='text-primary-blue cursor-pointer' onClick={handleUpload}>
                <svg className='w-6' viewBox='0 0 24 24' aria-hidden='true'>
                  <g>
                    <path
                      d='M3 5.5C3 4.119 4.119 3 5.5 3h13C19.881 3 21 4.119 21 5.5v13c0 1.381-1.119 2.5-2.5 2.5h-13C4.119 21 3 19.881 3 18.5v-13zM5.5 5c-.276 0-.5.224-.5.5v9.086l3-3 3 3 5-5 3 3V5.5c0-.276-.224-.5-.5-.5h-13zM19 15.414l-3-3-5 5-3-3-3 3V18.5c0 .276.224.5.5.5h13c.276 0 .5-.224.5-.5v-3.086zM9.75 7C8.784 7 8 7.784 8 8.75s.784 1.75 1.75 1.75 1.75-.784 1.75-1.75S10.716 7 9.75 7z'
                      fill='currentColor'
                    />
                  </g>
                </svg>
              </button>
            </>
          )}
          <button
            className='ml-auto min-h-9 min-w-9 bg-white/80 hover:bg-white rounded-full px-4 flex items-center justify-center font-bold cursor-pointer'
            type='submit'
          >
            Đăng
          </button>
        </div>
      </form>
    </div>
  )
}
