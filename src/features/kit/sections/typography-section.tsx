import { ShowcaseBlock, DemoRow } from './showcase'

/** Секция «Typography» — iOS Text Styles на системном шрифте SF Pro / -apple-system. */
export function TypographySection() {
  return (
    <div className="space-y-4">
      <ShowcaseBlock title="Text Styles" description="Системный шрифт SF Pro / -apple-system.">
        <div className="space-y-2">
          <h1 className="text-large-title font-bold">Large Title · 34</h1>
          <h2 className="text-title-1 font-bold">Title 1 · 28</h2>
          <h3 className="text-title-2 font-semibold">Title 2 · 22</h3>
          <h4 className="text-title-3 font-semibold">Title 3 · 20</h4>
          <h5 className="text-headline font-semibold">Headline · 17 semibold</h5>
        </div>
      </ShowcaseBlock>

      <ShowcaseBlock title="Основной текст" description="Body, Footnote и Caption в iOS-размерах.">
        <div className="space-y-3">
          <p className="text-body">
            Обычный текст (Body — 17px). Системный шрифт, антиалиасинг и оптимизированный трекинг.
          </p>
          <p className="text-footnote text-label-secondary">
            Вторичный текст (Footnote — 13px). Для описаний и подписей.
          </p>
          <p className="text-caption-1 text-label-secondary">
            Мелкий текст (Caption 1 — 12px). Для меток и хинтов.
          </p>
          <p className="text-body">
            <strong className="font-semibold">Semibold,</strong> <em>курсив,</em>{' '}
            <span className="text-primary">акцент,</span>{' '}
            <span className="underline decoration-separator underline-offset-4">подчёркнутый</span>.
          </p>
        </div>
      </ShowcaseBlock>

      <ShowcaseBlock title="Spacing & Radii" description="Сетка интервалов и системные скругления.">
        <DemoRow className="flex-wrap">
          {[
            { n: '2', px: 8 },
            { n: '4', px: 16 },
            { n: '6', px: 24 },
            { n: '8', px: 32 },
          ].map((s) => (
            <div key={s.n} className="flex items-center gap-2">
              <div className="rounded bg-primary/20" style={{ width: s.px, height: 28 }} />
              <span className="text-caption-1 text-label-secondary">space-{s.n}</span>
            </div>
          ))}
          <div className="ml-4 flex items-center gap-2">
            {['rounded-lg', 'rounded-xl', 'rounded-2xl', 'rounded-3xl'].map((r) => (
              <div key={r} className={`h-8 w-8 border border-separator bg-fill-tertiary ${r}`} title={r} />
            ))}
            <span className="text-caption-1 text-label-secondary">radii 10/12/16/20</span>
          </div>
        </DemoRow>
      </ShowcaseBlock>
    </div>
  )
}
