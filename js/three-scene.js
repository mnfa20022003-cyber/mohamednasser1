/* ==========================================================================
   THREE.JS REAL-TIME 3D SCENES
   1) Ambient 3D Particle Constellation & Depth Field (#bg-webgl)
   2) Hero 3D Analytics & Growth Objects (#hero-webgl)
   ========================================================================== */

(function () {
  'use strict';

  if (typeof window.THREE === 'undefined') {
    return;
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function createGlowTexture() {
    const size = 64;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.28, 'rgba(77, 141, 255, 0.85)');
    grad.addColorStop(0.65, 'rgba(36, 91, 255, 0.25)');
    grad.addColorStop(1, 'rgba(8, 13, 25, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    const texture = new THREE.CanvasTexture(canvas);
    return texture;
  }

  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  window.addEventListener(
    'pointermove',
    (e) => {
      pointer.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
    },
    { passive: true }
  );

  let scrollNorm = 0;
  window.addEventListener(
    'scroll',
    () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollNorm = window.scrollY / maxScroll;
    },
    { passive: true }
  );

  /* ------------------------------------------------------------------------
     1. AMBIENT FULL-VIEWPORT 3D PARTICLE FIELD
     ------------------------------------------------------------------------ */
  function initBackdropScene() {
    const canvas = document.getElementById('bg-webgl');
    if (!canvas) return null;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch {
      return null;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.z = 24;

    const isCompact = window.innerWidth < 768;
    const particleCount = isCompact ? 110 : 210;

    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const velocities = [];

    const colorPalette = [
      new THREE.Color('#4D8DFF'),
      new THREE.Color('#245BFF'),
      new THREE.Color('#BFC8D8'),
      new THREE.Color('#FFFFFF'),
    ];

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 44;
      positions[i3 + 1] = (Math.random() - 0.5) * 32;
      positions[i3 + 2] = (Math.random() - 0.5) * 26;

      const c = colorPalette[Math.floor(Math.random() * colorPalette.length)];
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;

      velocities.push({
        x: (Math.random() - 0.5) * 0.012,
        y: (Math.random() - 0.5) * 0.012,
        z: (Math.random() - 0.5) * 0.008,
      });
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: isCompact ? 0.52 : 0.62,
      map: createGlowTexture(),
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    // Subtle 3D constellation wireframe plane in deep background
    const netGeo = new THREE.IcosahedronGeometry(11, 2);
    const netMat = new THREE.MeshBasicMaterial({
      color: 0x245bff,
      wireframe: true,
      transparent: true,
      opacity: 0.055,
    });
    const netMesh = new THREE.Mesh(netGeo, netMat);
    netMesh.position.set(6, -1, -10);
    scene.add(netMesh);

    function handleResize() {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    }
    window.addEventListener('resize', handleResize);

    return {
      update(time) {
        if (!prefersReducedMotion) {
          const posArr = geometry.attributes.position.array;
          for (let i = 0; i < particleCount; i++) {
            const i3 = i * 3;
            posArr[i3] += velocities[i].x;
            posArr[i3 + 1] += velocities[i].y;
            posArr[i3 + 2] += velocities[i].z;

            if (posArr[i3] > 22 || posArr[i3] < -22) velocities[i].x *= -1;
            if (posArr[i3 + 1] > 16 || posArr[i3 + 1] < -16) velocities[i].y *= -1;
            if (posArr[i3 + 2] > 13 || posArr[i3 + 2] < -13) velocities[i].z *= -1;
          }
          geometry.attributes.position.needsUpdate = true;

          points.rotation.y = time * 0.025 + pointer.x * 0.08;
          points.rotation.x = pointer.y * 0.05 - scrollNorm * 0.35;

          netMesh.rotation.y = time * 0.05;
          netMesh.rotation.x = time * 0.03 + scrollNorm * 0.5;
        }
        camera.position.x += (pointer.x * 1.4 - camera.position.x) * 0.04;
        camera.position.y += (pointer.y * 1.0 - scrollNorm * 3.5 - camera.position.y) * 0.04;
        camera.lookAt(0, -scrollNorm * 2, 0);

        renderer.render(scene, camera);
      },
    };
  }

  /* ------------------------------------------------------------------------
     2. HERO 3D FLOATING ANALYTICS & ADVERTISING OBJECTS
     ------------------------------------------------------------------------ */
  function initHeroScene() {
    const canvas = document.getElementById('hero-webgl');
    if (!canvas) return null;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch {
      return null;
    }

    const parent = canvas.parentElement;
    const width = parent ? parent.clientWidth : 520;
    const height = parent ? parent.clientHeight : 600;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 12);

    // Cinematic Royal & Electric Blue Lighting
    const ambientLight = new THREE.AmbientLight(0xbfc8d8, 0.7);
    scene.add(ambientLight);

    const blueLight = new THREE.PointLight(0x4d8dff, 3.2, 30);
    blueLight.position.set(5, 6, 7);
    scene.add(blueLight);

    const royalLight = new THREE.PointLight(0x245bff, 2.8, 30);
    royalLight.position.set(-6, -4, 6);
    scene.add(royalLight);

    // Floating 3D Geometric Data Nodes
    const nodesGroup = new THREE.Group();
    scene.add(nodesGroup);

    // Object A: Glowing Wireframe Icosahedron (top-right orbital)
    const icoGeo = new THREE.IcosahedronGeometry(0.82, 0);
    const icoMat = new THREE.MeshStandardMaterial({
      color: 0x4d8dff,
      emissive: 0x245bff,
      emissiveIntensity: 0.75,
      wireframe: true,
    });
    const icoMesh = new THREE.Mesh(icoGeo, icoMat);
    icoMesh.position.set(3.45, 2.55, 0.8);
    nodesGroup.add(icoMesh);

    // Object B: Orbital Torus Knot (bottom-left orbital — Meta infinity-inspired)
    const knotGeo = new THREE.TorusKnotGeometry(0.62, 0.16, 84, 14, 2, 3);
    const knotMat = new THREE.MeshStandardMaterial({
      color: 0x4d8dff,
      emissive: 0x245bff,
      emissiveIntensity: 0.55,
      metalness: 0.65,
      roughness: 0.25,
    });
    const knotMesh = new THREE.Mesh(knotGeo, knotMat);
    knotMesh.position.set(-3.45, -2.15, 0.9);
    nodesGroup.add(knotMesh);

    // Object C: Floating 3D Bar-Chart Growth Cluster (bottom-left / mid-left)
    const barGroup = new THREE.Group();
    const barHeights = [0.45, 0.75, 1.05, 1.45];
    const barMeshes = [];
    barHeights.forEach((h, idx) => {
      const bGeo = new THREE.BoxGeometry(0.22, h, 0.22);
      const bMat = new THREE.MeshStandardMaterial({
        color: idx === 3 ? 0xffffff : 0x4d8dff,
        emissive: 0x245bff,
        emissiveIntensity: 0.5 + idx * 0.14,
        metalness: 0.4,
        roughness: 0.25,
        transparent: true,
        opacity: 0.9,
      });
      const bar = new THREE.Mesh(bGeo, bMat);
      bar.position.set(idx * 0.34 - 0.5, h / 2 - 0.6, 0);
      bar.userData = { baseY: h / 2 - 0.6, phase: idx * 0.8 };
      barGroup.add(bar);
      barMeshes.push(bar);
    });
    barGroup.position.set(-3.15, 0.65, 0.6);
    barGroup.rotation.set(0.2, 0.45, 0.05);
    nodesGroup.add(barGroup);

    // Object D: Sleek Outer Halo Ring
    const haloGeo = new THREE.TorusGeometry(3.85, 0.022, 16, 100);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0x4d8dff,
      transparent: true,
      opacity: 0.38,
    });
    const haloRing = new THREE.Mesh(haloGeo, haloMat);
    haloRing.rotation.x = Math.PI * 0.36;
    haloRing.rotation.y = Math.PI * 0.14;
    nodesGroup.add(haloRing);

    function resizeHero() {
      if (!parent) return;
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }
    window.addEventListener('resize', resizeHero);

    return {
      update(time) {
        if (!prefersReducedMotion) {
          icoMesh.rotation.x = time * 0.55;
          icoMesh.rotation.y = time * 0.7;
          icoMesh.position.y = 2.55 + Math.sin(time * 1.4) * 0.18;

          knotMesh.rotation.x = time * 0.45;
          knotMesh.rotation.y = time * 0.6;
          knotMesh.position.y = -2.15 + Math.cos(time * 1.2) * 0.18;

          barGroup.position.y = 0.65 + Math.sin(time * 1.1 + 1.2) * 0.15;
          barMeshes.forEach((bar) => {
            const s = 0.88 + Math.sin(time * 1.8 + bar.userData.phase) * 0.14;
            bar.scale.y = s;
          });

          haloRing.rotation.z = time * 0.16;
        }

        nodesGroup.rotation.y += (pointer.x * 0.22 - nodesGroup.rotation.y) * 0.05;
        nodesGroup.rotation.x += (-pointer.y * 0.15 - nodesGroup.rotation.x) * 0.05;

        renderer.render(scene, camera);
      },
    };
  }

  const backdropScene = initBackdropScene();
  const heroScene = initHeroScene();

  if (!backdropScene && !heroScene) return;

  let rafId = null;
  const clock = new THREE.Clock();

  function animate() {
    rafId = window.requestAnimationFrame(animate);
    pointer.x += (pointer.targetX - pointer.x) * 0.08;
    pointer.y += (pointer.targetY - pointer.y) * 0.08;

    const elapsed = clock.getElapsedTime();
    if (backdropScene) backdropScene.update(elapsed);
    if (heroScene) heroScene.update(elapsed);
  }

  animate();

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    } else if (!rafId) {
      clock.getDelta();
      animate();
    }
  });
})();
