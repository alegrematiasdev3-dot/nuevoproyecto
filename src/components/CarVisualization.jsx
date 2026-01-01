import { useMemo } from 'react'

function CarVisualization({ data, metricas }) {
  const maxPeso = 500 // kg máximo por rueda
  
  const getColorByWeight = (peso, porcentaje) => {
    if (!metricas || metricas.pesoTotal === 0) return '#475569'
    const idealPorcentaje = 25
    const diff = Math.abs(porcentaje - idealPorcentaje)
    
    if (diff < 2) return '#22c55e' // Verde - bien balanceado
    if (diff < 5) return '#eab308' // Amarillo - advertencia
    return '#ef4444' // Rojo - desbalanceado
  }
  
  const getWheelSize = (peso) => {
    const minSize = 40
    const maxSize = 70
    const ratio = Math.min(peso / maxPeso, 1)
    return minSize + (maxSize - minSize) * ratio
  }

  const centerOfGravity = useMemo(() => {
    if (!metricas || metricas.pesoTotal === 0) {
      return { x: 50, y: 50 }
    }
    
    // Calcular centro de gravedad basado en distribución de peso
    const leftWeight = (data.frontLeft.peso + data.rearLeft.peso) / metricas.pesoTotal
    const frontWeight = (data.frontLeft.peso + data.frontRight.peso) / metricas.pesoTotal
    
    // X: 0 = izquierda, 100 = derecha
    // Y: 0 = adelante, 100 = atrás
    const x = 20 + (1 - leftWeight) * 60 // Rango 20-80
    const y = 15 + (1 - frontWeight) * 70 // Rango 15-85
    
    return { x, y }
  }, [data, metricas])

  const wheels = [
    { key: 'frontLeft', label: 'FL', x: 20, y: 15 },
    { key: 'frontRight', label: 'FR', x: 80, y: 15 },
    { key: 'rearLeft', label: 'RL', x: 20, y: 85 },
    { key: 'rearRight', label: 'RR', x: 80, y: 85 }
  ]

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-3 sm:p-6 border border-slate-700">
      <h2 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4 flex items-center gap-2">
        <span className="w-3 h-3 bg-red-500 rounded-full"></span>
        Visualización del Vehículo
      </h2>
      
      <div className="relative aspect-[4/3] bg-slate-900/50 rounded-xl overflow-hidden">
        {/* Grid de fondo */}
        <svg className="absolute inset-0 w-full h-full opacity-10">
          <defs>
            <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="white" strokeWidth="0.5"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>

        {/* Silueta del auto */}
        <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full">
          {/* Cuerpo del auto */}
          <g className="transition-all duration-500">
            {/* Sombra */}
            <ellipse cx="50" cy="52" rx="28" ry="38" fill="rgba(0,0,0,0.3)" />
            
            {/* Cuerpo principal */}
            <path
              d="M 30 20 
                 Q 30 10, 50 10 
                 Q 70 10, 70 20
                 L 75 30
                 Q 78 50, 75 70
                 L 70 80
                 Q 70 90, 50 90
                 Q 30 90, 30 80
                 L 25 70
                 Q 22 50, 25 30
                 Z"
              fill="#1e293b"
              stroke="#475569"
              strokeWidth="1"
              className="drop-shadow-lg"
            />
            
            {/* Parabrisas */}
            <path
              d="M 35 22 Q 50 18, 65 22 L 62 35 Q 50 32, 38 35 Z"
              fill="#0ea5e9"
              opacity="0.6"
            />
            
            {/* Luneta trasera */}
            <path
              d="M 38 75 Q 50 78, 62 75 L 65 65 Q 50 68, 35 65 Z"
              fill="#0ea5e9"
              opacity="0.4"
            />
            
            {/* Línea central */}
            <line x1="50" y1="15" x2="50" y2="85" stroke="#475569" strokeWidth="0.5" strokeDasharray="2,2" />
            
            {/* Línea de ejes */}
            <line x1="25" y1="25" x2="75" y2="25" stroke="#475569" strokeWidth="0.5" strokeDasharray="2,2" />
            <line x1="25" y1="75" x2="75" y2="75" stroke="#475569" strokeWidth="0.5" strokeDasharray="2,2" />
          </g>

          {/* Ruedas con indicadores de peso */}
          {wheels.map(wheel => {
            const wheelData = data[wheel.key]
            const wheelMetrics = metricas?.ruedas?.[wheel.key]
            const size = getWheelSize(wheelData.peso)
            const color = getColorByWeight(wheelData.peso, wheelMetrics?.porcentaje || 0)
            
            return (
              <g key={wheel.key} className="transition-all duration-300">
                {/* Círculo de peso (fondo) */}
                <circle
                  cx={wheel.x}
                  cy={wheel.y}
                  r={size / 4}
                  fill={color}
                  opacity="0.2"
                  className="animate-pulse"
                />
                
                {/* Rueda */}
                <rect
                  x={wheel.x - 6}
                  y={wheel.y - 10}
                  width="12"
                  height="20"
                  rx="3"
                  fill="#0f172a"
                  stroke={color}
                  strokeWidth="2"
                  className="transition-all duration-300"
                />
                
                {/* Indicador de peso */}
                <circle
                  cx={wheel.x}
                  cy={wheel.y}
                  r="3"
                  fill={color}
                />
              </g>
            )
          })}

          {/* Centro de gravedad */}
          <g className="transition-all duration-500" style={{ transform: `translate(${centerOfGravity.x - 50}%, ${centerOfGravity.y - 50}%)` }}>
            <circle
              cx="50"
              cy="50"
              r="4"
              fill="#f97316"
              className="animate-pulse"
            />
            <circle
              cx="50"
              cy="50"
              r="8"
              fill="none"
              stroke="#f97316"
              strokeWidth="1"
              opacity="0.5"
            />
            <text x="50" y="42" textAnchor="middle" fill="#f97316" fontSize="4" fontWeight="bold">CG</text>
          </g>

          {/* Líneas de balance cruzado */}
          {metricas && metricas.pesoTotal > 0 && (
            <g opacity="0.4">
              {/* Diagonal FL-RR */}
              <line
                x1="20" y1="15"
                x2="80" y2="85"
                stroke={metricas.cruzado.diferencia < 2 ? '#22c55e' : '#ef4444'}
                strokeWidth="1"
                strokeDasharray="4,4"
              />
              {/* Diagonal FR-RL */}
              <line
                x1="80" y1="15"
                x2="20" y2="85"
                stroke={metricas.cruzado.diferencia < 2 ? '#22c55e' : '#ef4444'}
                strokeWidth="1"
                strokeDasharray="4,4"
              />
            </g>
          )}
        </svg>

        {/* Labels de peso en cada esquina */}
        {wheels.map(wheel => {
          const wheelData = data[wheel.key]
          const wheelMetrics = metricas?.ruedas?.[wheel.key]
          const color = getColorByWeight(wheelData.peso, wheelMetrics?.porcentaje || 0)
          
          return (
            <div
              key={`label-${wheel.key}`}
              className="absolute transform -translate-x-1/2 -translate-y-1/2 text-center"
              style={{
                left: `${wheel.x}%`,
                top: `${wheel.y}%`,
                transform: `translate(-50%, ${wheel.y < 50 ? '-120%' : '80%'})`
              }}
            >
              <div 
                className="bg-slate-900/90 backdrop-blur-sm rounded-lg px-2 py-1 sm:px-3 sm:py-2 border transition-all duration-300"
                style={{ borderColor: color }}
              >
                <div className="text-[10px] sm:text-xs text-slate-400 mb-0.5 sm:mb-1">{wheel.label}</div>
                <div className="text-sm sm:text-lg font-bold" style={{ color }}>
                  {wheelData.peso.toFixed(1)}
                </div>
                <div className="text-[10px] sm:text-xs text-slate-500">
                  {(wheelMetrics?.porcentaje || 0).toFixed(1)}%
                </div>
              </div>
            </div>
          )
        })}

        {/* Indicador de dirección */}
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 text-slate-500 text-xs flex items-center gap-1">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
          </svg>
          FRENTE
        </div>
      </div>

      {/* Leyenda */}
      <div className="mt-3 sm:mt-4 flex flex-wrap items-center justify-center gap-3 sm:gap-6 text-xs sm:text-sm">
        <div className="flex items-center gap-1 sm:gap-2">
          <span className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-green-500"></span>
          <span className="text-slate-400">Balanceado</span>
        </div>
        <div className="flex items-center gap-1 sm:gap-2">
          <span className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-yellow-500"></span>
          <span className="text-slate-400">Advertencia</span>
        </div>
        <div className="flex items-center gap-1 sm:gap-2">
          <span className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-red-500"></span>
          <span className="text-slate-400">Desbalanceado</span>
        </div>
        <div className="flex items-center gap-1 sm:gap-2">
          <span className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-orange-500"></span>
          <span className="text-slate-400">CG</span>
        </div>
      </div>
    </div>
  )
}

export default CarVisualization
