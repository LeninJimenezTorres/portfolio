export const CAMERA_FOV = 42;
export const CAMERA_NEAR = 0.1;
export const CAMERA_FAR = 300;

// Umbral de scroll para lanzar el salto a la siguiente/anterior parada
export const SCROLL_TRIGGER_THRESHOLD = 110;
export const SCROLL_ACCUMULATOR_DECAY = 0.85;
export const TOUR_LOCK_BUFFER_MS = 180;

// Curva de movimiento controlado: arranca suave y acelera hacia el final
export const TOUR_MOVE_DURATION_SEC = 1.05;
export const TOUR_MOVE_EASE = 'power3.inOut';
export const TOUR_ACCEL_CURVE = (t) => t * t * (0.35 + 0.65 * t);

// Micro-rotación con mouse en el punto donde se detiene la cámara
export const MOUSE_LOOK_MAX_YAW_RAD = 0.16;
export const MOUSE_LOOK_MAX_PITCH_RAD = 0.1;
export const MOUSE_LOOK_SMOOTHING = 0.08;

// Camino / guía visual en el fondo
export const PATH_LINE_COLOR = 0x111827;
export const PATH_LINE_OPACITY = 0.22;
export const GRID_COLOR_MAIN = 0x94a3b8;
export const GRID_COLOR_SUB = 0xe2e8f0;

export const TOUR_STOPS = [
  {
    id: 'me',
    modelKey: 'me',
    cameraPos: [0, 1.4, 7.5],
    lookAt: [-1, 0.8, 0],
    durationSec: 1.0,
  },
  {
    id: 'developing',
    modelKey: 'developing',
    cameraPos: [24.5, 1.6, -16.5],
    lookAt: [4.5, 0.9, -13],
    durationSec: 0.95,
  },
  {
    id: 'products',
    modelKey: 'products',
    cameraPos: [-3.5, 1.5, -19.5],
    lookAt: [-4, 0.9, -26],
    durationSec: 0.95,
  },
  {
    id: 'backend',
    modelKey: 'backend',
    cameraPos: [20.5, 1.0, -45.5],
    lookAt: [2.5, 1.2, -41],
    durationSec: 1.15,
  },
  {
    id: 'server_rack',
    modelKey: 'server_rack',
    cameraPos: [-4.0, 0, -49.5],
    lookAt: [-4.0, 0.1, -50],
    durationSec: 1.05,
  },
  {
    id: 'cloud_service',
    modelKey: 'cloud_service',
    cameraPos: [14.2, 1.2, -69.5],
    lookAt: [17.2, 1.0, -74],
    durationSec: 1.05,
  },
  {
    id: 'bots',
    modelKey: 'bots',
    cameraPos: [-3.2, 1.6, -83.5],
    lookAt: [-3.2, 0.9, -90],
    durationSec: 1.0,
  },
  {
    id: 'ai_agent',
    modelKey: 'ai_agent',
    cameraPos: [13.6, 0.0, -99.5],
    lookAt: [13.6, 1.6, -108.6],
    durationSec: 1.0,
  },
  {
    id: 'ai_systems',
    modelKey: 'ai_systems',
    cameraPos: [-1, 2.0, -140.5],
    lookAt: [-1, 1.0, -152],
    durationSec: 1.1,
  },
];