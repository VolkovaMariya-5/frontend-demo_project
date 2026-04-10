'use client'

import { useState } from 'react'
import { Task } from '@/lib/auth'

interface TaskCardProps {
  task: Task
  isAdmin: boolean
  onStatusChange: (id: number, status: Task['status']) => void
  onDelete: (id: number) => void
}

const statuses: Task['status'][] = ['todo', 'in_progress', 'done']

const statusLabels: Record<Task['status'], string> = {
  todo: 'К выполнению',
  in_progress: 'В работе',
  done: 'Готово',
}

const statusColors: Record<Task['status'], string> = {
  todo: 'bg-gray-100 text-gray-600 border-gray-200',
  in_progress: 'bg-amber-50 text-amber-700 border-amber-200',
  done: 'bg-green-100 text-green-700 border-green-200',
}

const statusPickerColors: Record<Task['status'], string> = {
  todo: 'hover:bg-gray-100 text-gray-600',
  in_progress: 'hover:bg-amber-50 text-amber-700',
  done: 'hover:bg-green-50 text-green-700',
}

export default function TaskCard({ task, isAdmin, onStatusChange, onDelete }: TaskCardProps) {
  const [showPicker, setShowPicker] = useState(false)

  const handleStatusSelect = (status: Task['status']) => {
    if (status !== task.status) {
      onStatusChange(task.id, status)
    }
    setShowPicker(false)
  }

  return (
    <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <h4 className="text-sm font-medium text-gray-800">{task.title}</h4>

        <div className="relative">
          <button
            onClick={() => isAdmin && setShowPicker(!showPicker)}
            className={`px-2 py-0.5 text-xs rounded-full whitespace-nowrap font-medium border ${statusColors[task.status]} ${isAdmin ? 'cursor-pointer hover:opacity-80' : 'cursor-default'}`}
          >
            {statusLabels[task.status]}
          </button>

          {showPicker && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setShowPicker(false)} />
              <div className="absolute right-0 top-7 z-20 bg-white border border-gray-200 rounded-lg shadow-lg py-1 min-w-[140px]">
                {statuses.map((s) => (
                  <button
                    key={s}
                    onClick={() => handleStatusSelect(s)}
                    className={`w-full text-left px-3 py-1.5 text-xs ${statusPickerColors[s]} ${s === task.status ? 'font-bold bg-gray-50' : ''} transition-colors`}
                  >
                    {statusLabels[s]}
                    {s === task.status && ' ✓'}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {task.description && (
        <p className="mt-2 text-xs text-gray-500">{task.description}</p>
      )}

      {isAdmin && (
        <div className="mt-3">
          <button
            onClick={() => onDelete(task.id)}
            className="px-2.5 py-1 text-xs bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded transition-colors"
          >
            Удалить
          </button>
        </div>
      )}
    </div>
  )
}
