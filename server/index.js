import express from 'express';
import { WebSocketServer } from 'ws';
import { createServer } from 'http';

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ server });

// Estado de las 4 básculas (simulando ESP32 con celdas de carga)
let basculaData = {
  frontLeft: { peso: 0, bateria: 100, conectado: true, id: 'ESP32-FL' },
  frontRight: { peso: 0, bateria: 100, conectado: true, id: 'ESP32-FR' },
  rearLeft: { peso: 0, bateria: 100, conectado: true, id: 'ESP32-RL' },
  rearRight: { peso: 0, bateria: 100, conectado: true, id: 'ESP32-RR' }
};

// Configuración del sistema
let config = {
  pesoObjetivo: 1200, // kg total objetivo
  tolerancia: 2, // % de tolerancia para balance
  unidad: 'kg',
  capacidadMaxima: 500 // kg por báscula
};

// Calcular métricas de balance
function calcularMetricas() {
  const { frontLeft, frontRight, rearLeft, rearRight } = basculaData;
  
  const pesoTotal = frontLeft.peso + frontRight.peso + rearLeft.peso + rearRight.peso;
  
  // Pesos por eje
  const ejeDelantero = frontLeft.peso + frontRight.peso;
  const ejeTrasero = rearLeft.peso + rearRight.peso;
  
  // Pesos laterales
  const ladoIzquierdo = frontLeft.peso + rearLeft.peso;
  const ladoDerecho = frontRight.peso + rearRight.peso;
  
  // Peso cruzado (diagonal)
  const cruzadoIzq = frontLeft.peso + rearRight.peso;
  const cruzadoDer = frontRight.peso + rearLeft.peso;
  
  // Porcentajes
  const porcDelantero = pesoTotal > 0 ? (ejeDelantero / pesoTotal * 100) : 0;
  const porcTrasero = pesoTotal > 0 ? (ejeTrasero / pesoTotal * 100) : 0;
  const porcIzquierdo = pesoTotal > 0 ? (ladoIzquierdo / pesoTotal * 100) : 0;
  const porcDerecho = pesoTotal > 0 ? (ladoDerecho / pesoTotal * 100) : 0;
  const porcCruzadoIzq = pesoTotal > 0 ? (cruzadoIzq / pesoTotal * 100) : 0;
  const porcCruzadoDer = pesoTotal > 0 ? (cruzadoDer / pesoTotal * 100) : 0;
  
  // Calcular recomendaciones de ajuste
  const recomendaciones = calcularRecomendaciones(basculaData, pesoTotal);
  
  return {
    ruedas: {
      frontLeft: { peso: frontLeft.peso, porcentaje: pesoTotal > 0 ? (frontLeft.peso / pesoTotal * 100) : 0 },
      frontRight: { peso: frontRight.peso, porcentaje: pesoTotal > 0 ? (frontRight.peso / pesoTotal * 100) : 0 },
      rearLeft: { peso: rearLeft.peso, porcentaje: pesoTotal > 0 ? (rearLeft.peso / pesoTotal * 100) : 0 },
      rearRight: { peso: rearRight.peso, porcentaje: pesoTotal > 0 ? (rearRight.peso / pesoTotal * 100) : 0 }
    },
    ejes: {
      delantero: { peso: ejeDelantero, porcentaje: porcDelantero },
      trasero: { peso: ejeTrasero, porcentaje: porcTrasero }
    },
    laterales: {
      izquierdo: { peso: ladoIzquierdo, porcentaje: porcIzquierdo },
      derecho: { peso: ladoDerecho, porcentaje: porcDerecho }
    },
    cruzado: {
      izquierdo: { peso: cruzadoIzq, porcentaje: porcCruzadoIzq },
      derecho: { peso: cruzadoDer, porcentaje: porcCruzadoDer },
      diferencia: Math.abs(porcCruzadoIzq - porcCruzadoDer)
    },
    pesoTotal,
    balanceado: Math.abs(porcCruzadoIzq - 50) < config.tolerancia,
    recomendaciones
  };
}

