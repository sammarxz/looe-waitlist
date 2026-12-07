import { useCallback, useEffect, useState } from 'react'
import { Cursor } from '@/components/Cursor/Cursor'
import { Preloader } from '@/components/Preloader/Preloader'
import { StickyCta } from '@/components/StickyCta/StickyCta'
import { ScrollTrigger, startSmoothScroll } from '@/lib/motion'
import { STACK_ID } from '@/lib/sections'
import { Currencies } from '@/sections/currencies/Currencies'
import { Intro } from '@/sections/intro/Intro'
import { Invite } from '@/sections/invite/Invite'
import { Payout } from '@/sections/payout/Payout'
import { Secrets } from '@/sections/secrets/Secrets'

export function App() {
  const [revealed, setRevealed] = useState(false)
  const reveal = useCallback(() => setRevealed(true), [])

  useEffect(() => {
    startSmoothScroll()
    // as cenas fixadas medem texto: recalcula quando a fonte da marca chegar
    document.fonts.ready.then(() => ScrollTrigger.refresh())
  }, [])

  return (
    <>
      <Preloader onReveal={reveal} />
      <main>
        <div id={STACK_ID} className="page-stack">
          <Intro revealed={revealed} />
          <Currencies />
          <Payout />
          <Secrets />
        </div>
        <Invite />
      </main>
      <StickyCta />
      <Cursor />
    </>
  )
}
