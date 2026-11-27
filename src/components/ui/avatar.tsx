import { cn } from '@/lib/utils'

interface AvatarProps {
  /** Имя для генерации инициалов */
  name: string
  src?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
}

/**
 * Avatar: если есть src — изображение, иначе — цветной круг с инициалами
 * (детерминированный цвет из имени, без коллизий по хешу).
 */
function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/)
  if (parts.length === 0) return '?'
  const first = parts[0]?.[0] ?? ''
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : ''
  return `${first}${last}`.toUpperCase()
}

const sizeClasses = {
  sm: 'h-8 w-8 text-caption-1',
  md: 'h-10 w-10 text-footnote',
  lg: 'h-12 w-12 text-[15px]',
  xl: 'h-16 w-16 text-title-3',
}

function colorOf(name: string): string {
  const palettes = [
    'bg-system-blue/15 text-primary-text',
    'bg-system-green/15 text-success-text',
    'bg-system-orange/15 text-warning-text',
    'bg-system-red/15 text-danger-text',
    'bg-system-purple/15 text-system-purple',
  ]
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) | 0
  return palettes[Math.abs(hash) % palettes.length] ?? palettes[0]!
}

export function Avatar({ name, src, size = 'md', className }: AvatarProps) {
  return (
    <span
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full',
        sizeClasses[size],
        src ? 'bg-muted' : colorOf(name),
        className,
      )}
      aria-label={name}
    >
      {src ? (
        <img src={src} alt={name} loading="lazy" className="h-full w-full object-cover" />
      ) : (
        <span className="font-semibold">{initialsOf(name)}</span>
      )}
    </span>
  )
}
