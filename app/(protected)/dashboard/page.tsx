'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { Board, getBoards, createBoard, deleteBoard } from '@/lib/auth'
import BoardCard from '@/components/BoardCard'

export default function DashboardPage() {
  const { user, isLoading: authLoading } = useAuth()
  const [boards, setBoards] = useState<Board[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [error, setError] = useState('')

  const isAdmin = user?.role === 'ADMIN'

  useEffect(() => {
    if (!authLoading) {
      loadBoards()
    }
  }, [authLoading])

  const loadBoards = async () => {
    try {
      const data = await getBoards()
      setBoards(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка загрузки досок')
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreate = async () => {
    if (!newTitle.trim()) return
    try {
      const board = await createBoard(newTitle.trim())
      setBoards((prev) => [...prev, board])
      setNewTitle('')
      setShowForm(false)
      setError('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка создания доски')
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteBoard(id)
      setBoards((prev) => prev.filter((b) => b.id !== id))
      setError('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка удаления доски')
    }
  }

  if (authLoading || isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-400">Загрузка...</div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-800">Доски</h1>
        {isAdmin && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors"
          >
            {showForm ? 'Отмена' : 'Создать доску'}
          </button>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-6 text-sm">
          {error}
        </div>
      )}

      {showForm && (
        <div className="bg-white rounded-xl p-5 border border-green-200 shadow-sm mb-6">
          <div className="flex gap-3">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
              placeholder="Название доски"
              className="flex-1 px-4 py-2.5 bg-white border border-gray-300 rounded-lg text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <button
              onClick={handleCreate}
              disabled={!newTitle.trim()}
              className="px-6 py-2.5 bg-green-600 hover:bg-green-700 disabled:bg-green-300 text-white font-medium rounded-lg transition-colors"
            >
              Создать
            </button>
          </div>
        </div>
      )}

      {boards.length === 0 ? (
        <div className="text-center text-gray-400 py-16">
          <p className="text-lg">Досок пока нет</p>
          {isAdmin && <p className="text-sm mt-2">Создайте первую доску</p>}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {boards.map((board) => (
            <BoardCard
              key={board.id}
              board={board}
              isAdmin={isAdmin}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  )
}
