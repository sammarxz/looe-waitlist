/** Os "oo" de "olho" viram um par de olhos. Decorativo: o texto real fica para leitores de tela. */
export function Eyes() {
  return (
    <>
      <span className="eyes" aria-hidden="true">
        {[0, 1].map((i) => (
          <i key={i} className="eyes__eye">
            <b className="eyes__pupil" />
          </i>
        ))}
      </span>
      <span className="sr-only">oo</span>
    </>
  )
}
