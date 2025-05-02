import { useState } from 'react'

export default function SmartImage({ src, alt }) {
  const [isLandscape, setIsLandscape] = useState(null)

  const handleImageLoad = (e) => {
    const { naturalWidth, naturalHeight } = e.target
    setIsLandscape(naturalWidth > naturalHeight)
  }

  return (
    <div className='w-full rounded-2xl overflow-hidden'>
      {isLandscape ? (
        <img src={src} alt={alt} onLoad={handleImageLoad} className='w-full h-auto object-contain' />
      ) : (
        <div className='relative w-full pt-[100%]'>
          <img
            src={src}
            alt={alt}
            onLoad={handleImageLoad}
            className='absolute top-0 left-0 w-full h-full object-contain'
          />
        </div>
      )}
    </div>
  )
}
