import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-6">
      <h1 className="text-3xl font-bold mb-2">Page not found</h1>
      <p className="text-gray-400 mb-4">The page you are looking for does not exist.</p>
      <Link className="text-sky-400" to="/">Go home</Link>
    </div>
  )
}
