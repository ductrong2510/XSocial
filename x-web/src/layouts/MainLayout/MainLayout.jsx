import RightPannel from '~/components/common/RightPannel'
import Sidebar from '~/components/common/Sidebar'

export default function MainLayout({ children }) {
  return (
    <div className='container'>
      <div className='w-full flex items-start'>
        <Sidebar />
        <div className='w-[600px]'>{children}</div>
        <RightPannel />
      </div>
    </div>
  )
}
