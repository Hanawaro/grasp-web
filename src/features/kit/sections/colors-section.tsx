import { ShowcaseBlock, DemoRow } from './showcase'

/*
 * Секция «Colors / Tokens» — визуализация палитры и семантических цветов
 * системы. Отображает токены как в светлой, так и в тёмной теме.
 */

const systemColors: Array<{ name: string; varName: string; className: string; text?: string }> = [
  { name: 'Blue', varName: '--g-system-blue', className: 'bg-system-blue', text: 'text-white' },
  { name: 'Green', varName: '--g-system-green', className: 'bg-system-green', text: 'text-white' },
  { name: 'Indigo', varName: '--g-system-indigo', className: 'bg-system-indigo', text: 'text-white' },
  { name: 'Orange', varName: '--g-system-orange', className: 'bg-system-orange' },
  { name: 'Pink', varName: '--g-system-pink', className: 'bg-system-pink', text: 'text-white' },
  { name: 'Purple', varName: '--g-system-purple', className: 'bg-system-purple', text: 'text-white' },
  { name: 'Red', varName: '--g-system-red', className: 'bg-system-red', text: 'text-white' },
  { name: 'Teal', varName: '--g-system-teal', className: 'bg-system-teal', text: 'text-white' },
  { name: 'Yellow', varName: '--g-system-yellow', className: 'bg-system-yellow' },
]

const grayScale: Array<{ name: string; varName: string; className: string }> = [
  { name: 'Gray', varName: '--g-system-gray', className: 'bg-system-gray' },
  { name: 'Gray 2', varName: '--g-system-gray-2', className: 'bg-system-gray-2' },
  { name: 'Gray 3', varName: '--g-system-gray-3', className: 'bg-system-gray-3' },
  { name: 'Gray 4', varName: '--g-system-gray-4', className: 'bg-system-gray-4' },
  { name: 'Gray 5', varName: '--g-system-gray-5', className: 'bg-system-gray-5' },
  { name: 'Gray 6', varName: '--g-system-gray-6', className: 'bg-system-gray-6' },
]

const semanticColors: Array<{ name: string; varName: string; className: string; text?: string }> = [
  { name: 'Primary', varName: '--g-primary', className: 'bg-primary', text: 'text-white' },
  { name: 'Secondary', varName: '--g-secondary', className: 'bg-secondary' },
  { name: 'Success', varName: '--g-success', className: 'bg-success' },
  { name: 'Warning', varName: '--g-warning', className: 'bg-warning' },
  { name: 'Danger', varName: '--g-danger', className: 'bg-danger', text: 'text-white' },
  { name: 'Info', varName: '--g-info', className: 'bg-info', text: 'text-white' },
]

const surfaceColors: Array<{ name: string; varName: string; className: string }> = [
  {
    name: 'Background',
    varName: '--g-background',
    className: 'bg-background border border-separator',
  },
  { name: 'Card', varName: '--g-card', className: 'bg-card border border-card-border' },
  { name: 'Fill', varName: '--g-fill', className: 'bg-fill' },
  { name: 'Fill 2', varName: '--g-fill-secondary', className: 'bg-fill-secondary' },
  { name: 'Fill 3', varName: '--g-fill-tertiary', className: 'bg-fill-tertiary' },
  { name: 'Label', varName: '--g-label', className: 'bg-label' },
]

function Swatch({ name, varName, className, text }: { name: string; varName: string; className: string; text?: string }) {
  return (
    <div className="space-y-1.5">
      <div
        className={`flex h-16 w-full items-end rounded-xl p-2 text-caption-2 font-semibold ${className} ${text ?? ''}`}
      >
        {name}
      </div>
      <p className="text-caption-1 text-label-secondary">{varName}</p>
    </div>
  )
}

export function ColorsSection() {
  return (
    <div className="space-y-8">
      <ShowcaseBlock
        title="Системная палитра iOS"
        description="Системные цвета HIG: автоматически адаптируются к тёмной теме."
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {systemColors.map((c) => (
            <Swatch key={c.name} {...c} />
          ))}
        </div>
      </ShowcaseBlock>

      <ShowcaseBlock title="Серая шкала" description="systemGray 1–6: фоны, fills, разделители.">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {grayScale.map((c) => (
            <Swatch key={c.name} {...c} />
          ))}
        </div>
      </ShowcaseBlock>

      <ShowcaseBlock
        title="Семантическая палитра"
        description="Смысловые алиасы поверх системных цветов."
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {semanticColors.map((c) => (
            <Swatch key={c.name} {...c} />
          ))}
        </div>
      </ShowcaseBlock>

      <ShowcaseBlock title="Поверхности и fills" description="Фоны, карточки и заливки (semantic tokens).">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {surfaceColors.map((c) => (
            <Swatch key={c.name} {...c} />
          ))}
        </div>
      </ShowcaseBlock>

      <ShowcaseBlock title="Тени" description="Сдержанные тени iOS: sm / md / lg.">
        <DemoRow className="gap-6">
          {(['sm', 'md', 'lg'] as const).map((name) => (
            <div key={name} className="space-y-2">
              <div
                className="h-20 w-32 rounded-2xl border border-card-border bg-card"
                style={{ boxShadow: `var(--g-shadow-${name})` }}
              />
              <p className="text-center text-caption-1 text-label-secondary">--g-shadow-{name}</p>
            </div>
          ))}
        </DemoRow>
      </ShowcaseBlock>

      <ShowcaseBlock title="Анимации" description="Длительности и кривые (150–250ms, ease-out).">
        <DemoRow className="gap-6">
          {(['0.15s', '0.2s', '0.25s', 'cubic-bezier(.33,1,.68,1)'] as const).map((label) => (
            <div key={label} className="space-y-2 text-center">
              <div
                className="flex h-10 w-32 items-center justify-center rounded-xl bg-primary/12 text-caption-1 font-semibold text-primary-text transition-colors hover:bg-primary/24"
                style={{
                  transitionDuration: label.includes('s') ? label : '0.25s',
                  transitionTimingFunction: label.startsWith('cubic') ? label : undefined,
                }}
              >
                {label}
              </div>
              <p className="text-caption-1 text-label-secondary">transition</p>
            </div>
          ))}
        </DemoRow>
      </ShowcaseBlock>
    </div>
  )
}
