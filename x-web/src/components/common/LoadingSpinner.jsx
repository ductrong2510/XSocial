export default function LoadingSpinner({ size = '8' }) {
  return (
    <div
      className={`size-${size} border-4 border-dashed rounded-full border-gray-300 border-t-transparent animate-spin`}
    ></div>
  )
}
