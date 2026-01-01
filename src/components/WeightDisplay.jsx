function WeightDisplay({ data, metricas, config }) {
  if (!metricas) return null

  const sections = [
    {
      title: 'Por Ruedas',
      icon: '🎯',
      items: [
        { label: 'Delantera Izq (FL)', value: metricas.ruedas.frontLeft.peso, percent: metricas.ruedas.frontLeft.porcentaje },
        { label: 'Delantera Der (FR)', value: metricas.ruedas.frontRight.peso, percent: metricas.ruedas.frontRight.porcentaje },
        { label: 'Trasera Izq (RL)', value: metricas.ruedas.rearLeft.peso, percent: metricas.ruedas.rearLeft.porcentaje },
        { label: 'Trasera Der (RR)', value: metricas.ruedas.rearRight.peso, percent: metricas.ruedas.rearRight.porcentaje }
      ]
    },
    {
      title: 'Por Ejes',
      icon: '↔️',
      items: [
        { label: 'Eje Delantero', value: metricas.ejes.delantero.peso, percent: metricas.ejes.delantero.porcentaje },
        { label: 'Eje Trasero', value: metricas.ejes.trasero.peso, percent: metricas.ejes.trasero.porcentaje }
      ]
    },
    {
      title: 'Por Laterales',
      icon: '↕️',
      items: [
        { label: 'Lado Izquierdo', value: metricas.laterales.izquierdo.peso, percent: metricas.laterales.izquierdo.porcentaje },
        { label: 'Lado Derecho', value: metricas.laterales.derecho.peso, percent: metricas.laterales.derecho.porcentaje }
      ]
    },
    {
      title: 'Peso Cruzado',
      icon: '✖️',
      items: [
        { label: 'Diagonal FL + RR', value: metricas.cruzado.izquierdo.peso, percent: metricas.cruzado.izquierdo.porcentaje },
        { label: 'Diagonal FR + RL', value: metricas.cruzado.derecho.peso, percent: metricas.cruzado.derecho.porcentaje }
      ],
      extra: {
        label: 'Diferencia',
        value: metricas.cruzado.diferencia,
        isPercent: true,
        highlight: metricas.cruzado.diferencia > config.tolerancia
      }
    }
  ]

  const getBarColor = (percent, ideal = 25) => {
    const diff = Math.abs(percent - ideal)
    if (diff < 2) return 'bg-green-500'
    if (diff < 5) return 'bg-yellow-500'
    return 'bg-red-500'
  }

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-3 sm:p-6 border border-slate-700">
      <h2 className="text-lg sm:text-xl font-semibold mb-4 sm:mb-6 flex items-center gap-2">
        <span className="w-3 h-3 bg-blue-500 rounded-full"></span>
        Distribución de Peso
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-6">
        {sections.map((section, idx) => (
          <div key={idx} className="bg-slate-900/50 rounded-lg p-3 sm:p-4">
            <h3 className="text-xs sm:text-sm font-medium text-slate-300 mb-3 sm:mb-4 flex items-center gap-2">
              <span>{section.icon}</span>
              {section.title}
            </h3>
            
            <div className="space-y-3">
              {section.items.map((item, itemIdx) => {
                const idealPercent = section.items.length === 4 ? 25 : 50
                const barColor = getBarColor(item.percent, idealPercent)
                
                return (
                  <div key={itemIdx}>
                    <div className="flex justify-between text-xs sm:text-sm mb-1">
                      <span className="text-slate-400">{item.label}</span>
                      <span className="font-medium">
                        {item.value.toFixed(1)} kg 
                        <span className="text-slate-500 ml-1 hidden sm:inline">({item.percent.toFixed(1)}%)</span>
                      </span>
                    </div>
                    <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${barColor} transition-all duration-500 ease-out`}
                        style={{ width: `${Math.min(item.percent * (100 / idealPercent) / 2, 100)}%` }}
                      />
                    </div>
                  </div>
                )
              })}
              
              {section.extra && (
                <div className={`mt-4 pt-3 border-t border-slate-700 flex justify-between items-center ${
                  section.extra.highlight ? 'text-red-400' : 'text-green-400'
                }`}>
                  <span className="text-sm">{section.extra.label}</span>
                  <span className="font-bold text-lg">
                    {section.extra.value.toFixed(1)}{section.extra.isPercent ? '%' : ' kg'}
                  </span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Total */}
      <div className="mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-slate-700">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <span className="text-slate-400 text-sm">Peso Total</span>
            <div className="text-2xl sm:text-3xl font-bold text-white mt-1">
              {metricas.pesoTotal.toFixed(1)} <span className="text-base sm:text-lg text-slate-400">kg</span>
            </div>
          </div>
          <div className={`px-3 sm:px-4 py-2 rounded-lg ${
            metricas.balanceado 
              ? 'bg-green-500/20 border border-green-500/50' 
              : 'bg-red-500/20 border border-red-500/50'
          }`}>
            <div className="text-xs sm:text-sm text-slate-400">Estado</div>
            <div className={`font-bold text-sm sm:text-base ${metricas.balanceado ? 'text-green-400' : 'text-red-400'}`}>
              {metricas.balanceado ? '✓ BALANCEADO' : '✗ DESBALANCEADO'}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default WeightDisplay
