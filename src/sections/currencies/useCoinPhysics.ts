import { useEffect, type RefObject } from 'react'
import Matter from 'matter-js'
import { EASE, gsap, prefersReducedMotion } from '@/lib/motion'
import type { Coin } from './currencies.data'

const { Bodies, Body, Composite, Engine, Events } = Matter

/** Passo fixo da física (60 Hz), independente da taxa de quadros da tela. */
const STEP_MS = 1000 / 60
/** Depois de uma pausa (aba em segundo plano), não tenta "recuperar" mais que isso. */
const MAX_STEPS_PER_FRAME = 4
const WALL = 400
const DROP_AT_VISIBILITY = 0.35

/** Arraste: fração da distância até o dedo percorrida por passo (mola firme, mas com corpo). */
const DRAG_PULL = 0.45
const MAX_DRAG_SPEED = 60
const MAX_THROW_SPEED = 40

/** "João-bobo": torque que devolve a moeda à posição em pé, para o símbolo ficar legível. */
const RIGHTING = 0.0025
const ANGULAR_DAMPING = 0.985

/** Empurrão do mouse ao passar rápido por cima (sem clicar). */
const NUDGE_MIN_SPEED = 3
const NUDGE_FACTOR = 0.35

const SQUASH_MIN_SPEED = 4
const SQUASH_FULL_SPEED = 36
const SQUASH_MAX = 0.12

/** No toque, segurar a moeda por este tempo libera o arraste; deslizar antes disso rola a página. */
const HOLD_TO_DRAG_MS = 180
const HOLD_SLOP_PX = 10

const BODY_OPTIONS: Matter.IChamferableBodyDefinition = {
  restitution: 0.45,
  friction: 0.12,
  frictionStatic: 0.4,
  frictionAir: 0.01,
  density: 0.0012,
}

type Point = { x: number; y: number }
type Piece = { el: HTMLElement; face: HTMLElement; body: Matter.Body; radius: number }
type Drag = { piece: Piece; offset: Point; target: Point }

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)
const clampSpeed = ({ x, y }: Point, max: number) => ({ x: clamp(x, -max, max), y: clamp(y, -max, max) })
/** Ângulo no intervalo (-π, π], para o torque escolher o caminho mais curto até ficar em pé. */
const wrapAngle = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle))

/** Diâmetro da maior moeda para o tamanho atual da seção. */
const coinDiameter = (width: number, height: number) =>
  Math.min(width * (width < 700 ? 0.42 : 0.32), height * 0.52)

/**
 * Moedas com física: caem quando a seção aparece, rolam, batem, se acomodam e podem ser arremessadas.
 * A moeda arrastada é puxada até o dedo por velocidade (e não teletransportada), então empurra
 * as outras; ao soltar, segue com o embalo do gesto. No toque, só é pega depois de segurar um instante.
 * Os elementos `.coin` precisam estar na seção, na mesma ordem de `coins`.
 */
