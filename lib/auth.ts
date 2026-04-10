import { apiRequest, setToken } from './api'

export interface User {
  id: number
  name: string
  email: string
  role: 'USER' | 'ADMIN'
}

export interface Board {
  id: number
  title: string
  createdAt: string
  tasks: Task[]
}

export interface Task {
  id: number
  title: string
  description?: string
  status: 'todo' | 'in_progress' | 'done'
  boardId: number
  userId: number
  createdAt: string
}

function setFrontendCookie(token: string | null) {
  if (typeof document === 'undefined') return
  if (token) {
    const expires = new Date(Date.now() + 3 * 60 * 60 * 1000).toUTCString()
    document.cookie = `accessToken=${token}; path=/; expires=${expires}; SameSite=Lax`
  } else {
    document.cookie = 'accessToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT'
  }
}

export async function login(email: string, password: string) {
  const data = await apiRequest<{ accessToken: string }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
  setToken(data.accessToken)
  setFrontendCookie(data.accessToken)
  return data
}

export async function register(name: string, email: string, password: string) {
  const data = await apiRequest<{ accessToken: string }>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  })
  setToken(data.accessToken)
  setFrontendCookie(data.accessToken)
  return data
}

export async function logout() {
  const result = await apiRequest<{ message: string }>('/auth/logout', {
    method: 'POST',
  })
  setToken(null)
  setFrontendCookie(null)
  return result
}

export async function getMe() {
  return apiRequest<User>('/auth/me')
}

export async function getBoards() {
  return apiRequest<Board[]>('/boards')
}

export async function createBoard(title: string) {
  return apiRequest<Board>('/boards', {
    method: 'POST',
    body: JSON.stringify({ title }),
  })
}

export async function deleteBoard(id: number) {
  return apiRequest<void>(`/boards/${id}`, {
    method: 'DELETE',
  })
}

export async function getBoard(id: number) {
  return apiRequest<Board>(`/boards/${id}`)
}

export async function getTasks() {
  return apiRequest<Task[]>('/tasks')
}

export async function createTask(data: { title: string; description?: string; boardId: number }) {
  return apiRequest<Task>('/tasks', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export async function updateTask(id: number, data: Partial<Pick<Task, 'title' | 'description' | 'status'>>) {
  return apiRequest<Task>(`/tasks/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  })
}

export async function deleteTask(id: number) {
  return apiRequest<void>(`/tasks/${id}`, {
    method: 'DELETE',
  })
}
