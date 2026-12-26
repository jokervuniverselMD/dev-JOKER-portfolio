let rendererEchecs=null,sceneEchecs=null,rotationFrame=0;
window.Echecs3D = {
  dessiner(container, board, selected, targets, click, flipped) {
    const T = window.THREE;
    if (!T) throw new Error('Three.js n’est pas chargé.');
    if (rotationFrame) cancelAnimationFrame(rotationFrame);
    const width = 640, height = 640;
    if (!rendererEchecs || rendererEchecs.domElement.parentElement !== container) {
      if (rendererEchecs) {
        rendererEchecs.dispose();
        rendererEchecs.forceContextLoss();
      }
      rendererEchecs = new T.WebGLRenderer({ antialias: true, alpha: false });
      rendererEchecs.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      rendererEchecs.setSize(width, height);
      rendererEchecs.shadowMap.enabled = true;
      rendererEchecs.domElement.classList.add('canvas-echecs-premium');
      rendererEchecs.domElement.style.width = 'min(96vw, 640px)';
      rendererEchecs.domElement.style.height = 'auto';
      rendererEchecs.domElement.setAttribute('aria-label', 'Plateau d’échecs en 3D');
      rendererEchecs.domElement.setAttribute('role', 'img');
      rendererEchecs.domElement.__threeRenderer = rendererEchecs;
      container.replaceChildren(rendererEchecs.domElement);
    }
    if (sceneEchecs) {
      const geometries = new Set(), materials = new Set();
      sceneEchecs.traverse(object => {
        if (object.geometry) geometries.add(object.geometry);
        if (object.material) (Array.isArray(object.material) ? object.material : [object.material]).forEach(material => materials.add(material));
      });
      geometries.forEach(geometry => geometry.dispose());
      materials.forEach(material => material.dispose());
    }
    const scene = new T.Scene();
    sceneEchecs = scene;
    scene.background = new T.Color('#0b0d11');
    scene.add(new T.HemisphereLight('#e8edf5', '#262a31', 1.2));
    const light = new T.DirectionalLight('#f2f4f7', 1.7);
    light.position.set(-5, 10, 7);
    scene.add(light);
    const plateau = new T.Group();
    scene.add(plateau);

    const camera = new T.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(8, 11, 12);
    camera.lookAt(0, 0, 0);
    const wood = new T.MeshStandardMaterial({ color: '#171a1f', roughness: 0.68 });
    const pale = new T.MeshStandardMaterial({ color: '#4c515a', roughness: 0.62 });
    const dark = new T.MeshStandardMaterial({ color: '#202329', roughness: 0.7 });
    const picked = new T.MeshStandardMaterial({ color: '#c7a45e', roughness: 0.55 });
    const move = new T.MeshStandardMaterial({ color: '#567666', roughness: 0.5 });
    const white = new T.MeshStandardMaterial({ color: '#d5d9df', roughness: 0.3, metalness: 0.2 });
    const black = new T.MeshStandardMaterial({ color: '#080a0d', roughness: 0.28, metalness: 0.25 });
    const raycaster = new T.Raycaster(), pointer = new T.Vector2(), squares = [];

    const base = new T.Mesh(new T.BoxGeometry(8.35, 0.36, 8.35), wood);
    base.position.y = -0.22;
    base.receiveShadow = true;
    plateau.add(base);

    board.forEach((row, r) => row.forEach((piece, c) => {
      const file = flipped ? 7 - c : c;
      const rank = flipped ? 7 - r : r;
      const square = 'abcdefgh'[file] + (8 - rank);
      const tile = new T.Mesh(new T.BoxGeometry(1, 0.12, 1),
        square === selected ? picked : targets.includes(square) ? move : (r + c) % 2 ? dark : pale);
      tile.position.set(c - 3.5, 0.025, r - 3.5);
      tile.userData.square = square;
      tile.receiveShadow = true;
      plateau.add(tile);
      squares.push(tile);

      if (!piece) return;
      const material = piece.color === 'w' ? white : black;
      const x = c - 3.5, z = r - 3.5;
      const add = (geometry, y, scale = [1, 1, 1]) => {
        const mesh = new T.Mesh(geometry, material);
        mesh.position.set(x, y, z);
        mesh.scale.set(...scale);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        plateau.add(mesh);
      };
      add(new T.CylinderGeometry(0.25, 0.34, 0.12, 24), 0.15);
      add(new T.CylinderGeometry(0.14, 0.23, 0.34, 20), 0.36);
      add(new T.SphereGeometry(0.16, 20, 14), 0.62);
      if (piece.type === 'q' || piece.type === 'k') {
        add(new T.CylinderGeometry(0.12, 0.16, 0.16, 20), 0.77);
        add(new T.SphereGeometry(piece.type === 'k' ? 0.11 : 0.14, 16, 12), 0.91);
      } else if (piece.type === 'r') {
        add(new T.BoxGeometry(0.28, 0.18, 0.28), 0.75);
      } else if (piece.type === 'b' || piece.type === 'n') {
        add(new T.SphereGeometry(0.12, 16, 12), 0.78, [0.8, 1.6, 0.8]);
      }
    }));

    let previousFrame = 0;
    const tourner = time => {
      if (rendererEchecs.domElement.parentElement !== container) return;
      if (previousFrame) plateau.rotation.y += Math.min(time - previousFrame, 50) * 0.00012;
      previousFrame = time;
      rendererEchecs.render(scene, camera);
      rotationFrame = requestAnimationFrame(tourner);
    };
    rotationFrame = requestAnimationFrame(tourner);
    rendererEchecs.domElement.onclick = event => {
      const rect = rendererEchecs.domElement.getBoundingClientRect();
      pointer.set((event.clientX - rect.left) / rect.width * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(squares).find(item => item.object.userData.square);
      if (hit) click(hit.object.userData.square);
    };
  }
};
