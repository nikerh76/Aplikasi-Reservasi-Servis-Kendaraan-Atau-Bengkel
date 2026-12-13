import type { ReactNode } from 'react'
import * as AlertDialog from '@radix-ui/react-alert-dialog'
import { AlertTriangle } from 'lucide-react'
import { Button } from './Button'
import { cn } from '@/lib/utils'

export interface ConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  /** "danger" untuk aksi hapus/batalkan */
  tone?: 'default' | 'danger'
  loading?: boolean
  /** Boleh async; dialog tetap terbuka selama loading=true */
  onConfirm: () => void | Promise<void>
}

export function ConfirmDialog({ open, onOpenChange, title, description, confirmLabel = 'Ya, lanjutkan', cancelLabel = 'Batal', tone = 'default', loading, onConfirm }: ConfirmDialogProps) {
  return (
    <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-50 bg-navy/40 animate-fade-in" />
        <AlertDialog.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-card bg-white p-6 shadow-float animate-pop-in focus:outline-none">
          <div className="flex gap-4">
            <span className={cn('flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full', tone === 'danger' ? 'bg-danger-soft text-danger' : 'bg-accent-100 text-accent-600')}>
              <AlertTriangle className="h-5 w-5" />
            </span>
            <div>
              <AlertDialog.Title className="text-base font-semibold text-ink">{title}</AlertDialog.Title>
              {description && <AlertDialog.Description className="mt-1 text-sm text-ink-muted">{description}</AlertDialog.Description>}
            </div>
          </div>
          <div className="mt-6 flex justify-end gap-2">
            <AlertDialog.Cancel asChild><Button variant="secondary" disabled={loading}>{cancelLabel}</Button></AlertDialog.Cancel>
            <Button variant={tone === 'danger' ? 'danger' : 'primary'} loading={loading}
              onClick={async (e) => { e.preventDefault(); await onConfirm() }}>
              {confirmLabel}
            </Button>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
