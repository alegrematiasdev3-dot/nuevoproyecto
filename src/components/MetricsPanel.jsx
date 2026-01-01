function MetricsPanel({ metricas, config }) {
  if (!metricas) {
    return (
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700">
        <p className="text-slate-400 text-center">Esperando datos...</p>
      </div>
    )
  }

  const GaugeChart = ({ value, max = 100, label, unit = '%', color = 'red' }) => {
    const percentage = Math.min((value / max) * 100, 100)
    const circumference = 2 * Math.PI * 45
    const strokeDashoffset = circumference - (percentage / 100) * circumference * 0.75

    const colorClasses = {
      red: 'text-red-500',
      green: 'text-green-500',
      blue: 'text-blue-500',
      yellow: 'text-yellow-500',
      orange: 'text-orange-500'
    }

    return (
      <div className="flex flex-col items-center">
        <div className="relative w-20 h-20 sm:w-32 sm:h-32">
          <svg className="w-full h-full transform -rotate-[135deg]" viewBox="0 0 100 100">
            {/* Background arc */}
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="#334155"
              strokeWidth="8"
              strokeDasharray={`${circumference * 0.75} ${circumference * 0.25}`}
              strokeLinecap="round"
            />
            {/* Value arc */}
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className={`${colorClasses[color]} transition-all duration-500`}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-base sm:text-2xl font-bold ${colorClasses[color]}`}>
              {value.toFixed(1)}
            </span>
            <span className="text-[10px] sm:text-xs text-slate-400">{unit}</span>
          </div>
        </div>
        <span className="text-xs sm:text-sm text-slate-400 mt-1 sm:mt-2 text-center">{label}</span>
      </div>
    )
  }

  const BarComparison = ({ left, right, leftLabel, rightLabel, ideal = 50 }) => {
    const total = left + right
    const leftPercent = total > 0 ? (left / total) * 100 : 50
    const rightPercent = total > 0 ? (right / total) * 100 : 50
    const isBalanced = Math.abs(leftPercent - ideal) < config.tolerancia

    return (
      <div className="bg-slate-900/50 rounded-lg p-4">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-slate-400">{leftLabel}</span>
          <span className="text-slate-400">{rightLabel}</span>
        </div>
        <div className="flex justify-between text-lg font-bold mb-2">
          <span className="text-blue-400">{left.toFixed(1)} kg</span>
          <span className="text-green-400">{right.toFixed(1)} kg</span>
        </div>
        <div className="relative h-4 bg-slate-700 rounded-full overflow-hidden">
          <div 
            className="absolute left-0 top-0 h-full bg-gradient-to-r from-blue-500 to-blue-400 transition-all duration-500"
            style={{ width: `${leftPercent}%` }}
          />
          <div 
            className="absolute right-0 top-0 h-full bg-gradient-to-l from-green-500 to-green-400 transition-all duration-500"
            style={{ width: `${rightPercent}%` }}
          />
          {/* Center line */}
          <div className="absolute left-1/2 top-0 w-0.5 h-full bg-white/50 transform -translate-x-1/2" />
        </div>
        <div className="flex justify-between text-xs mt-2">
          <span className={leftPercent > 50 + config.tolerancia ? 'text-yellow-400' : 'text-slate-500'}>
            {leftPercent.toFixed(1)}%
          </span>
          <span className={`font-medium ${isBalanced ? 'text-green-400' : 'text-red-400'}`}>
            {isBalanced ? '✓ Balanceado' : '✗ Desbalanceado'}
          </span>
          <span className={rightPercent > 50 + config.tolerancia ? 'text-yellow-400' : 'text-slate-500'}>
            {rightPercent.toFixed(1)}%
          </span>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Gauges principales */}
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-3 sm:p-6 border border-slate-700">
        <h2 className="text-lg sm:text-xl font-semibold mb-4 sm:mb-6 flex items-center gap-2">
          <span className="w-3 h-3 bg-blue-500 rounded-full"></span>
          Métricas Detalladas
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
          <GaugeChart 
            value={metricas.pesoTotal} 
            max={config.capacidadMaxima * 4} 
            label="Peso Total" 
            unit="kg"
            color="red"
          />
          <GaugeChart 
            value={metricas.ejes.delantero.porcentaje} 
            max={100} 
            label="% Eje Delantero" 
            unit="%"
            color="blue"
          />
          <GaugeChart 
            value={metricas.laterales.izquierdo.porcentaje} 
            max={100} 
            label="% Lado Izquierdo" 
            unit="%"
            color="green"
          />
          <GaugeChart 
            value={metricas.cruzado.diferencia} 
            max={10} 
            label="Dif. Cruzado" 
            unit="%"
            color={metricas.cruzado.diferencia < config.tolerancia ? 'green' : 'orange'}
          />
        </div>
      </div>

      {/* Comparaciones de balance */}
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-3 sm:p-6 border border-slate-700">
        <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4 flex items-center gap-2">
          <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
          Balance por Ejes y Laterales
        </h3>

        <div className="space-y-4">
          <BarComparison 
            left={metricas.ejes.delantero.peso}
            right={metricas.ejes.trasero.peso}
            leftLabel="Eje Delantero"
            rightLabel="Eje Trasero"
          />
          <BarComparison 
            left={metricas.laterales.izquierdo.peso}
            right={metricas.laterales.derecho.peso}
            leftLabel="Lado Izquierdo"
            rightLabel="Lado Derecho"
          />
        </div>
      </div>

      {/* Peso cruzado detallado */}
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-3 sm:p-6 border border-slate-700">
        <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4 flex items-center gap-2">
          <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
          Peso Cruzado (Cross Weight)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
          <div className="bg-slate-900/50 rounded-lg p-3 sm:p-4">
            <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-red-500 to-yellow-500 rounded-lg flex items-center justify-center text-white font-bold text-[10px] sm:text-xs">
                FL+RR
              </div>
              <div>
                <div className="text-xs sm:text-sm text-slate-400">Diagonal Izq</div>
                <div className="text-lg sm:text-xl font-bold text-white">
                  {metricas.cruzado.izquierdo.peso.toFixed(1)} kg
                </div>
              </div>
            </div>
            <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-red-500 to-yellow-500 transition-all duration-500"
                style={{ width: `${metricas.cruzado.izquierdo.porcentaje}%` }}
              />
            </div>
            <div className="text-right text-sm text-slate-400 mt-1">
              {metricas.cruzado.izquierdo.porcentaje.toFixed(1)}%
            </div>
          </div>

          <div className="bg-slate-900/50 rounded-lg p-3 sm:p-4">
            <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-blue-500 to-green-500 rounded-lg flex items-center justify-center text-white font-bold text-[10px] sm:text-xs">
                FR+RL
              </div>
              <div>
                <div className="text-xs sm:text-sm text-slate-400">Diagonal Der</div>
                <div className="text-lg sm:text-xl font-bold text-white">
                  {metricas.cruzado.derecho.peso.toFixed(1)} kg
                </div>
              </div>
            </div>
            <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-blue-500 to-green-500 transition-all duration-500"
                style={{ width: `${metricas.cruzado.derecho.porcentaje}%` }}
              />
            </div>
            <div className="text-right text-sm text-slate-400 mt-1">
              {metricas.cruzado.derecho.porcentaje.toFixed(1)}%
            </div>
          </div>
        </div>

        <div className={`mt-3 sm:mt-4 p-3 sm:p-4 rounded-lg text-center ${
          metricas.cruzado.diferencia < config.tolerancia 
            ? 'bg-green-500/20 border border-green-500/50' 
            : 'bg-red-500/20 border border-red-500/50'
        }`}>
          <div className="text-xs sm:text-sm text-slate-400">Dif. Peso Cruzado</div>
          <div className={`text-2xl sm:text-3xl font-bold ${
            metricas.cruzado.diferencia < config.tolerancia ? 'text-green-400' : 'text-red-400'
          }`}>
            {metricas.cruzado.diferencia.toFixed(2)}%
          </div>
          <div className="text-[10px] sm:text-xs text-slate-500 mt-1">
            Objetivo: &lt; {config.tolerancia}% | Ideal: 50/50
          </div>
        </div>
      </div>

      {/* Tabla de datos */}
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-3 sm:p-6 border border-slate-700">
        <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4 flex items-center gap-2">
          <span className="w-2 h-2 bg-cyan-500 rounded-full"></span>
          Tabla de Datos
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left py-2 px-3 text-slate-400 font-medium">Posición</th>
                <th className="text-right py-2 px-3 text-slate-400 font-medium">Peso (kg)</th>
                <th className="text-right py-2 px-3 text-slate-400 font-medium">Porcentaje</th>
                <th className="text-right py-2 px-3 text-slate-400 font-medium">Desviación</th>
              </tr>
            </thead>
            <tbody>
              {[
                { label: 'Delantera Izquierda (FL)', data: metricas.ruedas.frontLeft },
                { label: 'Delantera Derecha (FR)', data: metricas.ruedas.frontRight },
                { label: 'Trasera Izquierda (RL)', data: metricas.ruedas.rearLeft },
                { label: 'Trasera Derecha (RR)', data: metricas.ruedas.rearRight }
              ].map((row, idx) => {
                const desviacion = row.data.porcentaje - 25
                return (
                  <tr key={idx} className="border-b border-slate-700/50 hover:bg-slate-700/30">
                    <td className="py-2 px-3 text-white">{row.label}</td>
                    <td className="py-2 px-3 text-right font-mono">{row.data.peso.toFixed(1)}</td>
                    <td className="py-2 px-3 text-right font-mono">{row.data.porcentaje.toFixed(1)}%</td>
                    <td className={`py-2 px-3 text-right font-mono ${
                      Math.abs(desviacion) < 2 ? 'text-green-400' : 
                      Math.abs(desviacion) < 5 ? 'text-yellow-400' : 'text-red-400'
                    }`}>
                      {desviacion > 0 ? '+' : ''}{desviacion.toFixed(1)}%
                    </td>
                  </tr>
                )
              })}
              <tr className="bg-slate-700/30 font-bold">
                <td className="py-2 px-3 text-white">TOTAL</td>
                <td className="py-2 px-3 text-right font-mono">{metricas.pesoTotal.toFixed(1)}</td>
                <td className="py-2 px-3 text-right font-mono">100%</td>
                <td className="py-2 px-3 text-right">-</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default MetricsPanel
