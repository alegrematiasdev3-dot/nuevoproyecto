import { useState, useEffect, useCallback } from 'react'
import CarVisualization from './components/CarVisualization'
import WeightDisplay from './components/WeightDisplay'
import SimulatorPanel from './components/SimulatorPanel'
import RecommendationsPanel from './components/RecommendationsPanel'
import MetricsPanel from './components/MetricsPanel'
import ConnectionStatus from './components/ConnectionStatus'

function App() {
  const [connected, setConnected] = useState(false)
  const [ws, setWs] = useState(null)
  const [data, setData] = useState({
    frontLeft: { peso: 0, bateria: 100, conectado: true, id: 'ESP32-FL' },
    frontRight: { peso: 0, bateria: 100, conectado: true, id: 'ESP32-FR' },
    rearLeft: { peso: 0, bateria: 100, conectado: true, id: 'ESP32-RL' },
    rearRight: { peso: 0, bateria: 100, conectado: true, id: 'ESP32-RR' }
  })
  const [metricas, setMetricas] = useState(null)
  const [config, setConfig] = useState({
    pesoObjetivo: 1200,
    tolerancia: 2,
    unidad: 'kg',
    capacidadMaxima: 500
  })
  const [activeTab, setActiveTab] = useState('visual')

  useEffect(() => {
    const websocket = new WebSocket('ws://localhost:3001')
    
    websocket.onopen = () => {
      console.log('Conectado al servidor')
      setConnected(true)
    }
    
    websocket.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data)
        if (msg.data) setData(msg.data)
        if (msg.metricas) setMetricas(msg.metricas)
        if (msg.config) setConfig(msg.config)
      } catch (e) {
        console.error('Error parsing message:', e)
      }
    }
    
    websocket.onclose = () => {
      console.log('Desconectado del servidor')
      setConnected(false)
    }
    
    websocket.onerror = (error) => {
      console.error('WebSocket error:', error)
      setConnected(false)
    }
    
    setWs(websocket)
    
    return () => {
      websocket.close()
    }
  }, [])

  const sendMessage = useCallback((message) => {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(message))
    }
  }, [ws])

  const updatePeso = useCallback((bascula, peso) => {
    sendMessage({ type: 'updatePeso', bascula, peso })
  }, [sendMessage])

  const updateAllPesos = useCallback((pesos) => {
    sendMessage({ type: 'updateAllPesos', pesos })
  }, [sendMessage])

  const tarar = useCallback(() => {
    sendMessage({ type: 'tarar' })
  }, [sendMessage])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      {/* Header */}
      <header className="bg-slate-900/80 backdrop-blur-sm border-b border-slate-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 sm:gap-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-red-600 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 sm:w-8 sm:h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
                </svg>
              </div>
              <div>
                <h1 className="text-lg sm:text-2xl font-bold text-white">Balanza Competición</h1>
                <p className="text-slate-400 text-xs sm:text-sm hidden sm:block">Sistema de Pesaje Inalámbrico</p>
              </div>
            </div>
            <div className="flex items-center gap-2 sm:gap-4">
              <ConnectionStatus connected={connected} />
              <button
                onClick={tarar}
                className="px-2 sm:px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors flex items-center gap-1 sm:gap-2 text-sm sm:text-base"
              >
                <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <span className="hidden sm:inline">Tarar</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-2 sm:px-4 py-4 sm:py-6">
        {/* Tabs */}
        <div className="flex gap-1 sm:gap-2 mb-4 sm:mb-6 overflow-x-auto pb-2">
          {[
            { id: 'visual', label: 'Visual', fullLabel: 'Visualización', icon: '🚗' },
            { id: 'metrics', label: 'Métricas', fullLabel: 'Métricas', icon: '📊' },
            { id: 'simulator', label: 'Simular', fullLabel: 'Simulador', icon: '🎮' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 sm:px-6 py-2 sm:py-3 rounded-lg font-medium transition-all text-sm sm:text-base whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-red-600 text-white shadow-lg shadow-red-600/30'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <span className="mr-1 sm:mr-2">{tab.icon}</span>
              <span className="hidden sm:inline">{tab.fullLabel}</span>
              <span className="sm:hidden">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
          {/* Main Panel */}
          <div className="lg:col-span-2 space-y-4 sm:space-y-6">
            {activeTab === 'visual' && (
              <>
                <CarVisualization data={data} metricas={metricas} />
                <WeightDisplay data={data} metricas={metricas} config={config} />
              </>
            )}
            
            {activeTab === 'metrics' && (
              <MetricsPanel metricas={metricas} config={config} />
            )}
            
            {activeTab === 'simulator' && (
              <SimulatorPanel 
                data={data} 
                updatePeso={updatePeso}
                updateAllPesos={updateAllPesos}
                config={config}
              />
            )}
          </div>

          {/* Side Panel */}
          <div className="space-y-4 sm:space-y-6">
            <RecommendationsPanel metricas={metricas} />
            
            {/* Quick Stats */}
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-4 sm:p-6 border border-slate-700">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                Resumen Rápido
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Peso Total</span>
                  <span className="text-2xl font-bold text-white">
                    {metricas?.pesoTotal?.toFixed(1) || '0.0'} kg
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Balance Cruzado</span>
                  <span className={`font-semibold ${
                    metricas?.cruzado?.diferencia < 2 ? 'text-green-400' : 
                    metricas?.cruzado?.diferencia < 5 ? 'text-yellow-400' : 'text-red-400'
                  }`}>
                    {metricas?.cruzado?.diferencia?.toFixed(1) || '0.0'}%
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Estado</span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    metricas?.balanceado 
                      ? 'bg-green-500/20 text-green-400' 
                      : 'bg-red-500/20 text-red-400'
                  }`}>
                    {metricas?.balanceado ? 'Balanceado' : 'Desbalanceado'}
                  </span>
                </div>
              </div>
            </div>

            {/* ESP32 Status */}
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-4 sm:p-6 border border-slate-700">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
                Estado Básculas
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {Object.entries(data).map(([key, bascula]) => (
                  <div 
                    key={key}
                    className="bg-slate-700/50 rounded-lg p-3 border border-slate-600"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-slate-400">{bascula.id}</span>
                      <span className={`w-2 h-2 rounded-full ${
                        bascula.conectado ? 'bg-green-400' : 'bg-red-400'
                      }`}></span>
                    </div>
                    <div className="text-lg font-bold">{bascula.peso.toFixed(1)} kg</div>
                    <div className="flex items-center gap-1 mt-1">
                      <svg className="w-3 h-3 text-slate-400" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M2 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1H3a1 1 0 01-1-1V4zm6 0a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1H9a1 1 0 01-1-1V4zm7-1a1 1 0 00-1 1v12a1 1 0 001 1h2a1 1 0 001-1V4a1 1 0 00-1-1h-2z" />
                      </svg>
                      <span className="text-xs text-slate-400">{bascula.bateria}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-12 py-6 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 text-center text-slate-500 text-sm">
          <p>Sistema de Balanza Inalámbrica para Competición • Capacidad: 500kg por báscula (2000kg total)</p>
        </div>
      </footer>
    </div>
  )
}

export default App
