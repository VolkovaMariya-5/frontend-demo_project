'use client'

import Link from 'next/link'
import { Board } from '@/lib/auth'

interface BoardCardProps {
  board: Board
  isAdmin: boolean
  onDelete: (id: number) => void
}

export default function BoardCard({ board, isAdmin, onDelete }: BoardCardProps) {
  return (
    <div className="bg-white rounded-xl p-5 border border-green-200 hover:border-green-400 transition-all hover:shadow-md group">
      <Link href={`/boards/${board.id}`} className="block">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">{board.title}</h3>
        <div className="flex items-center gap-3 text-sm text-gray-500">
          <span>{board.tasks?.length || 0} задач</span>
          <span>{new Date(board.createdAt).toLocaleDateString('ru-RU')}</span>
        </div>
      </Link>

      {isAdmin && (
        <button
          onClick={(e) => {
            e.preventDefault()
            onDelete(board.id)
          }}
          className="mt-3 px-3 py-1.5 text-xs bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
        >
          Удалить
        </button>
      )}
    </div>
  )
}
