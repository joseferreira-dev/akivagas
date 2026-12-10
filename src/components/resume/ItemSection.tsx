import { useState } from 'react'
import type { ReactNode } from 'react'
import { ApiError } from '../../lib/api'
import { createItem, deleteItem, moveItem, updateItem } from '../../lib/resume'
import { Card, GhostButton, IconButton, PrimaryButton } from './ui'

interface Props<T extends { id: number }> {
  title: string
  /** Caminho da API: 'experiences', 'educations'... */
  path: string
  items: T[]
  addLabel: string
  emptyText: string
  blank: () => Partial<T>
  renderForm: (
    value: Partial<T>,
    set: (patch: Partial<T>) => void,
    errors: Record<string, string>,
  ) => ReactNode
  renderSummary: (item: T) => ReactNode
  reload: () => Promise<void> | void
}

export default function ItemSection<T extends { id: number }>({
  title,
  path,
  items,
  addLabel,
  emptyText,
  blank,
  renderForm,
  renderSummary,
  reload,
}: Props<T>) {
  const [draft, setDraft] = useState<Partial<T> | null>(null)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  function startCreate() {
    setErrors({})
    setMessage('')
    setEditingId(null)
    setDraft(blank())
  }

  function startEdit(item: T) {
    setErrors({})
    setMessage('')
    setEditingId(item.id)
    setDraft({ ...item })
  }

  function cancel() {
    setDraft(null)
    setEditingId(null)
    setErrors({})
    setMessage('')
  }

  function set(patch: Partial<T>) {
    setDraft((current) => ({ ...(current ?? {}), ...patch }))
  }

  async function save() {
    if (!draft) return
    setBusy(true)
    setErrors({})
    setMessage('')
    try {
      if (editingId) await updateItem(path, editingId, draft)
      else await createItem(path, draft)
      cancel()
      await reload()
    } catch (error) {
      const err = error as ApiError
      setErrors(err.fieldErrors ?? {})
      setMessage(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function remove(item: T) {
    if (!window.confirm('Remover este item do currículo?')) return
    setBusy(true)
    try {
      await deleteItem(path, item.id)
      await reload()
    } catch (error) {
      setMessage((error as Error).message)
    } finally {
      setBusy(false)
    }
  }

  async function move(item: T, direction: 'up' | 'down') {
    setBusy(true)
    try {
      await moveItem(path, item.id, direction)
      await reload()
    } catch (error) {
      setMessage((error as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card
      action={
        draft ? null : (
          <button
            className="rounded-lg border border-[#005ddc] px-3 py-1.5 text-xs font-medium text-[#005ddc] transition hover:bg-[#eff5ff]"
            onClick={startCreate}
            type="button"
          >
            + {addLabel}
          </button>
        )
      }
      count={items.length}
      title={title}
    >
      {draft ? (
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault()
            void save()
          }}
        >
          <div className="grid gap-4 md:grid-cols-2">{renderForm(draft, set, errors)}</div>

          {message && (
            <p className="rounded-lg bg-[#ffeeee] px-3 py-2 text-xs text-[#a90000]">{message}</p>
          )}

          <div className="flex gap-3">
            <PrimaryButton disabled={busy} type="submit">
              {busy ? 'Salvando...' : 'Salvar'}
            </PrimaryButton>
            <GhostButton onClick={cancel}>Cancelar</GhostButton>
          </div>
        </form>
      ) : items.length ? (
        <div className="divide-y divide-[#f0f0f0]">
          {items.map((item, index) => (
            <div className="flex items-start justify-between gap-3 py-3 first:pt-0" key={item.id}>
              <div className="min-w-0 flex-1">{renderSummary(item)}</div>
              <div className="flex shrink-0 gap-1.5">
                <IconButton
                  disabled={busy || index === 0}
                  label="Mover para cima"
                  onClick={() => void move(item, 'up')}
                >
                  ↑
                </IconButton>
                <IconButton
                  disabled={busy || index === items.length - 1}
                  label="Mover para baixo"
                  onClick={() => void move(item, 'down')}
                >
                  ↓
                </IconButton>
                <IconButton label="Editar" onClick={() => startEdit(item)}>
                  ✎
                </IconButton>
                <IconButton label="Remover" onClick={() => void remove(item)}>
                  🗑
                </IconButton>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="rounded-lg border border-dashed border-[#cbcbcb] p-4 text-center text-xs text-[#757575]">
          {emptyText}
        </p>
      )}

      {message && !draft && (
        <p className="mt-3 rounded-lg bg-[#ffeeee] px-3 py-2 text-xs text-[#a90000]">{message}</p>
      )}
    </Card>
  )
}
