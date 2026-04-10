'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { Board, Task, getBoard, createTask, updateTask, deleteTask } from '@/lib/auth'
import TaskCard from '@/components/TaskCard'

const columns: { status: Task['status']; label: string; color: string }[] = [
  { status: 'todo', label: 'К выполнению', color: 'border-gray-400' },
  { status: 'in_progress', label: 'В работе', color: 'border-amber-400' },
  { status: 'done', label: 'Готово', color: 'border-green-500' },
]

export default function BoardPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const { user } = useAuth()
  const [board, setBoard] = useState<Board | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [taskTitle, setTaskTitle] = useState('')
  const [taskDescription, setTaskDescription] = useState('')

  const isAdmin = user?.role === 'ADMIN'

  useEffect(() => {
    loadBoard()
  }, [id])

  const loadBoard = async () => {
    try {
      const data = await getBoard(Number(id))
      setBoard(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка загрузки доски')
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateTask = async () => {
    if (!taskTitle.trim()) return
    try {
      const task = await createTask({
        title: taskTitle.trim(),
        description: taskDescription.trim() || undefined,
        boardId: Number(id),
      })
      setBoard((prev) =>
        prev ? { ...prev, tasks: [...prev.tasks, task] } : prev
      )
      setTaskTitle('')
      setTaskDescription('')
      setShowForm(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка создания задачи')
    }
  }

  const handleStatusChange = async (taskId: number, status: Task['status']) => {
    try {
      await updateTask(taskId, { status })
      setBoard((prev) =>
        prev
          ? {
              ...prev,
              tasks: prev.tasks.map((t) =>
                t.id === taskId ? { ...t, status } : t
              ),
            }
          : prev
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка обновления задачи')
    }
  }

  const handleDeleteTask = async (taskId: number) => {
    try {
      await deleteTask(taskId)
      setBoard((prev) =>
        prev
          ? { ...prev, tasks: prev.tasks.filter((t) => t.id !== taskId) }
          : prev
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка удаления задачи')
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-400">Загрузка...</div>
      </div>
    )
  }

  if (!board) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-red-500">{error || 'Доска не найдена'}</div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push('/dashboard')}
            className="px-3 py-2 bg-white hover:bg-gray-50 text-gray-600 border border-gray-300 rounded-lg transition-colors text-sm"
          >
            &larr; Назад
          </button>
          <h1 className="text-2xl font-bold text-gray-800">{board.title}</h1>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors"
        >
          {showForm ? 'Отмена' : 'Новая задача'}
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-6 text-sm">
          {error}
        </div>
      )}

      {showForm && (
        <div className="bg-white rounded-xl p-5 border border-green-200 shadow-sm mb-6">
          <div className="space-y-3">
            <input
              type="text"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="Название задачи"
              className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <textarea
              value={taskDescription}
              onChange={(e) => setTaskDescription(e.target.value)}
              placeholder="Описание (необязательно)"
              rows={3}
              className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
            />
            <button
              onClick={handleCreateTask}
              disabled={!taskTitle.trim()}
              className="px-6 py-2.5 bg-green-600 hover:bg-green-700 disabled:bg-green-300 text-white font-medium rounded-lg transition-colors"
            >
              Создать задачу
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {columns.map((col) => {
          const tasks = board.tasks.filter((t) => t.status === col.status)
          return (
            <div key={col.status} className={`bg-white rounded-xl p-4 border border-gray-200 border-t-2 ${col.color} shadow-sm`}>
              <h2 className="text-sm font-semibold text-gray-600 mb-4 uppercase tracking-wider">
                {col.label}
                <span className="ml-2 text-gray-400">{tasks.length}</span>
              </h2>
              <div className="space-y-3">
                {tasks.length === 0 ? (
                  <p className="text-xs text-gray-400 text-center py-4">Нет задач</p>
                ) : (
                  tasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      isAdmin={isAdmin}
                      onStatusChange={handleStatusChange}
                      onDelete={handleDeleteTask}
                    />
                  ))
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
