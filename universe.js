
import * as THREE from
"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

const container = document.getElementById("space-universe");

if (container) {

  const scene = new THREE.Scene();

  scene.background = new THREE.Color("#02040c");

  scene.fog = new THREE.FogExp2("#02040c", 0.012);

  const camera = new THREE.PerspectiveCamera(
    60,
    container.clientWidth / container.clientHeight,
    0.1,
    1000
  );

  camera.position.set(0, 0, 12);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true
  });

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
  );

  renderer.setSize(
    container.clientWidth,
    container.clientHeight
  );

  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.5;

  container.appendChild(renderer.domElement);

  // LIGHTS
  const ambient = new THREE.AmbientLight(
    0xffffff, 1.5
  );

  scene.add(ambient);

  const blueLight = new THREE.PointLight(
    0x00ccff, 120, 100
  );

  blueLight.position.set(5, 4, 8);
  scene.add(blueLight);

  const purpleLight = new THREE.PointLight(
    0x792cff, 100, 100
  );

  purpleLight.position.set(-5, -3, 5);
  scene.add(purpleLight);

  // MAIN PLANET
  const planetGeometry = new THREE.SphereGeometry(
    2.2, 96, 96
  );

  const planetMaterial = new THREE.MeshStandardMaterial({
    color: 0x0757a8,
    metalness: 0.65,
    roughness: 0.28,
    emissive: 0x001b55,
    emissiveIntensity: 0.7
  });

  const planet = new THREE.Mesh(
    planetGeometry,
    planetMaterial
  );

  scene.add(planet);

  // PLANET GLOW
  const glowGeometry = new THREE.SphereGeometry(
    2.35, 64, 64
  );

  const glowMaterial = new THREE.MeshBasicMaterial({
    color: 0x008cff,
    transparent: true,
    opacity: 0.12,
    side: THREE.BackSide
  });

  const glow = new THREE.Mesh(
    glowGeometry,
    glowMaterial
  );

  planet.add(glow);

  // PLANET RINGS
  const ringGeometry = new THREE.RingGeometry(
    2.8, 3.4, 128
  );

  const ringMaterial = new THREE.MeshBasicMaterial({
    color: 0x00d9ff,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.75
  });

  const ring = new THREE.Mesh(
    ringGeometry,
    ringMaterial
  );

  ring.rotation.x = 1.15;
  ring.rotation.y = 0.2;

  scene.add(ring);

  // STARS
  const starCount = 2500;

  const starPositions = new Float32Array(
    starCount * 3
  );

  for (let i = 0; i < starCount * 3; i++) {
    starPositions[i] =
      (Math.random() - 0.5) * 100;
  }

  const starGeometry = new THREE.BufferGeometry();

  starGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(starPositions, 3)
  );

  const starMaterial = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.055,
    transparent: true,
    opacity: 0.9
  });

  const stars = new THREE.Points(
    starGeometry,
    starMaterial
  );

  scene.add(stars);

  // SMALL ORBITING PLANET
  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(0.38, 32, 32),
    new THREE.MeshStandardMaterial({
      color: 0x8c5bff,
      emissive: 0x321077,
      emissiveIntensity: 1.2,
      metalness: 0.5,
      roughness: 0.3
    })
  );

  scene.add(moon);

  // ANIMATION
  const clock = new THREE.Clock();

  function animate() {

    requestAnimationFrame(animate);

    const time = clock.getElapsedTime();

    planet.rotation.y += 0.002;
    planet.rotation.x = Math.sin(time * 0.15) * 0.08;

    ring.rotation.z += 0.0015;

    stars.rotation.y += 0.0002;
    stars.rotation.x += 0.0001;

    moon.position.set(
      Math.cos(time * 0.5) * 4,
      Math.sin(time * 0.5) * 1.5,
      Math.sin(time * 0.5) * 2
    );

    renderer.render(scene, camera);
  }

  animate();

  // RESPONSIVE
  window.addEventListener("resize", () => {

    const width = container.clientWidth;
    const height = container.clientHeight;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);

  });

}
