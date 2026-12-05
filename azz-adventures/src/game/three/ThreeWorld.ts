import Phaser from 'phaser';

/**
 * Lightweight transparent Three.js ambience layer.
 * Phaser remains the authoritative renderer for gameplay, physics and UI;
 * this layer adds depth, light and floating 3D accents around the playfield.
 */
export class ThreeWorld {
  static async attach(game: Phaser.Game) {
    try {
      // Keep the 3D layer optional: if WebGL or the CDN is unavailable, Phaser runs normally.
      // @ts-ignore Three.js is loaded as a browser ESM so the Phaser single-file build stays lean.
      const THREE: any = await import(/* @vite-ignore */ 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js');
      const host = document.getElementById('game');
      if (!host || !('WebGLRenderingContext' in window)) return;

      const renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: window.innerWidth > 700,
        powerPreference: 'low-power',
        premultipliedAlpha: false,
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
      renderer.setClearColor(0x000000, 0);
      renderer.domElement.setAttribute('aria-hidden', 'true');
      Object.assign(renderer.domElement.style, {
        position: 'absolute', inset: '0', width: '100%', height: '100%',
        display: 'block', pointerEvents: 'none', zIndex: '2',
        opacity: '0.78', mixBlendMode: 'screen',
      });
      host.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-8, 8, 4.5, -4.5, 0.1, 80);
      camera.position.set(0, 0, 24);
      camera.lookAt(0, 0, 0);

      const accents: any[] = [];
      const addCrystal = (x: number, y: number, scale: number, color: number, phase: number) => {
        const group = new THREE.Group();
        const crystal = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.58, 0),
          new THREE.MeshStandardMaterial({
            color, emissive: color, emissiveIntensity: 0.32,
            metalness: 0.62, roughness: 0.22, transparent: true, opacity: 0.62,
          }),
        );
        crystal.scale.set(0.72, 1.55, 0.62);
        group.add(crystal);
        const halo = new THREE.Mesh(
          new THREE.TorusGeometry(0.82, 0.018, 6, 42),
          new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.46 }),
        );
        halo.rotation.x = 0.85;
        group.add(halo);
        group.position.set(x, y, -1.5);
        group.scale.setScalar(scale);
        scene.add(group);
        accents.push({ group, crystal, halo, phase, baseY: y });
      };

      const aspect = Math.max(1, host.clientWidth / Math.max(1, host.clientHeight));
      const halfW = 4.5 * aspect;
      addCrystal(-halfW * 0.91, 1.0, 0.72, 0x8be9ff, 0.2);
      addCrystal(halfW * 0.91, -0.35, 0.82, 0xffd477, 1.4);
      addCrystal(-halfW * 0.82, -2.65, 0.48, 0x9be8bd, 2.3);
      addCrystal(halfW * 0.82, 2.55, 0.5, 0xbda2ff, 3.1);

      const starCount = window.innerWidth < 600 ? 34 : 62;
      const starPositions = new Float32Array(starCount * 3);
      const starColors = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount; i++) {
        const edge = i % 4;
        const x = edge === 0 ? -halfW * (0.65 + Math.random() * 0.32)
          : edge === 1 ? halfW * (0.65 + Math.random() * 0.32)
          : (Math.random() - 0.5) * halfW * 1.7;
        const y = edge === 2 ? 3.2 + Math.random() * 1.1
          : edge === 3 ? -3.2 - Math.random() * 1.1
          : (Math.random() - 0.5) * 7.2;
        starPositions[i * 3] = x;
        starPositions[i * 3 + 1] = y;
        starPositions[i * 3 + 2] = -2.4 + Math.random() * 0.8;
        const tint = i % 3 === 0 ? [0.55, 0.88, 1] : i % 3 === 1 ? [1, 0.82, 0.48] : [0.76, 0.7, 1];
        starColors.set(tint, i * 3);
      }
      const starGeometry = new THREE.BufferGeometry();
      starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
      starGeometry.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
      const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({
        size: window.innerWidth < 600 ? 0.055 : 0.07,
        vertexColors: true, transparent: true, opacity: 0.7, sizeAttenuation: true,
        depthWrite: false,
      }));
      scene.add(stars);

      const light = new THREE.AmbientLight(0xffffff, 1.15);
      scene.add(light);
      const keyLight = new THREE.PointLight(0x8bdcff, 2.2, 22);
      keyLight.position.set(-5, 4, 5);
      scene.add(keyLight);
      const warmLight = new THREE.PointLight(0xffd27a, 1.7, 18);
      warmLight.position.set(5, -2, 4);
      scene.add(warmLight);

      const resize = () => {
        const width = Math.max(1, host.clientWidth);
        const height = Math.max(1, host.clientHeight);
        const a = width / height;
        camera.left = -4.5 * a; camera.right = 4.5 * a;
        camera.top = 4.5; camera.bottom = -4.5;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
      };
      resize();
      const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
      observer?.observe(host);
      window.addEventListener('resize', resize, { passive: true });

      let visible = false;
      const updateVisibility = () => {
        const active = game.scene.getScenes(true);
        visible = active.some((s: any) => ['Game', 'Menu', 'Shop'].includes(s.scene.key));
        renderer.domElement.style.visibility = visible ? 'visible' : 'hidden';
      };
      game.events.on(Phaser.Core.Events.STEP, updateVisibility);
      updateVisibility();

      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      renderer.setAnimationLoop((time: number) => {
        if (!visible || document.hidden) return;
        const t = reducedMotion ? 0 : time * 0.00045;
        accents.forEach((item, i) => {
          item.group.rotation.y = t * (i % 2 ? -1 : 1) + item.phase;
          item.group.rotation.z = Math.sin(t * 1.8 + item.phase) * 0.14;
          item.group.position.y = item.baseY + (reducedMotion ? 0 : Math.sin(t * 2.2 + item.phase) * 0.12);
          item.halo.rotation.z = -t * 1.6 + item.phase;
        });
        stars.rotation.z = reducedMotion ? 0 : Math.sin(t * 0.35) * 0.018;
        keyLight.position.x = Math.sin(t * 1.2) * 5;
        warmLight.position.y = Math.cos(t * 0.9) * 2;
        renderer.render(scene, camera);
      });

      const cleanup = () => {
        game.events.off(Phaser.Core.Events.STEP, updateVisibility);
        observer?.disconnect();
        window.removeEventListener('resize', resize);
        renderer.setAnimationLoop(null);
        scene.traverse((object: any) => {
          object.geometry?.dispose?.();
          if (Array.isArray(object.material)) object.material.forEach((m: any) => m.dispose?.());
          else object.material?.dispose?.();
        });
        renderer.dispose();
        renderer.domElement.remove();
      };
      window.addEventListener('pagehide', cleanup, { once: true });
    } catch (error) {
      console.warn('Three.js ambience unavailable; continuing with Phaser renderer.', error);
    }
  }
}
