# Balanza Competición - Sistema de Pesaje Inalámbrico

Sistema de balanza inalámbrica para autos de competición con visualización en tiempo real.

## Características

- **Visualización 3D del vehículo** con indicadores de peso por rueda
- **Centro de gravedad dinámico** que se mueve según la distribución de peso
- **Métricas completas**:
  - Peso por ruedas (FL, FR, RL, RR)
  - Peso por ejes (delantero/trasero)
  - Peso lateral (izquierdo/derecho)
  - Peso cruzado (diagonales)
- **Recomendaciones automáticas** de ajuste de lastre/plomos
- **Simulador integrado** para pruebas sin hardware

## Arquitectura del Sistema

```
┌─────────────────────────────────────────────────────────────┐
│                    SISTEMA REAL (Futuro)                     │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐        │
│  │ ESP32   │  │ ESP32   │  │ ESP32   │  │ ESP32   │        │
│  │ + HX711 │  │ + HX711 │  │ + HX711 │  │ + HX711 │        │
│  │ + Celda │  │ + Celda │  │ + Celda │  │ + Celda │        │
│  │   FL    │  │   FR    │  │   RL    │  │   RR    │        │
│  └────┬────┘  └────┬────┘  └────┬────┘  └────┬────┘        │
│       │            │            │            │              │
│       └────────────┴─────┬──────┴────────────┘              │
│                          │ WiFi                             │
│                    ┌─────▼─────┐                            │
│                    │  ESP32    │                            │
│                    │ Receptor  │                            │
│                    │ (Modo AP) │                            │
│                    └─────┬─────┘                            │
│                          │ WebSocket                        │
└──────────────────────────┼──────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────┐
│                    CLIENTE WEB                               │
│  ┌─────────────────────────────────────────────────────┐    │
│  │  React + Vite + TailwindCSS                         │    │
│  │  - Visualización del vehículo                       │    │
│  │  - Métricas en tiempo real                          │    │
│  │  - Recomendaciones de ajuste                        │    │
│  │  - Simulador de pruebas                             │    │
│  └─────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

## Instalación

```bash
# Clonar o navegar al directorio del proyecto
cd ald

# Instalar dependencias
npm install

# Iniciar en modo desarrollo (servidor + cliente)
npm run dev
```

El sistema estará disponible en:
- **Frontend**: http://localhost:3000
- **WebSocket Server**: ws://localhost:3001

## Uso

### Pestaña Visualización
- Vista del auto con indicadores de peso en cada rueda
- Centro de gravedad dinámico (CG)
- Colores indicando estado de balance:
  - 🟢 Verde: Balanceado
  - 🟡 Amarillo: Advertencia
  - 🔴 Rojo: Desbalanceado

### Pestaña Métricas
- Gauges con métricas principales
- Comparación de ejes y laterales
- Análisis detallado de peso cruzado
- Tabla de datos completa

### Pestaña Simulador
- Control manual de peso por rueda (sliders)
- Presets predefinidos para pruebas
- Información del sistema

### Panel de Recomendaciones
- Sugerencias automáticas de ajuste
- Prioridades: Alta, Media, Baja
- Tipos: Cruzado, Lateral, Eje, Rueda

## Especificaciones Técnicas

| Parámetro | Valor |
|-----------|-------|
| Capacidad por báscula | 500 kg |
| Capacidad total | 2000 kg |
| Tolerancia de balance | ±2% |
| Precisión | 0.1 kg |

## Estructura del Proyecto

```
ald/
├── server/
│   └── index.js          # Servidor WebSocket
├── src/
│   ├── components/
│   │   ├── CarVisualization.jsx
│   │   ├── ConnectionStatus.jsx
│   │   ├── MetricsPanel.jsx
│   │   ├── RecommendationsPanel.jsx
│   │   ├── SimulatorPanel.jsx
│   │   └── WeightDisplay.jsx
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

## Despliegue en Netlify (Segunda Etapa)

1. Crear repositorio en GitHub
2. Conectar con Netlify
3. Configurar build command: `npm run build`
4. Configurar publish directory: `dist`

**Nota**: Para producción, el servidor WebSocket deberá desplegarse por separado (ej: Railway, Render, o servidor propio).

## Licencia

MIT
