import { useState } from 'react'

function SimulatorPanel({ data, updatePeso, updateAllPesos, config }) {
  const [localPesos, setLocalPesos] = useState({
    frontLeft: data.frontLeft.peso,
    frontRight: data.frontRight.peso,
    rearLeft: data.rearLeft.peso,
    rearRight: data.rearRight.peso
  })

  const handleSliderChange = (key, value) => {
    const peso = parseFloat(value)
    setLocalPesos(prev => ({ ...prev, [key]: peso }))
    updatePeso(key, peso)
  }

  const handleInputChange = (key, value) => {
    const peso = Math.max(0, Math.min(parseFloat(value) || 0, config.capacidadMaxima))
    setLocalPesos(prev => ({ ...prev, [key]: peso }))
    updatePeso(key, peso)
  }

  const presets = [
    {
      name: 'Auto Balanceado',
      description: 'Distribución perfecta 50/50',
      pesos: { frontLeft: 300, frontRight: 300, rearLeft: 300, rearRight: 300 }
    },
    {
      name: 'Pesado Adelante',
      description: '60% adelante, 40% atrás',
      pesos: { frontLeft: 360, frontRight: 360, rearLeft: 240, rearRight: 240 }
    },
    {
      name: 'Pesado Atrás',
      description: '40% adelante, 60% atrás',
      pesos: { frontLeft: 240, frontRight: 240, rearLeft: 360, rearRight: 360 }
    },
    {
      name: 'Desbalance Lateral',
      description: 'Más peso lado izquierdo',
      pesos: { frontLeft: 350, frontRight: 250, rearLeft: 350, rearRight: 250 }
    },
    {
      name: 'Desbalance Cruzado',
      description: 'Diagonal FL-RR pesada',
      pesos: { frontLeft: 380, frontRight: 220, rearLeft: 220, rearRight: 380 }
    },
    {
      name: 'Auto Liviano',
      description: 'Peso mínimo de prueba',
      pesos: { frontLeft: 150, frontRight: 150, rearLeft: 150, rearRight: 150 }
    },
    {
      name: 'Auto Pesado',
      description: 'Cerca del límite',
      pesos: { frontLeft: 480, frontRight: 480, rearLeft: 480, rearRight: 480 }
    },
    {
      name: 'Reset (Vacío)',
      description: 'Sin peso',
      pesos: { frontLeft: 0, frontRight: 0, rearLeft: 0, rearRight: 0 }
    }
  ]

  const applyPreset = (preset) => {
    setLocalPesos(preset.pesos)
    updateAllPesos(preset.pesos)
  }

  const wheels = [
    { key: 'frontLeft', label: 'Delantera Izquierda', shortLabel: 'FL', color: 'red' },
    { key: 'frontRight', label: 'Delantera Derecha', shortLabel: 'FR', color: 'blue' },
    { key: 'rearLeft', label: 'Trasera Izquierda', shortLabel: 'RL', color: 'green' },
    { key: 'rearRight', label: 'Trasera Derecha', shortLabel: 'RR', color: 'yellow' }
  ]

  const colorClasses = {
    red: 'from-red-500 to-red-600',
    blue: 'from-blue-500 to-blue-600',
    green: 'from-green-500 to-green-600',
    yellow: 'from-yellow-500 to-yellow-600'
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Panel de Control Manual */}
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-3 sm:p-6 border border-slate-700">
        <h2 className="text-lg sm:text-xl font-semibold mb-4 sm:mb-6 flex items-center gap-2">
          <span className="w-3 h-3 bg-purple-500 rounded-full"></span>
          Simulador de Celdas de Carga
        </h2>
        
        <p className="text-slate-400 text-xs sm:text-sm mb-4 sm:mb-6">
          Simula el peso medido por cada ESP32. Usa los sliders o ingresa valores.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-6">
          {wheels.map(wheel => (
            <div 
              key={wheel.key}
              className="bg-slate-900/50 rounded-lg p-3 sm:p-4 border border-slate-600"
            >
              <div className="flex items-center justify-between mb-3 sm:mb-4">
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-gradient-to-br ${colorClasses[wheel.color]} flex items-center justify-center font-bold text-white text-xs sm:text-sm`}>
                    {wheel.shortLabel}
                  </div>
                  <div>
                    <div className="font-medium text-white text-sm sm:text-base hidden sm:block">{wheel.label}</div>
                    <div className="font-medium text-white text-sm sm:hidden">{wheel.shortLabel}</div>
                    <div className="text-[10px] sm:text-xs text-slate-500">ESP32-{wheel.shortLabel}</div>
                  </div>
                </div>
                <div className="text-right">
                  <input
                    type="number"
                    value={localPesos[wheel.key].toFixed(0)}
                    onChange={(e) => handleInputChange(wheel.key, e.target.value)}
                    className="w-16 sm:w-20 bg-slate-800 border border-slate-600 rounded px-1 sm:px-2 py-1 text-right text-white font-mono text-sm"
                    min="0"
                    max={config.capacidadMaxima}
                    step="1"
                  />
                  <span className="text-slate-400 ml-1 text-xs sm:text-sm">kg</span>
                </div>
              </div>
              
              <div className="space-y-2">
                <input
                  type="range"
                  min="0"
                  max={config.capacidadMaxima}
                  step="1"
                  value={localPesos[wheel.key]}
                  onChange={(e) => handleSliderChange(wheel.key, e.target.value)}
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-red-500"
                />
                <div className="flex justify-between text-xs text-slate-500">
                  <span>0 kg</span>
                  <span>{config.capacidadMaxima} kg</span>
                </div>
              </div>

              {/* Barra de capacidad */}
              <div className="mt-3">
                <div className="h-1 bg-slate-700 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-300 ${
                      localPesos[wheel.key] / config.capacidadMaxima > 0.9 
                        ? 'bg-red-500' 
                        : localPesos[wheel.key] / config.capacidadMaxima > 0.7 
                          ? 'bg-yellow-500' 
                          : 'bg-green-500'
                    }`}
                    style={{ width: `${(localPesos[wheel.key] / config.capacidadMaxima) * 100}%` }}
                  />
                </div>
                <div className="text-xs text-slate-500 mt-1 text-right">
                  {((localPesos[wheel.key] / config.capacidadMaxima) * 100).toFixed(0)}% capacidad
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Resumen rápido */}
        <div className="mt-4 sm:mt-6 pt-3 sm:pt-4 border-t border-slate-700 grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4">
          <div className="text-center">
            <div className="text-slate-400 text-[10px] sm:text-xs">Total</div>
            <div className="text-lg sm:text-xl font-bold text-white">
              {Object.values(localPesos).reduce((a, b) => a + b, 0).toFixed(0)} kg
            </div>
          </div>
          <div className="text-center">
            <div className="text-slate-400 text-[10px] sm:text-xs">Eje Del.</div>
            <div className="text-lg sm:text-xl font-bold text-blue-400">
              {(localPesos.frontLeft + localPesos.frontRight).toFixed(0)} kg
            </div>
          </div>
          <div className="text-center">
            <div className="text-slate-400 text-[10px] sm:text-xs">Eje Tras.</div>
            <div className="text-lg sm:text-xl font-bold text-green-400">
              {(localPesos.rearLeft + localPesos.rearRight).toFixed(0)} kg
            </div>
          </div>
          <div className="text-center">
            <div className="text-slate-400 text-[10px] sm:text-xs">Capacidad</div>
            <div className="text-lg sm:text-xl font-bold text-yellow-400">
              {((Object.values(localPesos).reduce((a, b) => a + b, 0) / (config.capacidadMaxima * 4)) * 100).toFixed(0)}%
            </div>
          </div>
        </div>
      </div>

      {/* Presets */}
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-3 sm:p-6 border border-slate-700">
        <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4 flex items-center gap-2">
          <span className="w-2 h-2 bg-yellow-500 rounded-full"></span>
          Presets
        </h3>
        
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 sm:gap-3">
          {presets.map((preset, idx) => (
            <button
              key={idx}
              onClick={() => applyPreset(preset)}
              className="bg-slate-900/50 hover:bg-slate-700/50 border border-slate-600 hover:border-slate-500 rounded-lg p-2 sm:p-3 text-left transition-all group"
            >
              <div className="font-medium text-white group-hover:text-red-400 transition-colors text-xs sm:text-sm">
                {preset.name}
              </div>
              <div className="text-[10px] sm:text-xs text-slate-500 mt-0.5 sm:mt-1 hidden sm:block">
                {preset.description}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Info ESP32 */}
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-3 sm:p-6 border border-slate-700">
        <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4 flex items-center gap-2">
          <span className="w-2 h-2 bg-cyan-500 rounded-full"></span>
          Info del Sistema
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 text-xs sm:text-sm">
          <div className="bg-slate-900/50 rounded-lg p-3 sm:p-4">
            <h4 className="font-medium text-slate-300 mb-2">Arquitectura</h4>
            <ul className="space-y-1 text-slate-400">
              <li>• 4x ESP32 + HX711</li>
              <li>• 1x ESP32 receptor (AP)</li>
              <li>• WiFi 2.4GHz</li>
              <li>• WebSocket</li>
            </ul>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-3 sm:p-4">
            <h4 className="font-medium text-slate-300 mb-2">Specs</h4>
            <ul className="space-y-1 text-slate-400">
              <li>• {config.capacidadMaxima} kg/báscula</li>
              <li>• {config.capacidadMaxima * 4} kg total</li>
              <li>• ±{config.tolerancia}% tolerancia</li>
              <li>• 0.1 kg precisión</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SimulatorPanel