// Calcular recomendaciones de plomos
function calcularRecomendaciones(data, pesoTotal) {
  if (pesoTotal === 0) return [];
  
  const recomendaciones = [];
  const pesoIdealPorRueda = pesoTotal / 4;
  const toleranciaKg = pesoIdealPorRueda * (config.tolerancia / 100);
  
  const ruedas = [
    { nombre: 'Delantera Izquierda', key: 'frontLeft', peso: data.frontLeft.peso },
    { nombre: 'Delantera Derecha', key: 'frontRight', peso: data.frontRight.peso },
    { nombre: 'Trasera Izquierda', key: 'rearLeft', peso: data.rearLeft.peso },
    { nombre: 'Trasera Derecha', key: 'rearRight', peso: data.rearRight.peso }
  ];
  
  // Balance cruzado (más importante en competición)
  const cruzadoIzq = data.frontLeft.peso + data.rearRight.peso;
  const cruzadoDer = data.frontRight.peso + data.rearLeft.peso;
  const difCruzado = cruzadoIzq - cruzadoDer;
  
  if (Math.abs(difCruzado) > toleranciaKg * 2) {
    const ajuste = Math.abs(difCruzado) / 2;
    if (difCruzado > 0) {
      recomendaciones.push({
        tipo: 'cruzado',
        mensaje: `Mover ${ajuste.toFixed(1)} kg de diagonal FL-RR a FR-RL`,
        prioridad: 'alta',
        ajustes: [
          { rueda: 'frontLeft', cambio: -ajuste / 2 },
          { rueda: 'rearRight', cambio: -ajuste / 2 },
          { rueda: 'frontRight', cambio: ajuste / 2 },
          { rueda: 'rearLeft', cambio: ajuste / 2 }
        ]
      });
    } else {
      recomendaciones.push({
        tipo: 'cruzado',
        mensaje: `Mover ${ajuste.toFixed(1)} kg de diagonal FR-RL a FL-RR`,
        prioridad: 'alta',
        ajustes: [
          { rueda: 'frontRight', cambio: -ajuste / 2 },
          { rueda: 'rearLeft', cambio: -ajuste / 2 },
          { rueda: 'frontLeft', cambio: ajuste / 2 },
          { rueda: 'rearRight', cambio: ajuste / 2 }
        ]
      });
    }
  }
  
  // Balance lateral
  const ladoIzq = data.frontLeft.peso + data.rearLeft.peso;
  const ladoDer = data.frontRight.peso + data.rearRight.peso;
  const difLateral = ladoIzq - ladoDer;
  
  if (Math.abs(difLateral) > toleranciaKg * 2) {
    const ajuste = Math.abs(difLateral) / 2;
    if (difLateral > 0) {
      recomendaciones.push({
        tipo: 'lateral',
        mensaje: `Agregar ${ajuste.toFixed(1)} kg de lastre al lado derecho`,
        prioridad: 'media'
      });
    } else {
      recomendaciones.push({
        tipo: 'lateral',
        mensaje: `Agregar ${ajuste.toFixed(1)} kg de lastre al lado izquierdo`,
        prioridad: 'media'
      });
    }
  }
  
  // Balance por eje
  const ejeDelantero = data.frontLeft.peso + data.frontRight.peso;
  const ejeTrasero = data.rearLeft.peso + data.rearRight.peso;
  const porcDelantero = (ejeDelantero / pesoTotal) * 100;
  
  // Para autos de competición, típicamente se busca 45-55% adelante
  if (porcDelantero < 40) {
    recomendaciones.push({
      tipo: 'eje',
      mensaje: `Eje delantero muy liviano (${porcDelantero.toFixed(1)}%). Considerar mover peso hacia adelante`,
      prioridad: 'media'
    });
  } else if (porcDelantero > 60) {
    recomendaciones.push({
      tipo: 'eje',
      mensaje: `Eje delantero muy pesado (${porcDelantero.toFixed(1)}%). Considerar mover peso hacia atrás`,
      prioridad: 'media'
    });
  }
  
  // Recomendaciones específicas por rueda
  ruedas.forEach(rueda => {
    const diferencia = rueda.peso - pesoIdealPorRueda;
    if (Math.abs(diferencia) > toleranciaKg) {
      if (diferencia > 0) {
        recomendaciones.push({
          tipo: 'rueda',
          mensaje: `${rueda.nombre}: ${Math.abs(diferencia).toFixed(1)} kg sobre el ideal`,
          prioridad: 'baja'
        });
      } else {
        recomendaciones.push({
          tipo: 'rueda',
          mensaje: `${rueda.nombre}: Agregar ${Math.abs(diferencia).toFixed(1)} kg de lastre`,
          prioridad: 'baja'
        });
      }
    }
  });
  
  if (recomendaciones.length === 0) {
    recomendaciones.push({
      tipo: 'ok',
      mensaje: '✓ El vehículo está correctamente balanceado',
      prioridad: 'info'
    });
  }
  
  return recomendaciones;
}

// WebSocket connections
wss.on('connection', (ws) => {
  console.log('Cliente conectado');
  
  // Enviar estado inicial
  ws.send(JSON.stringify({
    type: 'init',
    data: basculaData,
    metricas: calcularMetricas(),
    config
  }));
  
  ws.on('message', (message) => {
    try {
      const msg = JSON.parse(message);
      
      switch (msg.type) {
        case 'updatePeso':
          // Actualizar peso de una báscula específica
          if (basculaData[msg.bascula]) {
            basculaData[msg.bascula].peso = Math.max(0, Math.min(msg.peso, config.capacidadMaxima));
            broadcast();
          }
          break;
          
        case 'updateAllPesos':
          // Actualizar todos los pesos (para simulación)
          if (msg.pesos) {
            Object.keys(msg.pesos).forEach(key => {
              if (basculaData[key]) {
                basculaData[key].peso = Math.max(0, Math.min(msg.pesos[key], config.capacidadMaxima));
              }
            });
            broadcast();
          }
          break;
          
        case 'tarar':
          // Poner a cero todas las básculas
          Object.keys(basculaData).forEach(key => {
            basculaData[key].peso = 0;
          });
          broadcast();
          break;
          
        case 'updateConfig':
          // Actualizar configuración
          config = { ...config, ...msg.config };
          broadcast();
          break;
          
        case 'simularRuido':
          // Simular pequeñas variaciones (ruido de sensor)
          Object.keys(basculaData).forEach(key => {
            if (basculaData[key].peso > 0) {
              const ruido = (Math.random() - 0.5) * 0.5; // ±0.25 kg
              basculaData[key].peso = Math.max(0, basculaData[key].peso + ruido);
            }
          });
          broadcast();
          break;
      }
    } catch (e) {
      console.error('Error procesando mensaje:', e);
    }
  });
  
  ws.on('close', () => {
    console.log('Cliente desconectado');
  });
});

function broadcast() {
  const message = JSON.stringify({
    type: 'update',
    data: basculaData,
    metricas: calcularMetricas(),
    config,
    timestamp: Date.now()
  });
  
  wss.clients.forEach(client => {
    if (client.readyState === 1) { // WebSocket.OPEN
      client.send(message);
    }
  });
}

const PORT = 3001;
server.listen(PORT, () => {
  console.log(`Servidor WebSocket corriendo en puerto ${PORT}`);
  console.log(`Conectar desde: ws://localhost:${PORT}`);
});
