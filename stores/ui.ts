'use client'

import { create } from 'zustand'

type Toast = { id: number; message: string; tone: 'ok' | 'error' }

type UiState = {
  toasts: Toast[]
  toast: (message: string, tone?: Toast['tone']) => void
  dismiss: (id: number) => void
}

let nextId = 1

/** Trạng thái giao diện phía trình duyệt (thông báo). Giỏ hàng thật nằm ở database. */
export const useUi = create<UiState>((set, get) => ({
  toasts: [],
  toast: (message, tone = 'ok') => {
    const id = nextId++
    set({ toasts: [...get().toasts, { id, message, tone }] })
    setTimeout(() => get().dismiss(id), 4000)
  },
  dismiss: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
}))
