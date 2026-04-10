'use client'

import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'

export default function Navbar() {
  const { user, isLoading, logout } = useAuth()

  return (
    <nav className="bg-white border-b border-green-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/dashboard" className="text-xl font-bold text-green-700">
            TaskNest
          </Link>

          <div className="flex items-center gap-4">
            {isLoading ? (
              <span className="text-gray-400 text-sm">Загрузка...</span>
            ) : user ? (
              <span className="text-gray-600 text-sm">
                {user.name}
                <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-green-100 text-green-700 font-medium">
                  {user.role}
                </span>
              </span>
            ) : null}

            <button
              onClick={logout}
              className="px-4 py-2 text-sm bg-green-50 hover:bg-green-100 text-green-700 border border-green-200 rounded-lg transition-colors"
            >
              Выйти
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}
