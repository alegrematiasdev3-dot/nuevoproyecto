function RecommendationsPanel({ metricas }) {
  if (!metricas || !metricas.recomendaciones) {
    return (
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <span className="w-2 h-2 bg-green-500 rounded-full"></span>
          Recomendaciones
        </h3>
        <p className="text-slate-400 text-sm">Coloca el vehículo sobre las básculas para obtener recomendaciones.</p>
      </div>
    )
  }

  const getPriorityColor = (prioridad) => {
    switch (prioridad) {
      case 'alta': return 'border-red-500 bg-red-500/10'
      case 'media': return 'border-yellow-500 bg-yellow-500/10'
      case 'baja': return 'border-blue-500 bg-blue-500/10'
      case 'info': return 'border-green-500 bg-green-500/10'
      default: return 'border-slate-500 bg-slate-500/10'
    }
  }

  const getPriorityIcon = (prioridad) => {
    switch (prioridad) {
      case 'alta': return '🔴'
      case 'media': return '🟡'
      case 'baja': return '🔵'
      case 'info': return '✅'
      default: return '⚪'
    }
  }

  const getTypeIcon = (tipo) => {
    switch (tipo) {
      case 'cruzado': return '✖️'
      case 'lateral': return '↔️'
      case 'eje': return '↕️'
      case 'rueda': return '🎯'
      case 'ok': return '✓'
      default: return '•'
    }
  }

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
        Recomendaciones de Ajuste
      </h3>
      
      {metricas.pesoTotal === 0 ? (
        <div className="text-center py-8">
          <div className="text-4xl mb-3">⚖️</div>
          <p className="text-slate-400">Sin peso detectado</p>
          <p className="text-slate-500 text-sm mt-1">Coloca el vehículo sobre las básculas</p>
        </div>
      ) : (
        <div className="space-y-3">
          {metricas.recomendaciones.map((rec, idx) => (
            <div 
              key={idx}
              className={`rounded-lg p-3 border-l-4 ${getPriorityColor(rec.prioridad)} transition-all hover:scale-[1.02]`}
            >
              <div className="flex items-start gap-3">
                <span className="text-lg">{getPriorityIcon(rec.prioridad)}</span>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs bg-slate-700 px-2 py-0.5 rounded text-slate-300">
                      {getTypeIcon(rec.tipo)} {rec.tipo.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-sm text-slate-200">{rec.mensaje}</p>
                  
                  {rec.ajustes && (
                    <div className="mt-2 grid grid-cols-2 gap-1 text-xs">
                      {rec.ajustes.map((ajuste, ajusteIdx) => (
                        <div 
                          key={ajusteIdx}
                          className={`px-2 py-1 rounded ${
                            ajuste.cambio > 0 
                              ? 'bg-green-500/20 text-green-400' 
                              : 'bg-red-500/20 text-red-400'
                          }`}
                        >
                          {ajuste.rueda}: {ajuste.cambio > 0 ? '+' : ''}{ajuste.cambio.toFixed(1)} kg
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Guía rápida */}
      <div className="mt-6 pt-4 border-t border-slate-700">
        <h4 className="text-sm font-medium text-slate-400 mb-3">Guía de Prioridades</h4>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span>🔴</span>
            <span className="text-slate-400">Alta - Corregir inmediatamente</span>
          </div>
          <div className="flex items-center gap-2">
            <span>🟡</span>
            <span className="text-slate-400">Media - Recomendado ajustar</span>
          </div>
          <div className="flex items-center gap-2">
            <span>🔵</span>
            <span className="text-slate-400">Baja - Ajuste fino</span>
          </div>
          <div className="flex items-center gap-2">
            <span>✅</span>
            <span className="text-slate-400">OK - Sin acción necesaria</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RecommendationsPanel
