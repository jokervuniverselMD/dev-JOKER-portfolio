(() => {
  const T = window.THREE;
  const $ = id => document.getElementById(id);
  const scale = 1 / 33.333;
  const palette = ['#9b6045', '#d39a72', '#f0c7a0', '#70452f', '#b87a55', '#e1ad7c'];
  const hairs = ['#211b1a', '#31241e', '#4b3224', '#171719'];
  const materials = new Map(), geometries = new Map();
  const selectHome = $('equipe1'), selectAway = $('equipe2');
  let renderer, scene, camera, game, models = [], ball, animationFrame = 0;
  let running = false, joystickId = null, joy = { x: 0, y: 0 }, previous = 0, lastMessage = -1, shotStart = 0;

  EQUIPES.forEach(([name, color, rating], index) => {
    const option = document.createElement('option');
    option.value = index;
    option.textContent = `${name} · ${rating}`;
    selectHome.append(option.cloneNode(true));
    selectAway.append(option);
  });
  selectHome.value = '1';
  selectAway.value = '0';

  function material(color, roughness = .72) {
    const key = `${color}:${roughness}`;
    if (!materials.has(key)) materials.set(key, new T.MeshStandardMaterial({ color, roughness }));
    return materials.get(key);
  }
  function geometry(key, create) {
    if (!geometries.has(key)) geometries.set(key, create());
    return geometries.get(key);
  }
  function addMesh(parent, geo, mat, x, y, z) {
    const mesh = new T.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
  function box(parent, w, h, d, color, x, y, z) {
    return addMesh(parent, geometry(`box:${w}:${h}:${d}`, () => new T.BoxGeometry(w, h, d)),
      material(color), x, y, z);
  }
  function segment(parent, a, b, radius, mat) {
    const start = new T.Vector3(...a), end = new T.Vector3(...b), direction = end.clone().sub(start);
    const mesh = addMesh(parent, geometry(`limb:${radius}`, () => new T.CylinderGeometry(radius * .82, radius, 1, 10)),
      mat, ...(start.clone().add(end).multiplyScalar(.5).toArray()));
    mesh.scale.y = direction.length();
    mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), direction.normalize());
    return mesh;
  }
  function line(points, color = '#ecf4e9') {
    const geo = new T.BufferGeometry().setFromPoints(points.map(([x, y, z]) => new T.Vector3(x, y, z)));
    scene.add(new T.Line(geo, new T.LineBasicMaterial({ color })));
  }
  function makeFace(parent, index, team) {
    const skin = material(palette[(index * 3 + team * 2) % palette.length]);
    const hair = material(hairs[(index + team) % hairs.length]);
    const sphere = geometry('faceSphere', () => new T.SphereGeometry(1, 18, 14));
    const head = addMesh(parent, sphere, skin, 0, 1.63, 0);
    head.scale.set(.18, .22, .18);
    for (const side of [-1, 1]) {
      const ear = addMesh(parent, geometry('ear', () => new T.SphereGeometry(.045, 10, 8)), skin, side * .17, 1.64, 0);
      ear.scale.set(.8, 1, .7);
      addMesh(parent, geometry('eye', () => new T.SphereGeometry(.027, 10, 8)), material('#fffdf6'),
        side * .067, 1.68, .151);
      addMesh(parent, geometry('pupil', () => new T.SphereGeometry(.013, 8, 6)), material('#191817'),
        side * .067, 1.68, .176);
    }
    const nose = addMesh(parent, geometry('nose', () => new T.SphereGeometry(.04, 10, 8)), skin, 0, 1.62, .19);
    nose.scale.set(.65, .75, 1.25);
    box(parent, .09, .018, .015, '#633d35', 0, 1.555, .175);
    const cap = addMesh(parent, sphere, hair, 0, 1.78, -.006);
    cap.scale.set(.182, .095, .18);
  }
  function makePlayer(team, index, name, kitColor) {
    const root = new T.Group();
    const kit = material(kitColor, .58);
    const shortColor = new T.Color(kitColor).multiplyScalar(.48).getStyle();
    const shorts = material(shortColor, .66);
    const socks = material(team === 0 ? '#f4f2e9' : kitColor);
    const shoe = material('#171a18', .88);
    const shirt = addMesh(root, geometry('shirt', () => new T.CylinderGeometry(.22, .3, .62, 16)), kit, 0, 1.08, 0);
    shirt.scale.set(1, 1, .84);
    addMesh(root, geometry('shorts', () => new T.CylinderGeometry(.29, .27, .27, 14)), shorts, 0, .63, 0);
    makeFace(root, index, team);
    addMesh(root, geometry('neck', () => new T.CylinderGeometry(.065, .08, .13, 10)), material(palette[(index * 3 + team * 2) % palette.length]), 0, 1.42, 0);
    segment(root, [-.23, 1.31, 0], [-.36, .91, .015], .075, kit);
    segment(root, [.23, 1.31, 0], [.36, .91, .015], .075, kit);
    addMesh(root, geometry('hand', () => new T.SphereGeometry(.07, 10, 8)), material(palette[(index * 3 + team * 2) % palette.length]), -.36, .87, .02);
    addMesh(root, geometry('hand', () => new T.SphereGeometry(.07, 10, 8)), material(palette[(index * 3 + team * 2) % palette.length]), .36, .87, .02);
    segment(root, [-.13, .51, 0], [-.14, .2, 0], .075, shorts);
    segment(root, [.13, .51, 0], [.14, .2, 0], .075, shorts);
    segment(root, [-.14, .2, 0], [-.15, .08, 0], .052, socks);
    segment(root, [.14, .2, 0], [.15, .08, 0], .052, socks);
    box(root, .16, .085, .3, shoe, -.15, .045, .055);
    box(root, .16, .085, .3, shoe, .15, .045, .055);
    box(root, .055, .11, .025, team === 0 ? '#f8e278' : '#dce8cf', 0, 1.12, .253);
    const number = document.createElement('canvas');
    number.width = number.height = 64;
    const ctx = number.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 45px system-ui';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(index + 1), 32, 34);
    const badge = new T.Mesh(new T.PlaneGeometry(.17, .17),
      new T.MeshBasicMaterial({ map: new T.CanvasTexture(number), transparent: true, side: T.DoubleSide }));
    badge.position.set(0, 1.08, .255);
    root.add(badge);
    const ring = new T.Mesh(geometry('selectionRing', () => new T.TorusGeometry(.32, .025, 6, 32)),
      material('#ffe36e', .4));
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = .035;
    root.add(ring);
    ring.visible = false;
    root.userData = { name, team, ring };
    scene.add(root);
    return root;
  }
  function createPitch() {
    scene.background = new T.Color('#81a9b7');
    scene.add(new T.HemisphereLight('#e8f5ff', '#213425', 1.45));
    const sun = new T.DirectionalLight('#fff3d6', 2);
    sun.position.set(-7, 16, 10);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    scene.add(sun);
    const grass = addMesh(scene, new T.PlaneGeometry(12, 18), material('#277941'), 0, -.08, 0);
    grass.rotation.x = -Math.PI / 2;
    grass.receiveShadow = true;
    for (let i = 0; i < 9; i++) {
      const stripe = addMesh(scene, new T.PlaneGeometry(12, 2), material(i % 2 ? '#2a8044' : '#24723c'), 0, -.065, -8 + i * 2);
      stripe.rotation.x = -Math.PI / 2;
    }
    const z1 = -9, z2 = 9, white = '#edf3e9';
    line([[-6, .025, z1], [6, .025, z1], [6, .025, z2], [-6, .025, z2], [-6, .025, z1]]);
    line([[-6, .025, 0], [6, .025, 0]]);
    const circle = new T.Mesh(geometry('centerCircle', () => new T.TorusGeometry(1.5, .025, 6, 64)), material(white));
    circle.rotation.x = Math.PI / 2;
    circle.position.y = .03;
    scene.add(circle);
    for (const end of [-1, 1]) {
      const z = end * 9;
      line([[-3.7, .03, z], [3.7, .03, z], [3.7, .03, z - end * 2.1], [-3.7, .03, z - end * 2.1], [-3.7, .03, z]]);
      line([[-1.8, .03, z], [1.8, .03, z], [1.8, .03, z - end * .9], [-1.8, .03, z - end * .9]]);
      box(scene, .09, 1.15, .09, '#f7f5ed', -1.25, .575, z);
      box(scene, .09, 1.15, .09, '#f7f5ed', 1.25, .575, z);
      box(scene, 2.55, .09, .09, '#f7f5ed', 0, 1.15, z);
      for (let i = 0; i < 5; i++) {
        const x = -.95 + i * .475;
        line([[x, .05, z], [x * .9, 1.1, z - end * .8]], '#dce7df');
      }
      line([[-1.2, .4, z - end * .8], [1.2, .4, z - end * .8]], '#dce7df');
      line([[-1.2, .8, z - end * .8], [1.2, .8, z - end * .8]], '#dce7df');
    }
    line([[0, .025, -9], [0, .025, 9]]);
  }
  function initScene() {
    if (!T || !T.WebGLRenderer) throw new Error('WebGL n’est pas disponible sur cet appareil.');
    scene = new T.Scene();
    camera = new T.PerspectiveCamera(48, 1, .1, 100);
    camera.position.set(0, 20, 23);
    camera.lookAt(0, 0, 0);
    renderer = new T.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    $('terrain').replaceChildren(renderer.domElement);
    createPitch();
    ball = new T.Group();
    const whiteBall = new T.MeshStandardMaterial({ color: '#f7f7f2', roughness: .4 });
    const darkBall = material('#20252a', .7);
    addMesh(ball, geometry('football', () => new T.SphereGeometry(.23, 24, 18)), whiteBall, 0, 0, 0);
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 2 / 5;
      const patch = addMesh(ball, geometry('ballPatch', () => new T.CircleGeometry(.065, 5)), darkBall,
        Math.cos(a) * .17, Math.sin(a) * .13, .14);
      patch.lookAt(new T.Vector3(Math.cos(a) * .3, Math.sin(a) * .3, .4));
    }
    scene.add(ball);
    window.addEventListener('resize', resize);
    resize();
  }
  function resize() {
    if (!renderer) return;
    const width = Math.max(320, $('terrain').clientWidth);
    const height = width * .625;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  function placePlayers(teams) {
    models.forEach(model => scene.remove(model));
    models = [];
    for (let team = 0; team < 2; team++) {
      const color = teams[team][1];
      const names = teams[team][3].split(',');
      for (let index = 0; index < 11; index++) {
        const kit = index === 0 ? (team ? '#44c1ff' : '#ffcf45') : color;
        models.push(makePlayer(team, index, names[index], kit));
      }
    }
  }
  function start() {
    try {
      if (!renderer) initScene();
      const home = Number(selectHome.value), away = Number(selectAway.value);
      if (home === away) {
        $('message').textContent = 'Choisis deux clubs différents.';
        return;
      }
      game = creerMatch({ eq: [home, away], duree: Number($('duree').value), duo: false,
        niveau: 2, formes: ['4-3-3', '4-3-3'] });
      placePlayers(game.eq);
      $('choix').hidden = true;
      $('tableau').hidden = false;
      $('terrain').hidden = false;
      $('controles').hidden = false;
      $('fin').hidden = true;
      $('nom1').textContent = game.eq[0][0];
      $('nom2').textContent = game.eq[1][0];
      lastMessage = -1;
      previous = performance.now();
      refresh(game.vue());
      resize();
      if (!animationFrame) animationFrame = requestAnimationFrame(render);
    } catch (error) {
      console.error('Impossible de démarrer le match de football.', error);
      $('message').textContent = error.message || 'Le match n’a pas pu démarrer.';
    }
  }
  function refresh(view) {
    $('score1').textContent = view.s[0];
    $('score2').textContent = view.s[1];
    $('minute').textContent = `${view.m}′`;
    if (view.n !== lastMessage && view.msg) {
      $('message').textContent = view.msg;
      lastMessage = view.n;
    }
    const selection = view.c[0];
    view.p.forEach((player, index) => {
      const model = models[index];
      if (!model) return;
      model.visible = !player[4];
      model.position.set((player[0] - 200) * scale, 0, (player[1] - 300) * scale);
      model.rotation.y = index < 11 ? Math.PI : 0;
      model.userData.ring.visible = index === selection;
    });
    ball.position.set((view.b[0] - 200) * scale, .24, (view.b[1] - 300) * scale);
    if (view.fini) finish(view);
  }
  function finish(view) {
    game = null;
    $('controles').hidden = true;
    $('resultat').textContent = `${view.s[0]} – ${view.s[1]}`;
    $('bilan').textContent = `${$('nom1').textContent} contre ${$('nom2').textContent} · ${view.stats.tirs[0]} tirs à ${view.stats.tirs[1]}.`;
    $('fin').hidden = false;
  }
  function render(time) {
    animationFrame = 0;
    if (!game || !renderer) return;
    const dt = Math.min(.05, (time - previous) / 1000 || 0);
    previous = time;
    game.etape(dt);
    refresh(game.vue());
    if (ball) ball.rotation.set(time * .0013, time * .0018, time * .001);
    if (renderer && scene && camera) renderer.render(scene, camera);
    if (game) animationFrame = requestAnimationFrame(render);
  }
  function sendMove() {
    if (game) game.commande(0, { x: joy.x, y: joy.y, s: running });
  }

  $('lancer').onclick = start;
  $('rejouer').onclick = () => {
    $('fin').hidden = true;
    $('choix').hidden = false;
    $('tableau').hidden = true;
    $('terrain').hidden = true;
    $('message').textContent = 'Choisis les équipes pour le prochain match.';
  };
  const stick = $('joystick'), thumb = $('pouce');
  function moveStick(event) {
    const rect = stick.getBoundingClientRect();
    const radius = rect.width * .35;
    const dx = event.clientX - rect.left - rect.width / 2;
    const dy = event.clientY - rect.top - rect.height / 2;
    const length = Math.hypot(dx, dy) || 1, factor = Math.min(1, radius / length);
    joy = { x: dx / radius * factor, y: dy / radius * factor };
    thumb.style.transform = `translate(calc(-50% + ${joy.x * radius}px),calc(-50% + ${joy.y * radius}px))`;
    sendMove();
  }
  stick.onpointerdown = event => {
    joystickId = event.pointerId;
    stick.setPointerCapture(joystickId);
    moveStick(event);
  };
  stick.onpointermove = event => { if (event.pointerId === joystickId) moveStick(event); };
  function releaseStick() {
    joystickId = null;
    joy = { x: 0, y: 0 };
    thumb.style.transform = 'translate(-50%,-50%)';
    sendMove();
  }
  stick.onpointerup = stick.onpointercancel = releaseStick;
  const advance = $('avance');
  advance.onpointerdown = event => {
    event.preventDefault();
    advance.setPointerCapture(event.pointerId);
    running = true;
    if (!joy.x && !joy.y) joy.y = -1;
    advance.classList.add('actif');
    sendMove();
  };
  function stopAdvance() {
    running = false;
    advance.classList.remove('actif');
    if (joystickId === null) joy = { x: 0, y: 0 };
    sendMove();
  }
  advance.onpointerup = advance.onpointercancel = advance.onlostpointercapture = stopAdvance;
  $('passe').onclick = () => game?.commande(0, { a: 'passe' });
  $('changer').onclick = () => game?.commande(0, { a: 'changer' });
  $('tir').onpointerdown = event => {
    event.preventDefault();
    $('tir').setPointerCapture(event.pointerId);
    shotStart = performance.now();
    $('tir').classList.add('actif');
  };
  $('tir').onpointerup = $('tir').onpointercancel = () => {
    $('tir').classList.remove('actif');
    if (game && shotStart) {
      const power = Math.min(1, .35 + (performance.now() - shotStart) / 1200 * .65);
      game.commande(0, { a: 'tir', p: power });
    }
    shotStart = 0;
  };
  window.addEventListener('keydown', event => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) event.preventDefault();
    if (event.repeat || !game) return;
    const key = event.key.toLowerCase();
    if (key === ' ') game.commande(0, { a: 'tir', p: .75 });
    if (key === 'x') game.commande(0, { a: 'passe' });
    if (key === 'q') game.commande(0, { a: 'changer' });
    if (key === 'shift') { running = true; sendMove(); }
  });
  window.addEventListener('keyup', event => {
    if (event.key === 'Shift') { running = false; sendMove(); }
  });
})();
