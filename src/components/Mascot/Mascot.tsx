import { useEffect } from 'react'
import { asset } from '@/lib/assets'

export type MascotPose = 'peeking' | 'celebrating'

const POSES: Record<MascotPose, { src: string; width: number; height: number }> = {
  peeking: { src: asset('loo.png'), width: 230, height: 158 }, // Loo com a lupa
  celebrating: { src: asset('looe.png'), width: 230, height: 230 }, // Loo e Loe
}

type MascotProps = { pose: MascotPose; className?: string }

/** Loo e Loe. As poses são pré-carregadas para a troca não piscar. */
export function Mascot({ pose, className }: MascotProps) {
  useEffect(() => {
    Object.values(POSES).forEach(({ src }) => {
      new Image().src = src
    })
  }, [])

  const { src, width, height } = POSES[pose]
  return <img className={className} src={src} width={width} height={height} alt="" draggable={false} />
}
