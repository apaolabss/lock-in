import { STAGES } from '../lib/stats'
import { Garden } from './Garden'

type Props = { total: number; stage: { index: number; next: (typeof STAGES)[number] | null; progress: number; daysInStage: number }; need: number; habitCount: number }

export function FlowerShop({ total, stage, need, habitCount }: Props) {
  const current = STAGES[stage.index]
  return (
    <div className="screen">
      <header className="hello">
        <p className="eyebrow">Flower Shop · Etapa {stage.index + 1} de 5</p>
        <h1>{current.name}</h1>
        <p className="muted">{current.text}</p>
      </header>

      <div className="card garden-frame">
        <Garden stage={stage.index} daysInStage={stage.daysInStage} />
      </div>

      <section className="card">
        {stage.next ? (
          <>
            <h2>Siguiente: {stage.next.name}</h2>
            <div className="progress"><span style={{ width: `${Math.round(stage.progress * 100)}%` }} /></div>
            <p className="muted small">
              {total} de {stage.next.min} días consistentes. Te faltan {stage.next.min - total}.
            </p>
          </>
        ) : (
          <h2>¡Tu florería está en plena floración!</h2>
        )}
        <p className="muted small">
          Un día consistente es cuando cumples {need} de tus {habitCount} hábitos. No tienen que ser días seguidos: tu florería nunca retrocede.
        </p>
      </section>

      <section className="card">
        <h2>Etapas</h2>
        <ol className="stages">
          {STAGES.map((s, i) => (
            <li key={s.name} className={i <= stage.index ? 'unlocked' : 'locked'}>
              <span className="stages__n">{i + 1}</span>
              <span>
                <strong>{s.name}</strong>
                <span className="muted small block">{i <= stage.index ? s.text : `Se desbloquea con ${s.min} días consistentes`}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
