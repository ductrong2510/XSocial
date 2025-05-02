import SmartImage from './SmartImage'

export default function Post() {
  return (
    <div className='flex gap-3 px-4 py-2'>
      <div className='size-10 rounded-full overflow-hidden'>
        <img src='/avatar-placeholder.png' alt='' className='w-full h-full object-cover' />
      </div>
      <div className='flex-1'>
        <div className='flex items-center gap-1'>
          <div className='text-white font-bold'>Devon Lane</div>
          <span className='text-dark-6'>@{'marcelosalomao'}</span>
          <div className='size-1 bg-dark-6 rounded-full'></div>
          <span className='text-dark-6'>23s</span>
        </div>
        <p className='mt-1 text-white mb-2.5'>Is this big enough for you?</p>
        <SmartImage
          src='https://images.unsplash.com/photo-1745669754254-c30c98e5f8b1?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D'
          alt=''
        />
        <div className='mt-2.5 flex items-center justify-between'>
          <button className='flex items-center gap-2 text-dark-6 cursor-pointer'>
            <svg className='size-4' viewBox='0 0 16 16' fill='none' xmlns='http://www.w3.org/2000/svg'>
              <path
                d='M9.53452 0.681511L6.42352 0.674011H6.42202C3.14152 0.674011 0.572021 3.24426 0.572021 6.52551C0.572021 9.59901 2.96152 11.93 6.17077 12.053V14.924C6.17077 15.005 6.20377 15.1385 6.26077 15.2263C6.36727 15.395 6.54877 15.4865 6.73477 15.4865C6.83827 15.4865 6.94252 15.458 7.03627 15.398C7.23427 15.272 11.891 12.293 13.1023 11.2685C14.5288 10.061 15.3823 8.29101 15.3845 6.53451V6.52176C15.38 3.24651 12.812 0.681511 9.53452 0.680761V0.681511ZM12.3748 10.4105C11.5243 11.1305 8.72827 12.9643 7.29577 13.8928V11.5025C7.29577 11.192 7.04452 10.94 6.73327 10.94H6.43627C3.69127 10.94 1.69777 9.08301 1.69777 6.52551C1.69777 3.87501 3.77377 1.79901 6.42277 1.79901L9.53302 1.80651H9.53452C12.1835 1.80651 14.2595 3.88101 14.261 6.52851C14.2588 7.96101 13.5545 9.41151 12.3755 10.4105H12.3748Z'
                fill='currentColor'
              />
            </svg>
            <span className='text-sm'>123</span>
          </button>
          <button className='flex items-center gap-2 text-dark-6 cursor-pointer'>
            <svg className='w-4.5' viewBox='0 0 18 14' fill='none' xmlns='http://www.w3.org/2000/svg'>
              <path
                d='M17.8274 9.7525C17.6084 9.53275 17.2522 9.53275 17.0324 9.7525L15.3674 11.4175V3.7375C15.3674 2.1865 14.1052 0.924997 12.5549 0.924997H8.16742C7.85692 0.924997 7.60492 1.177 7.60492 1.4875C7.60492 1.798 7.85692 2.05 8.16742 2.05H12.5549C13.4849 2.05 14.2424 2.8075 14.2424 3.7375V11.4175L12.5774 9.7525C12.3577 9.53275 12.0014 9.53275 11.7824 9.7525C11.5634 9.97225 11.5619 10.3285 11.7824 10.5475L14.4074 13.1725C14.5162 13.2827 14.6602 13.3375 14.8049 13.3375C14.9497 13.3375 15.0922 13.2835 15.2024 13.1725L17.8274 10.5475C18.0479 10.3285 18.0479 9.97225 17.8274 9.7525ZM9.83242 12.2125H5.44492C4.51492 12.2125 3.75742 11.455 3.75742 10.525V2.845L5.42242 4.51C5.53342 4.62025 5.67742 4.675 5.82142 4.675C5.96542 4.675 6.10942 4.62025 6.21892 4.51C6.43867 4.29025 6.43867 3.934 6.21892 3.715L3.59392 1.09C3.37417 0.869497 3.01792 0.869497 2.79892 1.09L0.17392 3.715C-0.0465801 3.934 -0.0465801 4.29025 0.17392 4.51C0.39442 4.72975 0.74917 4.72975 0.96892 4.51L2.63392 2.845V10.525C2.63392 12.076 3.89617 13.3375 5.44642 13.3375H9.83392C10.1444 13.3375 10.3964 13.0855 10.3964 12.775C10.3964 12.4645 10.1437 12.2125 9.83392 12.2125H9.83242Z'
                fill='#8899A6'
              />
            </svg>

            <span className='text-sm'>123</span>
          </button>
          <button className='flex items-center gap-2 text-dark-6 cursor-pointer'>
            <svg className='w-4.5' viewBox='0 0 22 20' fill='none' xmlns='http://www.w3.org/2000/svg'>
              <path
                d='M11 19.638H10.986C8.40295 19.59 0.949951 12.856 0.949951 6.478C0.949951 3.414 3.47495 0.723999 6.35295 0.723999C8.64295 0.723999 10.183 2.304 10.999 3.454C11.813 2.306 13.353 0.723999 15.644 0.723999C18.524 0.723999 21.048 3.414 21.048 6.479C21.048 12.855 13.594 19.589 11.011 19.636H11V19.638ZM6.35395 2.225C4.27395 2.225 2.45095 4.213 2.45095 6.48C2.45095 12.22 9.48495 18.076 11.001 18.138C12.519 18.076 19.551 12.221 19.551 6.48C19.551 4.213 17.728 2.225 15.648 2.225C13.12 2.225 11.708 5.161 11.696 5.19C11.466 5.752 10.54 5.752 10.309 5.19C10.295 5.16 8.88395 2.225 6.35495 2.225H6.35395Z'
                fill='currentColor'
              />
            </svg>

            <span className='text-sm'>123</span>
          </button>
          <button className='flex items-center gap-2 text-dark-6 cursor-pointer'>
            <svg className='w-4.5' viewBox='0 0 24 24' aria-hidden='true'>
              <g>
                <path
                  d='M8.75 21V3h2v18h-2zM18 21V8.5h2V21h-2zM4 21l.004-10h2L6 21H4zm9.248 0v-7h2v7h-2z'
                  fill='currentColor'
                />
              </g>
            </svg>

            <span className='text-sm'>1k</span>
          </button>
          <button className='flex items-center gap-2 text-dark-6 cursor-pointer'>
            <svg className='w-4.5' viewBox='0 0 24 24' aria-hidden='true'>
              <g>
                <path
                  d='M4 4.5C4 3.12 5.119 2 6.5 2h11C18.881 2 20 3.12 20 4.5v18.44l-8-5.71-8 5.71V4.5zM6.5 4c-.276 0-.5.22-.5.5v14.56l6-4.29 6 4.29V4.5c0-.28-.224-.5-.5-.5h-11z'
                  fill='currentColor'
                />
              </g>
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}
