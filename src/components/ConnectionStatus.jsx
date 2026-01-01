function ConnectionStatus({ connected }) {
  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm ${
      connected 
        ? 'bg-green-500/20 text-green-400 border border-green-500/30' 
        : 'bg-red-500/20 text-red-400 border border-red-500/30'
    }`}>
      <span className={`w-2 h-2 rounded-full ${
        connected ? 'bg-green-400 animate-pulse' : 'bg-red-400'
      }`}></span>
      <span className="font-medium">
        {connected ? 'Conectado' : 'Desconectado'}
      </span>
    </div>
  )
}

export default ConnectionStatus
