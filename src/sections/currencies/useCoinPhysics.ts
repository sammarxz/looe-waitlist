import { useEffect, type RefObject } from 'react'
import Matter from 'matter-js'
import { EASE, gsap, prefersReducedMotion } from '@/lib/motion'
import type { Coin } from './currencies.data'

const { Bodies, Body, Composite, Engine, Events } = Matter

const STEP_MS = 1000 / 60
const WALL = 400
const MAX_THROW_SPEED = 38
const SQUASH_SPEED = 5
const DROP_AT_VISIBILITY = 0.35
/** No toque, segurar a moeda por este tempo libera o arraste; deslizar antes disso rola a página. */
const HOLD_TO_DRAG_MS = 180
const HOLD_SLOP_PX = 10

const BODY_OPTIONS: Matter.IChamferableBodyDefinition = {
  restitution: 0.42,
  friction: 0.06,
  frictionAir: 0.012,
  density: 0.0012,
  inertia: Infinity, // moedas não giram: o símbolo fica sempre legível
}

type Piece = { el: HTMLElement; face: HTMLElement; body: Matter.Body; radius: number }
type Drag = {
  piece: Piece
  offsetX: number
  offsetY: number
  x: number
  y: number
  vx: number
  vy: number
  at: number
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

/** Diâmetro da maior moeda para o tamanho atual da seção. */
const coinDiameter = (width: number, height: number) =>
  Math.min(width * (width < 700 ? 0.5 : 0.39), height * 0.62)

/**
 * Moedas com física: caem quando a seção aparece, batem, se acomodam e podem ser arremessadas.
 * Arrastar segue o dedo 1:1; ao soltar, a física continua com a velocidade do gesto.
 * No toque, a moeda só é pega depois de segurar um instante, para não travar a rolagem.
 * Os elementos `.coin` precisam estar na seção, na mesma ordem de `coins`.
 */
export function useCoinPhysics(scope: RefObject<HTMLElement | null>, coins: Coin[]) {
  useEffect(() => {
    const section = scope.current
    if (!section) return
    const elements = [...section.querySelectorAll<HTMLElement>('.coin')]
    const reduceMotion = prefersReducedMotion()
    const engine = Engine.create({ gravity: { x: 0, y: 1.15 } })
    const pieces: Piece[] = []

    let width = 0
    let height = 0
    let diameter = 0
    let walls: Matter.Body[] = []
    let hasCeiling = false
    let dropped = false
    let visible = false
    let drag: Drag | null = null
    let hold: { timer: number; x: number; y: number } | null = null
    let ceilingTimer = 0

    const measure = () => {
      width = section.clientWidth
      height = section.clientHeight
      return coinDiameter(width, height)
    }

    const buildWalls = () => {
      Composite.remove(engine.world, walls)
      walls = [
        Bodies.rectangle(width / 2, height + WALL / 2, width * 4, WALL, { isStatic: true }),
        Bodies.rectangle(-WALL / 2, height / 2 - 1500, WALL, height + 3000, { isStatic: true }),
        Bodies.rectangle(width + WALL / 2, height / 2 - 1500, WALL, height + 3000, { isStatic: true }),
      ]
      if (hasCeiling) walls.push(Bodies.rectangle(width / 2, -WALL / 2, width * 4, WALL, { isStatic: true }))
      Composite.add(engine.world, walls)
    }

    const applySize = ({ el, radius }: Piece) => {
      el.style.width = el.style.height = `${radius * 2}px`
      el.style.fontSize = `${radius * 0.68}px`
    }

    // Teto só depois que todas entraram, para nenhuma ficar presa acima da tela.
    const closeCeilingWhenInside = () => {
      if (pieces.every(({ body, radius }) => body.position.y > radius)) {
        hasCeiling = true
        buildWalls()
      } else {
        ceilingTimer = window.setTimeout(closeCeilingWhenInside, 400)
      }
    }

    const drop = () => {
      dropped = true
      diameter = measure()
      buildWalls()
      elements.forEach((el, i) => {
        const radius = (diameter * coins[i].scale) / 2
        const x = clamp(width * (0.2 + 0.6 * ((i * 0.37 + 0.1) % 1)), radius, width - radius)
        const y = reduceMotion ? height - radius : -radius - i * Math.max(160, diameter * 0.4)
        const body = Bodies.circle(x, y, radius, BODY_OPTIONS)
        const piece = { el, face: el.firstElementChild as HTMLElement, body, radius }
        Composite.add(engine.world, body)
        pieces.push(piece)
        applySize(piece)
        el.style.visibility = 'visible'
      })
      ceilingTimer = window.setTimeout(closeCeilingWhenInside, 2200)
    }

    // Toque de vida: a moeda achata um pouco quando bate forte.
    const squash = (event: Matter.IEventCollision<Matter.Engine>) => {
      if (reduceMotion) return
      for (const pair of event.pairs) {
        for (const body of [pair.bodyA, pair.bodyB]) {
          const piece = pieces.find((p) => p.body === body)
          if (!piece || body.speed <= SQUASH_SPEED) continue
          gsap.fromTo(
            piece.face,
            { scaleX: 1.07, scaleY: 0.93 },
            { scaleX: 1, scaleY: 1, duration: 0.55, ease: EASE.playful, overwrite: true },
          )
        }
      }
    }

    const followPointer = () => {
      if (!drag) return
      const { piece, x, y, vx, vy } = drag
      Body.setPosition(piece.body, {
        x: clamp(x, piece.radius, width - piece.radius),
        y: clamp(y, piece.radius, height - piece.radius),
      })
      Body.setVelocity(piece.body, { x: vx, y: vy })
    }

    Events.on(engine, 'collisionStart', squash)
    Events.on(engine, 'beforeUpdate', followPointer)

    const toLocal = (event: PointerEvent) => {
      const rect = section.getBoundingClientRect()
      return { x: event.clientX - rect.left, y: event.clientY - rect.top }
    }

    const startDrag = (el: HTMLElement, event: PointerEvent) => {
      const piece = pieces.find((p) => p.el === el)
      if (!piece) return
      el.setPointerCapture(event.pointerId)
      el.classList.add('is-held')
      const point = toLocal(event)
      const { x, y } = piece.body.position
      drag = { piece, offsetX: point.x - x, offsetY: point.y - y, x, y, vx: 0, vy: 0, at: performance.now() }
    }

    const cancelHold = () => {
      if (hold) clearTimeout(hold.timer)
      hold = null
    }

    const onPointerDown = (event: PointerEvent) => {
      const el = event.currentTarget as HTMLElement
      if (event.pointerType === 'mouse') {
        event.preventDefault()
        startDrag(el, event)
        return
      }
      // toque: espera um instante parado antes de pegar a moeda
      cancelHold()
      hold = {
        x: event.clientX,
        y: event.clientY,
        timer: window.setTimeout(() => {
          hold = null
          startDrag(el, event)
        }, HOLD_TO_DRAG_MS),
      }
    }

    const onPointerMove = (event: PointerEvent) => {
      if (hold && Math.hypot(event.clientX - hold.x, event.clientY - hold.y) > HOLD_SLOP_PX) cancelHold()
      if (!drag || drag.piece.el !== event.currentTarget) return
      const point = toLocal(event)
      const now = performance.now()
      const elapsed = Math.max(8, now - drag.at)
      const x = point.x - drag.offsetX
      const y = point.y - drag.offsetY
      // velocidade em px por passo da física, suavizada para o arremesso não “pular”
      drag.vx = drag.vx * 0.4 + ((x - drag.x) / elapsed) * STEP_MS * 0.6
      drag.vy = drag.vy * 0.4 + ((y - drag.y) / elapsed) * STEP_MS * 0.6
      Object.assign(drag, { x, y, at: now })
    }

    const onPointerUp = (event: PointerEvent) => {
      cancelHold()
      if (!drag || drag.piece.el !== event.currentTarget) return
      const { piece, vx, vy } = drag
      Body.setVelocity(piece.body, {
        x: clamp(vx, -MAX_THROW_SPEED, MAX_THROW_SPEED),
        y: clamp(vy, -MAX_THROW_SPEED, MAX_THROW_SPEED),
      })
      piece.el.classList.remove('is-held')
      drag = null
    }

    // com a moeda na mão, o dedo arrasta a moeda e não a página
    const onTouchMove = (event: TouchEvent) => {
      if (drag) event.preventDefault()
    }

    const pointerEvents = {
      pointerdown: onPointerDown,
      pointermove: onPointerMove,
      pointerup: onPointerUp,
      pointercancel: onPointerUp,
    } as const
    for (const el of elements) {
      for (const [type, handler] of Object.entries(pointerEvents)) {
        el.addEventListener(type, handler as EventListener)
      }
      el.addEventListener('touchmove', onTouchMove, { passive: false })
    }

    const tick = () => {
      if (!visible || !dropped) return
      Engine.update(engine, STEP_MS)
      for (const { el, body, radius } of pieces) {
        const { x, y } = body.position
        // rede de segurança: arremessos muito fortes podem atravessar a parede num passo
        if (x < radius || x > width - radius || y > height - radius + 1) {
          Body.setPosition(body, { x: clamp(x, radius, width - radius), y: Math.min(y, height - radius) })
        }
        el.style.transform = `translate3d(${body.position.x - radius}px, ${body.position.y - radius}px, 0)`
      }
    }
    gsap.ticker.add(tick)

    const visibility = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        if (!dropped && entry.intersectionRatio > DROP_AT_VISIBILITY) drop()
      },
      { threshold: [0, DROP_AT_VISIBILITY] },
    )
    visibility.observe(section)

    const resize = new ResizeObserver(() => {
      if (!dropped) return
      const previous = diameter
      diameter = measure()
      const ratio = diameter / previous
      if (Math.abs(ratio - 1) > 0.01) {
        for (const piece of pieces) {
          Body.scale(piece.body, ratio, ratio)
          piece.radius *= ratio
          applySize(piece)
        }
      }
      buildWalls()
    })
    resize.observe(section)

    return () => {
      gsap.ticker.remove(tick)
      clearTimeout(ceilingTimer)
      cancelHold()
      visibility.disconnect()
      resize.disconnect()
      for (const el of elements) {
        for (const [type, handler] of Object.entries(pointerEvents)) {
          el.removeEventListener(type, handler as EventListener)
        }
        el.removeEventListener('touchmove', onTouchMove)
      }
      Events.off(engine, 'collisionStart', squash)
      Events.off(engine, 'beforeUpdate', followPointer)
      Engine.clear(engine)
    }
  }, [scope, coins])
}
