import { FEATURES } from './secrets.data'

/** Coluna de recursos "à vista", ao lado da raspadinha. */
export function Features() {
  return (
    <div className="features">
      {FEATURES.map(({ title, description, preview }) => (
        <article key={title} className="feature">
          <div className="feature__preview">{preview}</div>
          <h3>{title}</h3>
          <p>{description}</p>
        </article>
      ))}
    </div>
  )
}
