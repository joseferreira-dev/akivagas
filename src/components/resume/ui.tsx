import type { ReactNode } from 'react'

export const inputClass =
  'h-11 w-full rounded-lg border border-[#cbcbcb] px-3 text-sm outline-none transition focus:border-[#005ddc] focus:ring-2 focus:ring-[#cfe3ff]'

export const textareaClass =
  'min-h-24 w-full rounded-lg border border-[#cbcbcb] p-3 text-sm outline-none transition focus:border-[#005ddc] focus:ring-2 focus:ring-[#cfe3ff]'

export function Field({
  label,
  children,
  hint,
  error,
  className = '',
}: {
  label: string
  children: ReactNode
  hint?: string
  error?: string
  className?: string
}) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-xs font-medium text-[#515151]">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-[#a5a5a5]">{hint}</span>}
      {error && <span className="mt-1 block text-xs text-[#dc0000]">{error}</span>}
    </label>
  )
}

export function Card({
  title,
  count,
  action,
  children,
}: {
  title: string
  count?: number
  action?: ReactNode
  children: ReactNode
}) {
  return (
    <section className="rounded-xl border border-[#ededed] bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ededed] pb-4">
        <h2 className="text-sm font-semibold text-[#222]">
          {title}
          {typeof count === 'number' && (
            <span className="ml-2 text-xs font-normal text-[#a5a5a5]">({count})</span>
          )}
        </h2>
        {action}
      </div>
      <div className="pt-4">{children}</div>
    </section>
  )
}

export function PrimaryButton({
  children,
  onClick,
  type = 'button',
  disabled,
}: {
  children: ReactNode
  onClick?: () => void
  type?: 'button' | 'submit'
  disabled?: boolean
}) {
  return (
    <button
      className="rounded-lg bg-[#005ddc] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#004eb7] disabled:opacity-60"
      disabled={disabled}
      onClick={onClick}
      type={type}
    >
      {children}
    </button>
  )
}

export function GhostButton({
  children,
  onClick,
  type = 'button',
  danger,
  disabled,
}: {
  children: ReactNode
  onClick?: () => void
  type?: 'button' | 'submit'
  danger?: boolean
  disabled?: boolean
}) {
  return (
    <button
      className={`rounded-lg border px-4 py-2.5 text-sm font-medium transition disabled:opacity-60 ${
        danger
          ? 'border-[#f3c1c1] text-[#dc0000] hover:bg-[#ffeeee]'
          : 'border-[#cbcbcb] text-[#515151] hover:bg-[#f9f9f9]'
      }`}
      disabled={disabled}
      onClick={onClick}
      type={type}
    >
      {children}
    </button>
  )
}

export function IconButton({
  children,
  onClick,
  label,
  disabled,
}: {
  children: ReactNode
  onClick: () => void
  label: string
  disabled?: boolean
}) {
  return (
    <button
      aria-label={label}
      className="grid size-8 place-items-center rounded-md border border-[#ededed] text-sm text-[#757575] transition hover:border-[#005ddc] hover:text-[#005ddc] disabled:opacity-40"
      disabled={disabled}
      onClick={onClick}
      title={label}
      type="button"
    >
      {children}
    </button>
  )
}
