import type { ReactNode } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface ModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: ReactNode
  children: ReactNode
  /** Area tombol di bawah (mis. Batal / Simpan) */
  footer?: ReactNode
  size?: 'sm' | 'md' | 'lg'
  /** "drawer" = panel dari kanan (dipakai form Tambah/Edit Paket di desain) */
  variant?: 'center' | 'drawer'
}

const SIZE = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl' }

export function Modal({ open, onOpenChange, title, description, children, footer, size = 'md', variant = 'center' }: ModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-navy/40 backdrop-blur-[1px] animate-fade-in" />
        <Dialog.Content
          className={cn(
            'fixed z-50 flex max-h-[90vh] flex-col bg-white shadow-float focus:outline-none',
            variant === 'center'
              ? cn('left-1/2 top-1/2 w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 rounded-card animate-pop-in', SIZE[size])
              : 'inset-y-0 right-0 max-h-none w-full max-w-md animate-fade-in sm:w-[420px]',
          )}
        >
          <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
            <div>
              <Dialog.Title className="text-lg font-semibold text-ink">{title}</Dialog.Title>
              {description ? <Dialog.Description className="mt-0.5 text-sm text-ink-muted">{description}</Dialog.Description>
                : <Dialog.Description className="sr-only">{title}</Dialog.Description>}
            </div>
            <Dialog.Close aria-label="Tutup" className="rounded-lg p-1.5 text-ink-muted hover:bg-slate-100 hover:text-ink"><X className="h-5 w-5" /></Dialog.Close>
          </div>
          <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
          {footer && <div className="flex justify-end gap-2 border-t border-line px-6 py-4">{footer}</div>}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
