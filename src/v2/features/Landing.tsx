import { Link } from 'react-router-dom'

export default function Landing() {
  return (
    <div className="min-h-[60vh] text-white p-8 flex flex-col items-start justify-center gap-4">
      <img src="/logo.png" alt="H2O Warehouse" className="h-12 w-auto" />
      <h1 className="text-3xl font-bold">Welcome to the H2O Warehouse Staff Portal</h1>
      <p className="text-gray-400">Sign in to access your profile, documents, training, and time entries.</p>
      <div className="flex gap-3">
        <Link className="bg-sky-600 hover:bg-sky-700 rounded px-4 py-2" to="/login">Sign in</Link>
        <Link className="text-sky-400 px-4 py-2" to="/references">Browse References</Link>
      </div>
    </div>
  )
}
