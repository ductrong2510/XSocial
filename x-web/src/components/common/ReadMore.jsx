import { useEffect } from 'react'
import { useState, useRef } from 'react'

export default function ReadMore({ children, maxLines = 3, lineHeight = 24 }) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [isTruncated, setIsTruncated] = useState(false)
  const contentRef = useRef(null)

  const handleExpand = () => {
    setIsExpanded(!isExpanded)
  }

  useEffect(() => {
    const checkTruncation = () => {
      const maxHeight = maxLines * lineHeight
      const contentHeight = contentRef.current?.scrollHeight
      setIsTruncated(contentHeight > maxHeight)
    }
    checkTruncation()
    window.addEventListener('resize', checkTruncation)
    return () => window.removeEventListener('resize', checkTruncation)
  }, [lineHeight, maxLines, children])

  const contentStyle = {
    lineHeight: `${lineHeight}px`,
    ...(isExpanded
      ? {}
      : {
          display: '-webkit-box',
          WebkitLineClamp: maxLines,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          textOverflow: 'ellipsis'
        })
  }

  return (
    <div className='mt-1 mb-2.5'>
      <p ref={contentRef} className='text-white' style={contentStyle}>
        {children}
      </p>
      {isTruncated && (
        <button className='underline mt-1 text-dark-6 font-semibold cursor-pointer' onClick={handleExpand}>
          {isExpanded ? 'Thu gọn' : 'Xem thêm'}
        </button>
      )}
    </div>
  )
}
