import modelUrl from '../../assets/models/mainScene/street.glb';

// Ajusta estos valores tras ver el bounding box real del GLB en tu visor:
// - Si la calle corre en X en vez de -Z, prueba rotation: [0, Math.PI / 2, 0].
// - Si queda corta respecto a z = -122, sube scale o centra z en -60.
export const STREET_SCENE_MODEL_CONFIG = {
  url: modelUrl,
  position: [10, -1.6, -50],
  rotation: [0, 1.5, 0],
  scale: 7,
};