import * as THREE from 'three';

export function createSceneLabelSprite({
                                         title,
                                         subtitle = '',
                                         position = [0, 2.4, 0],
                                         scale = [5.2, 1.7, 1],
                                       }) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 340;
  const ctx = canvas.getContext('2d');
  
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // Placa limpia integrada en escena
  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.25)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(24, 24, canvas.width - 48, canvas.height - 48, 24);
  ctx.fill();
  ctx.stroke();
  
  ctx.fillStyle = '#0f172a';
  ctx.font = '700 54px Inter, system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(title, 64, 62, canvas.width - 128);
  
  if (subtitle) {
    ctx.fillStyle = '#334155';
    ctx.font = '500 30px Inter, system-ui, sans-serif';
    const words = subtitle.split(' ');
    const lines = [];
    let current = '';
    
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > canvas.width - 136) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    
    lines.slice(0, 3).forEach((line, idx) => {
      ctx.fillText(line, 64, 142 + idx * 44);
    });
  }
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  
  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: true,
    depthWrite: false,
  });
  
  const sprite = new THREE.Sprite(material);
  sprite.position.set(position[0], position[1], position[2]);
  sprite.scale.set(scale[0], scale[1], scale[2]);
  
  return {
    sprite,
    dispose: () => {
      texture.dispose();
      material.dispose();
    },
  };
}