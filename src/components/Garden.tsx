import type { ReactElement } from 'react'

// Florería pixel art original. Cada etapa añade elementos; dentro de cada etapa
// aparecen más flores según tus días consistentes. Hecha con bloques en un lienzo de 128×72.

const C = {
  sky: 'var(--beige)',
  cream: 'var(--cream)',
  ground: 'var(--beige-deep)',
  groundLine: 'var(--beige-dark)',
  soil: 'var(--burgundy-deep)',
  wine: 'var(--burgundy)',
  wineSoft: 'var(--burgundy-soft)',
  pink: 'var(--pink)',
  pinkDeep: 'var(--pink-deep)',
  yellow: 'var(--yellow)',
  yellowDeep: 'var(--yellow-deep)',
}

type Props = { stage: number; daysInStage: number; compact?: boolean }

export function Garden({ stage, daysInStage, compact }: Props) {
  const r: ReactElement[] = []
  let k = 0
  const R = (x: number, y: number, w: number, h: number, fill: string) =>
    r.push(<rect key={k++} x={x} y={y} width={w} height={h} fill={fill} />)

  const headColors = [C.pinkDeep, C.yellowDeep, C.wineSoft, C.pink]
  const flower = (x: number, y: number, i: number) => {
    R(x + 1, y + 3, 1, 3, C.wineSoft) // tallo
    R(x, y + 4, 1, 1, C.wineSoft) // hoja
    const c = headColors[i % headColors.length]
    R(x + 1, y, 1, 1, c)
    R(x, y + 1, 3, 1, c)
    R(x + 1, y + 2, 1, 1, c)
    R(x + 1, y + 1, 1, 1, c === C.yellowDeep ? C.wine : C.yellow) // centro
  }
  const sprout = (x: number, y: number) => {
    R(x, y, 1, 3, C.wineSoft)
    R(x - 1, y, 1, 1, C.pinkDeep)
    R(x + 1, y + 1, 1, 1, C.pinkDeep)
  }
  const pot = (x: number, y: number, i: number) => {
    flower(x + 1, y - 6, i)
    R(x, y, 5, 1, C.wine)
    R(x + 1, y + 1, 3, 3, C.wine)
    R(x + 1, y + 1, 3, 1, C.wineSoft)
  }

  // Cielo, sol y nubes
  R(0, 0, 128, 72, C.sky)
  R(62, 4, 6, 8, C.yellow)
  R(60, 6, 10, 4, C.yellow)
  R(63, 6, 4, 4, C.yellowDeep)
  R(14, 8, 14, 3, C.cream)
  R(18, 6, 7, 2, C.cream)
  R(98, 6, 12, 2, C.cream)
  R(101, 4, 5, 2, C.cream)

  // Suelo
  R(0, 54, 128, 18, C.ground)
  R(0, 54, 128, 1, C.groundLine)
  for (let x = 3; x < 128; x += 9) R(x, 60 + (x % 4), 2, 1, C.groundLine)

  // Parcela de tierra (siempre)
  R(8, 52, 34, 4, C.soil)
  R(9, 51, 32, 1, C.soil)

  if (stage === 0) {
    R(24, 49, 2, 2, C.yellowDeep) // la semilla
    const sprouts = Math.min(4, 1 + daysInStage)
    ;[13, 19, 31, 37].slice(0, sprouts).forEach((x) => sprout(x, 48))
    // Regadera y letrerito de madera junto a la parcela
    R(46, 50, 6, 4, C.yellowDeep)
    R(52, 49, 2, 1, C.yellowDeep)
    R(47, 48, 3, 1, C.yellowDeep)
    R(60, 42, 1, 12, C.wine)
    R(56, 40, 10, 5, C.wineSoft)
    R(58, 42, 6, 1, C.cream)
  } else {
    const n = stage === 1 ? Math.min(10, 3 + daysInStage) : 10
    for (let i = 0; i < n; i++) flower(9 + i * 3, 45 - (i % 2) * 2, i)
  }

  // Valla del terreno donde irá la tienda (antes de abrir)
  if (stage < 3) {
    for (let x = 78; x <= 122; x += 6) {
      R(x, 46, 2, 8, C.groundLine)
      R(x, 45, 1, 1, C.groundLine)
    }
    R(78, 48, 46, 1, C.groundLine)
    R(78, 51, 46, 1, C.groundLine)
  }

  if (stage >= 1) {
    pot(44, 50, 1)
    if (stage >= 1 && daysInStage >= 4) pot(51, 50, 2)
    if (stage >= 2) pot(58, 50, 3)
  }

  if (stage >= 2) {
    // Mesa de trabajo
    R(46, 38, 26, 2, C.wine)
    R(47, 40, 2, 10, C.wine)
    R(69, 40, 2, 10, C.wine)
    R(49, 44, 20, 1, C.wineSoft)
    // Ramo envuelto
    R(52, 33, 1, 5, C.pinkDeep)
    R(53, 34, 3, 4, C.pink)
    R(56, 33, 1, 5, C.pinkDeep)
    flower(51, 28, 0)
    flower(54, 27, 1)
    // Regadera
    R(62, 34, 6, 4, C.yellowDeep)
    R(68, 33, 2, 1, C.yellowDeep)
    R(63, 32, 3, 1, C.yellowDeep)
    // Tijeras
    R(58, 36, 1, 1, C.wine)
    R(60, 36, 1, 1, C.wine)
    R(59, 37, 1, 1, C.wine)
  }

  if (stage >= 3) {
    // Edificio
    R(76, 20, 48, 34, C.pink)
    R(74, 18, 52, 2, C.wine)
    R(78, 14, 44, 4, C.wine)
    R(84, 11, 32, 3, C.wine)
    // Letrero
    R(84, 21, 32, 7, C.wine)
    r.push(
      <text key={k++} x={100} y={26.6} textAnchor="middle" fontSize={5} fontFamily="'Pixelify Sans', monospace" fill="var(--yellow)">
        LOCK IN.
      </text>,
    )
    // Toldo a rayas
    for (let i = 0; i < 12; i++) R(76 + i * 4, 29, 4, 4, i % 2 ? C.cream : C.pinkDeep)
    for (let i = 0; i < 12; i++) R(77 + i * 4, 33, 2, 1, i % 2 ? C.cream : C.pinkDeep)
    // Ventana con flores
    R(79, 36, 18, 12, C.wine)
    R(80, 37, 16, 10, C.cream)
    R(87, 37, 1, 10, C.wine)
    flower(81, 40, 0)
    flower(90, 41, 2)
    R(78, 48, 20, 3, C.wineSoft)
    flower(80, 43, 1)
    flower(85, 43, 3)
    flower(92, 43, 0)
    // Puerta
    R(102, 36, 12, 18, C.wine)
    R(104, 38, 8, 7, C.cream)
    R(110, 46, 1, 2, C.yellow)
    // Mostrador asomado por la ventana de la puerta
    R(104, 43, 8, 2, C.wineSoft)
    pot(116, 50, 0)
  }

  if (stage >= 4) {
    // Banderines
    for (let i = 0; i < 6; i++) {
      const x = 6 + i * 7
      r.push(
        <polygon key={k++} points={`${x},4 ${x + 5},4 ${x + 2.5},8`} fill={i % 2 ? C.yellowDeep : C.pinkDeep} />,
      )
    }
    R(4, 3, 45, 1, C.wine)
    // Más macetas y banca
    pot(64, 50, 0)
    pot(96, 50, 2)
    // Farol
    R(72, 30, 1, 24, C.wine)
    R(71, 27, 3, 3, C.yellow)
    R(70, 26, 5, 1, C.wine)
    // Segunda parcela florida
    for (let i = 0; i < 8; i++) flower(10 + i * 4, 56 + (i % 2), i + 1)
  }

  return (
    <svg
      viewBox="0 0 128 72"
      shapeRendering="crispEdges"
      className={compact ? 'garden garden--compact' : 'garden'}
      role="img"
      aria-label={`Tu florería en la etapa ${stage + 1}`}
    >
      {r}
    </svg>
  )
}