export function useCoinPhysics(scope: RefObject<HTMLElement | null>, coins: Coin[]) {
  useEffect(() => {
    const section = scope.current
    if (!section) return
    const elements = [...section.querySelectorAll<HTMLElement>('.coin')]
    const reduceMotion = prefersReducedMotion()
    const engine = Engine.create({
      gravity: { x: 0, y: 1.15 },
      positionIterations: 10, // pilha mais estável, sem moedas "afundando" umas nas outras
      velocityIterations: 8,
    })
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
    let lagMs = 0
    let lastMouse: (Point & { at: number }) | null = null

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
        if (!reduceMotion) Body.setAngularVelocity(body, (i % 2 ? 1 : -1) * 0.04)
        const piece = { el, face: el.firstElementChild as HTMLElement, body, radius }
        Composite.add(engine.world, body)
        pieces.push(piece)
        applySize(piece)
        el.style.visibility = 'visible'
      })
      ceilingTimer = window.setTimeout(closeCeilingWhenInside, 2200)
    }

    // Toque de vida: a moeda achata ao bater, mais quanto mais forte o impacto.
    const squash = (event: Matter.IEventCollision<Matter.Engine>) => {
      if (reduceMotion) return
      for (const pair of event.pairs) {
        for (const body of [pair.bodyA, pair.bodyB]) {
          const piece = pieces.find((p) => p.body === body)
          if (!piece || body.speed <= SQUASH_MIN_SPEED) continue
          const amount = SQUASH_MAX * Math.min(1, body.speed / SQUASH_FULL_SPEED)
          gsap.fromTo(
            piece.face,
            { scaleX: 1 + amount, scaleY: 1 - amount },
            { scaleX: 1, scaleY: 1, duration: 0.55, ease: EASE.playful, overwrite: true },
          )
        }
      }
    }

    // A cada passo: puxa a moeda arrastada e endireita as soltas.
    const steer = () => {
      for (const { body } of pieces) {
        if (drag?.piece.body === body) continue
        Body.setAngularVelocity(
          body,
          body.angularVelocity * ANGULAR_DAMPING - wrapAngle(body.angle) * RIGHTING,
        )
      }
      if (!drag) return
      const { body, radius } = drag.piece
      const target = {
        x: clamp(drag.target.x, radius, width - radius),
        y: clamp(drag.target.y, radius, height - radius),
      }
      const pull = {
        x: (target.x - body.position.x) * DRAG_PULL,
        y: (target.y - body.position.y) * DRAG_PULL,
      }
      Body.setVelocity(body, clampSpeed(pull, MAX_DRAG_SPEED))
      Body.setAngularVelocity(body, body.angularVelocity * 0.8 - wrapAngle(body.angle) * 0.05)
    }

    Events.on(engine, 'collisionStart', squash)
    Events.on(engine, 'beforeUpdate', steer)

    const toLocal = (event: PointerEvent): Point => {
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
      drag = { piece, offset: { x: point.x - x, y: point.y - y }, target: { x, y } }
    }

    const endDrag = () => {
      if (!drag) return
      const { body, el } = drag.piece
      // o embalo do arraste vira o arremesso
      Body.setVelocity(body, clampSpeed(body.velocity, MAX_THROW_SPEED))
      el.classList.remove('is-held')
      drag = null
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
      drag.target = { x: point.x - drag.offset.x, y: point.y - drag.offset.y }
    }

    const onPointerUp = () => {
      cancelHold()
      endDrag()
    }

    // Mouse passando rápido por cima de uma moeda dá um empurrãozinho nela.
    const onSectionMouseMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || reduceMotion) return
      const point = toLocal(event)
      const now = performance.now()
      const previous = lastMouse
      lastMouse = { ...point, at: now }
      if (drag || !previous) return
      const steps = Math.max(0.5, (now - previous.at) / STEP_MS)
      const velocity = { x: (point.x - previous.x) / steps, y: (point.y - previous.y) / steps }
      if (Math.hypot(velocity.x, velocity.y) < NUDGE_MIN_SPEED) return
      for (const { body, radius } of pieces) {
        if (Math.hypot(point.x - body.position.x, point.y - body.position.y) > radius) continue
        Body.setVelocity(
          body,
          clampSpeed(
            {
              x: body.velocity.x + velocity.x * NUDGE_FACTOR,
              y: body.velocity.y + velocity.y * NUDGE_FACTOR,
            },
            MAX_THROW_SPEED,
          ),
        )
      }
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
    section.addEventListener('pointermove', onSectionMouseMove)

    const render = () => {
      for (const { el, body, radius } of pieces) {
        const { x, y } = body.position
        // rede de segurança: arremessos muito fortes podem atravessar a parede num passo
        if (x < radius || x > width - radius || y > height - radius + 1) {
          Body.setPosition(body, { x: clamp(x, radius, width - radius), y: Math.min(y, height - radius) })
        }
        el.style.transform = `translate3d(${body.position.x - radius}px, ${body.position.y - radius}px, 0) rotate(${body.angle}rad)`
      }
    }

    const tick = (_time: number, deltaMs: number) => {
      if (!visible || !dropped) return
      lagMs = Math.min(lagMs + deltaMs, STEP_MS * MAX_STEPS_PER_FRAME)
      while (lagMs >= STEP_MS) {
        Engine.update(engine, STEP_MS)
        lagMs -= STEP_MS
      }
      render()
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
      section.removeEventListener('pointermove', onSectionMouseMove)
      for (const el of elements) {
        for (const [type, handler] of Object.entries(pointerEvents)) {
          el.removeEventListener(type, handler as EventListener)
        }
        el.removeEventListener('touchmove', onTouchMove)
      }
      Events.off(engine, 'collisionStart', squash)
      Events.off(engine, 'beforeUpdate', steer)
      Engine.clear(engine)
    }
  }, [scope, coins])
}
