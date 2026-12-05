const strokes = {
  top: [
    { d: 'M520 56C780 68 1040 46 1320 54', color: '#F2A58A', width: 28 },
    { d: 'M-20 44C280 28 640 56 1000 36C1160 26 1240 32 1320 34', color: '#EFA725', width: 26 },
    { d: 'M-30 32C180 18 400 44 700 28', color: '#A9380D', width: 24 },
  ],
  bottom: [
    { d: 'M-30 48C220 34 460 58 720 44', color: '#F2A58A', width: 30 },
    { d: 'M340 42C580 56 840 34 1320 48', color: '#EFA725', width: 26 },
    { d: 'M680 36C900 52 1100 34 1340 46', color: '#A9380D', width: 28 },
  ],
}

export default function Brush({ place = 'top', className = '' }) {
  const marks = strokes[place] || strokes.top
  return (
    <svg
      className={`block w-full h-12 md:h-14 pointer-events-none ${className}`}
      viewBox="0 0 1240 88"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {marks.map((mark) => (
        <path
          key={mark.d}
          d={mark.d}
          fill="none"
          stroke={mark.color}
          strokeWidth={mark.width}
          strokeLinecap="round"
        />
      ))}
    </svg>
  )
}
