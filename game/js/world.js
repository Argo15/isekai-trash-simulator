// The HD-2D stage: textured 3D blocks, billboard sprites, shadows, point lights and a depth-of-field post pass.
(() => {
  const { clamp, lerp } = G,
    { mix } = G.color;
  const PPU = 24,
    PITCH = 0.53,
    STRETCH = 1 / Math.cos(PITCH);
  const W = (G.W = {
    time: 0,
    cam: { x: 0, y: 0, z: 0, dist: 21, pitch: PITCH, yaw: 0, fov: 26 },
    want: null,
    half: 4.6,
    lift: 0.07,
    shake: 0,
    blur: 1,
    PPU,
    STRETCH,
  });
  const V3 = THREE.Vector3;
  let renderer,
    scene,
    camera,
    sun,
    hemi,
    pool = [],
    post,
    points,
    uTime = { value: 0 },
    quality = 1;

  // ---------- textures and materials ----------
  const texCache = new Map(),
    matCache = new Map();
  const toTex = (canvas, repeat) => {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.anisotropy = 4;
    if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  };
  const cached = (map, key, make) => {
    if (!map.has(key)) map.set(key, make());
    return map.get(key);
  };
  const groundTex = (kind, ...a) => cached(texCache, kind + a.join(), () => toTex(G.TEX[kind](...a).canvas(), true));
  const groundMat = (kind, ...a) =>
    cached(matCache, 'g' + kind + a.join(), () => {
      const m = new THREE.MeshLambertMaterial({ map: groundTex(kind, ...a), vertexColors: true });
      if (kind === 'lava') {
        m.emissive = new THREE.Color(0xffffff);
        m.emissiveMap = m.map;
        m.emissiveIntensity = 0.75;
      }
      return m;
    });
  const wind = (m, amount) => {
    m.onBeforeCompile = (s) => {
      s.uniforms.uTime = uTime;
      s.vertexShader =
        'uniform float uTime;\n' +
        s.vertexShader.replace(
          '#include <project_vertex>',
          `
        #ifdef USE_INSTANCING
          vec2 wp = vec2(instanceMatrix[3][0], instanceMatrix[3][2]);
        #else
          vec2 wp = vec2(modelMatrix[3][0], modelMatrix[3][2]);
        #endif
        transformed.x += sin(uTime * 1.7 + wp.x * 0.7 + wp.y * 0.4) * ${amount.toFixed(3)} * uv.y * uv.y;
        #include <project_vertex>`,
        );
    };
    m.customProgramCacheKey = () => 'wind' + amount;
    return m;
  };
  const spriteMat = (key, make, o = {}) =>
    cached(matCache, 's' + key + (o.sway || 0) + (o.glow || 0), () => {
      const px = make(),
        t = toTex(px.canvas()),
        m = new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide });
      m.userData.size = [px.w / PPU, px.h / PPU];
      if (o.glow) {
        m.emissive = new THREE.Color(0xffffff);
        m.emissiveMap = t;
        m.emissiveIntensity = o.glow;
      }
      return o.sway ? wind(m, o.sway) : m;
    });
  // A standing card. Normals lean up and forward so it takes light like the ground around it.
  const card = cached(texCache, 'cardGeo', () => {
    const g = new THREE.PlaneGeometry(1, 1);
    g.translate(0, 0.5, 0);
    for (let i = 0; i < 4; i++) g.attributes.normal.setXYZ(i, 0, 0.72, 0.69);
    return g;
  });
  const cardGeo = (u0, u1, flip) => {
    const g = card.clone();
    setUV(g, u0, u1, flip);
    return g;
  };
  const setUV = (g, u0, u1, flip) => {
    const a = g.attributes.uv,
      l = flip ? u1 : u0,
      r = flip ? u0 : u1;
    a.setXY(0, l, 1);
    a.setXY(1, r, 1);
    a.setXY(2, l, 0);
    a.setXY(3, r, 0);
    a.needsUpdate = true;
  };

  // ---------- set-up ----------
  W.init = (canvas) => {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // the last pass converts
    renderer.info.autoReset = false;
    W.canvas = canvas;
    scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0, 22, 46);
    scene.background = new THREE.Color(0);
    camera = new THREE.PerspectiveCamera(26, 1, 1, 120);
    sun = new THREE.DirectionalLight(0xffffff, 2);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0012;
    sun.shadow.normalBias = 0.03;
    sun.shadow.radius = 2.2;
    const c = sun.shadow.camera;
    c.left = -19;
    c.right = 19;
    c.top = 19;
    c.bottom = -19;
    c.near = 1;
    c.far = 70;
    hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1);
    scene.add(sun, sun.target, hemi);
    for (let i = 0; i < 7; i++) {
      const l = new THREE.PointLight(0xffc070, 0, 9, 1.5);
      pool.push(l);
      scene.add(l);
    }
    post = makePost();
    makeParticles();
    W.scene = scene;
    W.renderer = renderer;
    W.camera = camera;
    W.resize();
  };
  W.resize = () => {
    const w = W.canvas.clientWidth || innerWidth,
      h = W.canvas.clientHeight || innerHeight,
      r = Math.min(devicePixelRatio || 1, 2) * quality;
    renderer.setPixelRatio(1);
    renderer.setSize(Math.max(2, Math.round(w * r)), Math.max(2, Math.round(h * r)), false);
    camera.aspect = w / h;
    W.size = [w, h];
    post.resize(Math.max(2, Math.round(w * r)), Math.max(2, Math.round(h * r)));
  };
  W.setQuality = (q) => {
    quality = q;
    W.quality = q;
    W.resize();
  };

  // ---------- post ----------
  function makePost() {
    const rt = (f = 1, depth) => {
      const t = new THREE.WebGLRenderTarget(4, 4, {
        type: THREE.HalfFloatType,
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        depthBuffer: !!depth,
      });
      t.f = f;
      if (depth) {
        t.depthTexture = new THREE.DepthTexture(4, 4);
        t.depthTexture.type = THREE.UnsignedIntType;
      }
      return t;
    };
    const main = rt(1, true),
      h1 = rt(2),
      h2 = rt(2),
      q1 = rt(4),
      q2 = rt(4),
      b1 = rt(4),
      b2 = rt(4),
      e1 = rt(8),
      e2 = rt(8),
      all = [main, h1, h2, q1, q2, b1, b2, e1, e2];
    const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
      quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)),
      sc = new THREE.Scene();
    quad.frustumCulled = false;
    sc.add(quad);
    const vs = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }';
    const mat = (fs, u) =>
      new THREE.ShaderMaterial({
        vertexShader: vs,
        fragmentShader: 'varying vec2 v; uniform sampler2D t; uniform vec2 px;\n' + fs,
        uniforms: { t: { value: null }, px: { value: new THREE.Vector2() }, ...u },
        depthTest: false,
        depthWrite: false,
      });
    const copy = mat(
      'void main(){ gl_FragColor = (texture2D(t, v + px * vec2(.5,.5)) + texture2D(t, v + px * vec2(-.5,.5)) + texture2D(t, v + px * vec2(.5,-.5)) + texture2D(t, v + px * vec2(-.5,-.5))) * .25; }',
    );
    const bright = mat(
      'void main(){ vec3 c = min(texture2D(t, v).rgb, vec3(6.)); float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(.85, 1.7, l), 1.); }',
    );
    const blur = mat(
      'uniform vec2 d; void main(){ vec3 c = texture2D(t, v).rgb * .227; vec2 o1 = px * d * 1.385, o2 = px * d * 3.231; c += (texture2D(t, v + o1).rgb + texture2D(t, v - o1).rgb) * .316; c += (texture2D(t, v + o2).rgb + texture2D(t, v - o2).rgb) * .0703; gl_FragColor = vec4(c, 1.); }',
      { d: { value: new THREE.Vector2() } },
    );
    const last = mat(
      `
      uniform sampler2D near1, far1, bloomA, bloomB, depth; uniform float focus, range, zn, zf, dof, time, fade, bloom, flash, sat, sepia; uniform vec3 tint, shadowTint, fadeColor;
      float lin(float d){ return zn * zf / (zf - d * (zf - zn)); }
      vec3 aces(vec3 x){ return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
      void main(){
        float z = lin(texture2D(depth, v).r);
        float c = clamp((abs(z - focus) - range) / (range * 2.4), 0., 1.);
        c = max(c, smoothstep(.72, 1.05, v.y) * .8); c = max(c, smoothstep(.17, -.06, v.y) * .8); c *= dof;
        vec3 s = texture2D(t, v).rgb, n = texture2D(near1, v).rgb, f = texture2D(far1, v).rgb;
        vec3 col = c < .5 ? mix(s, n, c * 2.) : mix(n, f, c * 2. - 1.);
        col += (texture2D(bloomA, v).rgb * .55 + texture2D(bloomB, v).rgb * .75) * bloom;
        col *= tint; float l = dot(col, vec3(.25, .6, .15)); col = mix(vec3(l), col, sat); col += shadowTint * (1. - smoothstep(0., .45, l));
        col = aces(col * .92);
        col = mix(col, vec3(dot(col, vec3(.3,.59,.11))) * vec3(1.08, .96, .78), sepia);
        vec2 q = v - .5; col *= 1. - dot(q, q) * .85; col += flash;
        col = pow(col, vec3(1. / 2.2)); col = mix(col, fadeColor, fade);
        gl_FragColor = vec4(col + (fract(sin(dot(v * 913., vec2(12.98, 78.2)) + time) * 43758.5) - .5) * .012, 1.);
      }`,
      {
        near1: { value: null },
        far1: { value: null },
        bloomA: { value: null },
        bloomB: { value: null },
        depth: { value: null },
        focus: { value: 20 },
        range: { value: 5 },
        zn: { value: 1 },
        zf: { value: 120 },
        dof: { value: 1 },
        time: { value: 0 },
        fade: { value: 0 },
        bloom: { value: 1 },
        flash: { value: 0 },
        sat: { value: 1.06 },
        sepia: { value: 0 },
        tint: { value: new THREE.Color(1, 1, 1) },
        shadowTint: { value: new THREE.Color(0, 0, 0) },
        fadeColor: { value: new THREE.Color(0, 0, 0) },
      },
    );
    const run = (m, src, dst) => {
      m.uniforms.t.value = src.texture;
      m.uniforms.px.value.set(1 / src.width, 1 / src.height);
      quad.material = m;
      renderer.setRenderTarget(dst);
      renderer.render(sc, cam);
    };
    const soft = (a, b, r = 1) => {
      blur.uniforms.d.value.set(r, 0);
      run(blur, a, b);
      blur.uniforms.d.value.set(0, r);
      run(blur, b, a);
    };
    return {
      u: last.uniforms,
      resize(w, h) {
        for (const t of all) t.setSize(Math.max(1, Math.round(w / t.f)), Math.max(1, Math.round(h / t.f)));
      },
      render() {
        renderer.setRenderTarget(main);
        renderer.render(scene, camera);
        const sm = renderer.shadowMap.autoUpdate;
        renderer.shadowMap.autoUpdate = false;
        run(copy, main, h1);
        soft(h1, h2, 1.1);
        run(copy, h1, q1);
        soft(q1, q2, 1.3);
        run(bright, main, b1);
        soft(b1, b2, 1.2);
        run(copy, b1, e1);
        soft(e1, e2, 1.6);
        soft(e1, e2, 2.4);
        const u = last.uniforms;
        u.near1.value = h1.texture;
        u.far1.value = q1.texture;
        u.bloomA.value = b1.texture;
        u.bloomB.value = e1.texture;
        u.depth.value = main.depthTexture;
        u.time.value = W.time % 10;
        run(last, main, null);
        renderer.shadowMap.autoUpdate = sm;
      },
    };
  }

  // ---------- light moods ----------
  const c3 = (v) => new THREE.Color(v);
  const MOOD = (G.MOOD = {
    day: {
      sun: 0xfff0d4,
      si: 3.1,
      dir: [-9, 15, 9],
      sky: 0xc4dcff,
      gnd: 0x9a8a70,
      hi: 1.55,
      fog: 0xc4dcec,
      near: 25,
      far: 54,
      bloom: 0.85,
      tint: [1.02, 1, 0.97],
      sh: [0.004, 0.006, 0.016],
      rays: 0xfff4d0,
    },
    morning: {
      sun: 0xffe4b8,
      si: 2.9,
      dir: [-14, 11, 7],
      sky: 0xd0d8ff,
      gnd: 0x9a8068,
      hi: 1.4,
      fog: 0xe8dcd0,
      near: 22,
      far: 50,
      bloom: 1,
      tint: [1.04, 1, 0.94],
      sh: [0.008, 0.006, 0.018],
      rays: 0xffe8b0,
    },
    dusk: {
      sun: 0xff9850,
      si: 3.2,
      dir: [-16, 8, 5],
      sky: 0x9c90d0,
      gnd: 0x7a5058,
      hi: 1.15,
      fog: 0xe89c78,
      near: 20,
      far: 48,
      bloom: 1.15,
      tint: [1.08, 0.97, 0.92],
      sh: [0.02, 0.006, 0.03],
      rays: 0xffb070,
    },
    night: {
      sun: 0x98b4ff,
      si: 1.3,
      dir: [8, 15, 7],
      sky: 0x647cc8,
      gnd: 0x343050,
      hi: 1.15,
      fog: 0x16204a,
      near: 16,
      far: 42,
      bloom: 1.35,
      tint: [0.95, 1, 1.1],
      sh: [0.002, 0.006, 0.03],
      lamps: 1,
    },
    cave: {
      sun: 0xa0b0f0,
      si: 0.8,
      dir: [-4, 15, 6],
      sky: 0x7c8cc8,
      gnd: 0x4a3c54,
      hi: 1.25,
      fog: 0x100e22,
      near: 14,
      far: 36,
      bloom: 1.4,
      tint: [0.98, 1, 1.06],
      sh: [0.004, 0.004, 0.02],
      lamps: 1,
    },
    hall: {
      sun: 0xffe8c0,
      si: 1.9,
      dir: [-10, 14, 8],
      sky: 0xb0b0d8,
      gnd: 0x6c5048,
      hi: 1.05,
      fog: 0x2c2438,
      near: 22,
      far: 46,
      bloom: 1.1,
      tint: [1.04, 1, 0.96],
      sh: [0.008, 0.004, 0.014],
      lamps: 1,
      rays: 0xffe8b0,
    },
    inn: {
      sun: 0xffc890,
      si: 0.9,
      dir: [-6, 14, 8],
      sky: 0x907890,
      gnd: 0x6a4838,
      hi: 1.05,
      fog: 0x1c1218,
      near: 18,
      far: 40,
      bloom: 1.25,
      tint: [1.08, 0.99, 0.9],
      sh: [0.012, 0.004, 0.008],
      lamps: 1,
    },
    demon: {
      sun: 0xffa488,
      si: 1.9,
      dir: [-8, 13, 5],
      sky: 0x8870b0,
      gnd: 0x4c2c40,
      hi: 1.25,
      fog: 0x2a0e22,
      near: 16,
      far: 42,
      bloom: 1.45,
      tint: [1.08, 0.95, 1],
      sh: [0.02, 0.002, 0.02],
      lamps: 1,
    },
    snow: {
      sun: 0xf4f4ff,
      si: 2.5,
      dir: [-8, 14, 9],
      sky: 0xc8dcff,
      gnd: 0xa0b0d0,
      hi: 1.5,
      fog: 0xdce8f6,
      near: 18,
      far: 44,
      bloom: 0.75,
      tint: [0.97, 1, 1.05],
      sh: [0.004, 0.008, 0.024],
    },
    void: {
      sun: 0xffffff,
      si: 2.0,
      dir: [-5, 14, 9],
      sky: 0xc8c8f0,
      gnd: 0xa090d0,
      hi: 1.25,
      fog: 0xc8c4ee,
      near: 24,
      far: 56,
      bloom: 0.8,
      tint: [1, 0.99, 1.04],
      sh: [0.01, 0.008, 0.03],
    },
    tokyo: {
      sun: 0x8098e0,
      si: 0.8,
      dir: [6, 15, 8],
      sky: 0x5a6cb0,
      gnd: 0x342c50,
      hi: 1.05,
      fog: 0x1a1c3c,
      near: 18,
      far: 46,
      bloom: 1.5,
      tint: [0.98, 0.98, 1.1],
      sh: [0.006, 0.004, 0.03],
      lamps: 1,
    },
    haze: {
      sun: 0xffe2b0,
      si: 2.9,
      dir: [-10, 13, 7],
      sky: 0xe8dcd0,
      gnd: 0xb09070,
      hi: 1.35,
      fog: 0xf0dcb8,
      near: 20,
      far: 48,
      bloom: 0.95,
      tint: [1.03, 1, 0.95],
      sh: [0.014, 0.008, 0.012],
    },
    storm: {
      sun: 0xa0b0d0,
      si: 1.4,
      dir: [-6, 15, 8],
      sky: 0x8090b0,
      gnd: 0x504858,
      hi: 1.1,
      fog: 0x5c6884,
      near: 16,
      far: 42,
      bloom: 1,
      tint: [0.96, 1, 1.06],
      sh: [0.004, 0.006, 0.02],
      lamps: 1,
    },
  });
  W.mood = (name) => {
    const m = MOOD[name] || MOOD.day;
    W.moodName = name;
    W.moodNow = m;
    sun.color.set(m.sun);
    sun.intensity = m.si;
    hemi.color.set(m.sky);
    hemi.groundColor.set(m.gnd);
    hemi.intensity = m.hi;
    scene.fog.color.set(m.fog);
    scene.fog.near = m.near;
    scene.fog.far = m.far;
    scene.background = c3(m.fog);
    post.u.tint.value.setRGB(...m.tint);
    post.u.shadowTint.value.setRGB(...m.sh);
    post.u.bloom.value = m.bloom;
  };

  // ---------- building a stage from a map ----------
  // map: { w, d, h[], t[], tiles{}, props[], lamps[], water, mood, weather }
  const at = (m, x, z) => (x < 0 || z < 0 || x >= m.w || z >= m.d ? -1 : z * m.w + x);
  W.height = (m, x, z) => {
    const i = at(m, Math.floor(x), Math.floor(z));
    return i < 0 ? 0 : m.h[i];
  };

  function terrain(m, group) {
    const bins = new Map();
    const bin = (mat) => {
      if (!bins.has(mat)) bins.set(mat, { p: [], n: [], u: [], c: [], i: [] });
      return bins.get(mat);
    };
    const quad = (b, v, n, uv, col) => {
      const k = b.p.length / 3;
      for (let i = 0; i < 4; i++) {
        b.p.push(...v[i]);
        b.n.push(...n);
        b.u.push(...uv[i]);
        const s = col[i];
        b.c.push(s, s, s);
      }
      b.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
    };
    const H = (x, z) => {
      const i = at(m, x, z);
      return i < 0 ? null : m.h[i];
    };
    const water = { p: [], s: [], i: [] };
    for (let z = 0; z < m.d; z++)
      for (let x = 0; x < m.w; x++) {
        const i = z * m.w + x,
          key = m.t[i];
        if (!key) continue;
        const def = m.tiles[key],
          y = m.h[i];
        if (def.water) {
          const k = water.p.length / 3,
            wy = y + 0.62;
          for (const [a, b] of [
            [0, 1],
            [1, 1],
            [1, 0],
            [0, 0],
          ]) {
            water.p.push(x + a, wy, z + b);
            let shore = 0;
            for (const [q, w] of [
              [0, 0],
              [-1, 0],
              [0, -1],
              [-1, -1],
            ]) {
              const j = at(m, x + a + q, z + b + w);
              if (j >= 0 && m.t[j] && !m.tiles[m.t[j]].water) shore = 1;
            }
            water.s.push(shore);
          }
          water.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
        }
        // Corners next to taller ground sit in soft shade.
        const ao = (cx, cz) => {
          let n = 0;
          for (const [q, w] of [
            [0, 0],
            [-1, 0],
            [0, -1],
            [-1, -1],
          ]) {
            const hh = H(cx + q, cz + w);
            if (hh !== null && hh > y + 0.3) n++;
          }
          return 1 - n * 0.17;
        };
        quad(
          bin(groundMat(def.tex, ...(def.args || []))),
          [
            [x, y, z + 1],
            [x + 1, y, z + 1],
            [x + 1, y, z],
            [x, y, z],
          ],
          [0, 1, 0],
          [
            [x / 2, -(z + 1) / 2],
            [(x + 1) / 2, -(z + 1) / 2],
            [(x + 1) / 2, -z / 2],
            [x / 2, -z / 2],
          ],
          [ao(x, z + 1), ao(x + 1, z + 1), ao(x + 1, z), ao(x, z)],
        );
        const side = def.side || ['cliff', 0x8a7060];
        for (const [dx, dz, n] of [
          [0, 1, [0, 0, 1]],
          [1, 0, [1, 0, 0]],
          [-1, 0, [-1, 0, 0]],
          [0, -1, [0, 0, -1]],
        ]) {
          const nh = H(x + dx, z + dz),
            base = nh === null ? y - 2.5 : nh;
          if (base >= y - 0.01) continue;
          let top = y,
            first = true;
          while (top > base + 0.001) {
            const low = Math.max(base, top - 1),
              hh = top - low,
              mat = first && def.lip ? groundMat('lip', side[1], def.lip, side[0]) : groundMat(...side);
            const v =
              dz === 1
                ? [
                    [x, low, z + 1],
                    [x + 1, low, z + 1],
                    [x + 1, top, z + 1],
                    [x, top, z + 1],
                  ]
                : dz === -1
                  ? [
                      [x + 1, low, z],
                      [x, low, z],
                      [x, top, z],
                      [x + 1, top, z],
                    ]
                  : dx === 1
                    ? [
                        [x + 1, low, z + 1],
                        [x + 1, low, z],
                        [x + 1, top, z],
                        [x + 1, top, z + 1],
                      ]
                    : [
                        [x, low, z],
                        [x, low, z + 1],
                        [x, top, z + 1],
                        [x, top, z],
                      ];
            const u = dz ? x : z,
              v1 = first ? 1 : 0.5,
              v0 = v1 - hh / 2,
              s0 = low <= base + 0.001 ? 0.62 : 0.92;
            quad(
              bin(mat),
              v,
              n,
              [
                [u / 2, v0],
                [(u + 1) / 2, v0],
                [(u + 1) / 2, v1],
                [u / 2, v1],
              ],
              [s0, s0, 1, 1],
            );
            top = low;
            first = false;
          }
        }
      }
    for (const [mat, b] of bins) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2));
      g.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3));
      g.setIndex(b.i);
      const mesh = new THREE.Mesh(g, mat);
      mesh.receiveShadow = true;
      mesh.castShadow = true;
      group.add(mesh);
    }
    if (water.p.length) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(water.p, 3));
      g.setAttribute('shore', new THREE.Float32BufferAttribute(water.s, 1));
      g.setIndex(water.i);
      group.add(new THREE.Mesh(g, waterMat(m.water || 'blue')));
    }
  }

  const WATER = {
    blue: [0x1c5c98, 0x48a8d0, 0xe8fcff],
    night: [0x0c2450, 0x2858a0, 0xb8d8ff],
    swamp: [0x30482c, 0x5c7c40, 0xc8d890],
    hot: [0x58a0b0, 0x90d8d8, 0xffffff],
    blood: [0x400c20, 0xa02840, 0xffa0a0],
    ice: [0x4878a8, 0x90c8e8, 0xffffff],
  };
  const waterMat = (kind) =>
    cached(matCache, 'water' + kind, () => {
      const [a, b, c] = WATER[kind] || WATER.blue;
      return new THREE.ShaderMaterial({
        uniforms: {
          uTime,
          a: { value: c3(a) },
          b: { value: c3(b) },
          c: { value: c3(c) },
          fc: { value: scene.fog.color },
          lum: { value: 1 },
        },
        vertexShader:
          'attribute float shore; varying vec3 p; varying float s, d; void main(){ p = position; s = shore; vec4 m = viewMatrix * vec4(position, 1.); d = -m.z; gl_Position = projectionMatrix * m; }',
        fragmentShader: `uniform float uTime, lum; uniform vec3 a, b, c, fc; varying vec3 p; varying float s, d;
        float h(vec2 q){ return fract(sin(dot(q, vec2(41.3, 289.1))) * 4375.85); }
        float n(vec2 q){ vec2 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
        void main(){ vec2 q = floor(p.xz * 24.) / 24.; float t = floor(uTime * 8.) / 8.;
          float w = n(q * vec2(1.3, 3.2) + vec2(t * .5, t * .22)) * .6 + n(q * vec2(2.8, 6.) - vec2(t * .4, t * .1)) * .4;
          vec3 k = mix(a, b, smoothstep(.3, .7, w)); if (w > .66) k = mix(k, c, .4);
          float sp = step(.988, h(floor(q * 12.) + floor(t * 2.))); k += c * sp * .9 * step(.5, w);
          float f = s + n(q * 4. + t) * .3 - .15; if (f > 1.02) k = mix(k, c, .6); else if (f > .9) k = mix(k, b, .6);
          gl_FragColor = vec4(mix(k * lum, fc, smoothstep(24., 52., d)), 1.); }`,
      });
    });

  // Billboards of one kind are drawn together.
  const KINDS = (W.KINDS = {
    oak: { sway: 0.1, block: 0.5 },
    pine: { sway: 0.05, block: 0.5 },
    dead: { block: 0.4 },
    palm: { sway: 0.12, block: 0.4 },
    shroom: { block: 0.6, glow: 0.12 },
    bush: { sway: 0.05, block: 0.4 },
    rock: { block: 0.5 },
    crystal: { glow: 0.85, block: 0.4 },
    lamp: { glow: 0.12, block: 0.3 },
    streetlamp: { glow: 0.12, block: 0.3 },
    torch: { glow: 0.9 },
    sign: { block: 0.3 },
    barrel: { block: 0.4 },
    crate: { block: 0.45 },
    chest: {},
    chestOpen: {},
    tent: { block: 1 },
    grave: { block: 0.35 },
    banner: {},
    statue: { block: 0.7 },
    stall: { block: 1.3 },
    well: { block: 0.9 },
    bookshelf: { block: 0.9 },
    throne: { block: 0.8 },
    vending: { block: 0.6, glow: 0.5 },
    tuft: { sway: 0.07, flat: 1 },
    flower: { sway: 0.05, flat: 1 },
    reed: { sway: 0.08, flat: 1 },
    pebble: { flat: 1 },
    bone: { flat: 1 },
    table: { block: 0.9 },
    desk: { block: 0.6 },
    column: { block: 0.6 },
    plant: { block: 0.4 },
    fire: { glow: 0.95, frames: 3, block: 0.5 },
    bed: { block: 0.9 },
    fence: { block: 0.5 },
    pole: { block: 0.3 },
    gate: {},
  });
  const key0 = (p) => p.k + (p.a || []).join();
  function billboards(m, group) {
    const bins = new Map();
    for (const p of m.props) {
      const k = KINDS[p.k];
      if (!k) continue;
      const key = key0(p);
      if (!bins.has(key)) bins.set(key, { kind: k, list: [], mat: spriteMat(key, () => G.ART[p.k](...(p.a || [])), k) });
      bins.get(key).list.push(p);
    }
    const M = new THREE.Matrix4(),
      q = new THREE.Quaternion(),
      col = new THREE.Color();
    for (const { kind, list, mat } of bins.values()) {
      const im = new THREE.InstancedMesh(card, mat, list.length),
        [sw, sh] = mat.userData.size;
      list.forEach((p, i) => {
        const s = p.s || 1;
        M.compose(new V3(p.x, (p.y ?? W.height(m, p.x, p.z)) - 0.04, p.z), q, new V3((p.flip ? -1 : 1) * sw * s, sh * s * STRETCH, 1));
        im.setMatrixAt(i, M);
        const v = p.tone ?? 1;
        im.setColorAt(i, col.setRGB(v, v, v));
      });
      if (kind.frames) {
        const mats = Array.from({ length: kind.frames }, (_, i) => spriteMat(key0(list[0]) + '#' + i, () => G.ART[list[0].k](i), kind));
        m.live.push({
          fn: () => {
            im.material = mats[Math.floor(performance.now() / 130) % mats.length];
          },
        });
      }
      im.castShadow = !kind.flat;
      im.receiveShadow = !!kind.flat;
      im.frustumCulled = false;
      group.add(im);
    }
  }

  // ---------- solid props ----------
  const pxMat = (key, make, glowMake) =>
    cached(matCache, key, () => {
      const m = new THREE.MeshLambertMaterial({ map: toTex(make().canvas()) });
      if (glowMake) {
        m.emissiveMap = toTex(glowMake().canvas());
        m.emissive = c3(0xffffff);
        m.emissiveIntensity = 1;
        m.userData.window = true;
      }
      return m;
    });
  const faceBox = (w, h, d, mats, group, x, y, z) => {
    // mats: [right, left, top, bottom, front, back]
    const g = new THREE.BoxGeometry(w, h, d);
    g.translate(0, h / 2, 0);
    const b = new THREE.Mesh(g, mats);
    b.position.set(x, y, z);
    b.castShadow = b.receiveShadow = true;
    group.add(b);
    return b;
  };
  const tiled = (kind, args, u, v) =>
    cached(matCache, ['t', kind, args, u, v].join(), () => {
      const t = groundTex(kind, ...args).clone();
      t.repeat.set(u / 2, v / 2);
      t.needsUpdate = true;
      const m = new THREE.MeshLambertMaterial({ map: t });
      if (kind === 'lava') {
        m.emissive = c3(0xffffff);
        m.emissiveMap = t;
      }
      return m;
    });
  W.box = (group, x, y, z, w, h, d, kind, args, topKind, topArgs) => {
    const s = tiled(kind, args, d, h),
      f = tiled(kind, args, w, h),
      t = tiled(topKind || kind, topArgs || args, w, d);
    return faceBox(w, h, d, [s, s, t, t, f, f], group, x, y, z);
  };

  const BUILD = {
    house(m, group, p) {
      const { x, z, w = 4, d = 3, h = 2.6, style = 'timber', roof = 0xb05040, seed = 1 } = p,
        y = p.y ?? W.height(m, x, z),
        rh = p.rh ?? d * 0.55,
        key = ['house', w, h, style, seed, p.sign, p.wall, p.doorAt, p.shop, p.door, p.litChance].join();
      const lit = MOOD[m.mood]?.lamps || m.mood === 'dusk';
      let pic;
      const get = () => (pic = pic || G.facade(w, h, { ...p, style, seed, night: !!lit }));
      const front = pxMat(key + (lit ? 'L' : ''), () => get().wall, lit ? () => get().glow : () => new G.Px(2, 2));
      front.emissiveIntensity = lit ? (p.shop ? 0.55 : 1.2) : 0;
      const sideStyle = {
        timber: ['plaster', [0xe0d2b8]],
        stone: ['brick', [0x9c9cac]],
        brick: ['brick', [0xa8604c]],
        wood: ['planks', [0x9a7048]],
        sand: ['plaster', [0xd8b480]],
        dark: ['brick', [0x4c4060]],
        ice: ['plaster', [0xc0d8ee]],
        tokyo: ['plaster', [0x686c80]],
      }[style];
      const s = tiled(...sideStyle, d, h),
        top = tiled(style === 'tokyo' ? 'asphalt' : 'plaster', [style === 'tokyo' ? 0x505468 : 0x8a7a68], w, d);
      faceBox(w, h, d, [s, s, top, top, front, front], group, x, y, z - d / 2);
      if (style === 'tokyo') {
        W.box(group, x, y + h, z - 0.1, w + 0.1, 0.35, 0.2, 'plaster', [0x8a8ea0]);
        if (p.shop) return;
        W.box(group, x - w * 0.25, y + h, z - d * 0.6, 1, 0.8, 1, 'metal', [0x9098a8]);
        return;
      }
      if (style === 'sand') {
        W.box(group, x, y + h, z - d / 2, w + 0.3, 0.3, d + 0.3, 'plaster', [0xc89c68]);
        return;
      }
      // Gable roof with the ridge running left to right, so its tiles face the camera.
      const over = 0.35,
        L = w + over * 2,
        half = d / 2 + over,
        slope = Math.hypot(half, rh),
        rm = tiled('roof', [roof], L, slope),
        g = new THREE.BufferGeometry(),
        drop = (over * rh) / (d / 2 + over);
      const y0 = y + h - drop,
        y1 = y0 + rh + drop,
        zf = z + over,
        zb = z - d - over,
        zr = z - d / 2,
        xl = x - L / 2,
        xr = x + L / 2;
      const quad = (a, b, c2, e) => [...a, ...b, ...c2, ...a, ...c2, ...e];
      g.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(
          [
            ...quad([xl, y0, zf], [xr, y0, zf], [xr, y1, zr], [xl, y1, zr]),
            ...quad([xr, y0, zb], [xl, y0, zb], [xl, y1, zr], [xr, y1, zr]),
          ],
          3,
        ),
      );
      g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2));
      g.computeVertexNormals();
      const mesh = new THREE.Mesh(g, rm);
      mesh.castShadow = mesh.receiveShadow = true;
      group.add(mesh);
      const gb = new THREE.BufferGeometry(),
        e = w / 2;
      gb.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(
          [
            x + e,
            y + h,
            z,
            x + e,
            y + h,
            z - d,
            x + e,
            y + h + (rh * (d / 2)) / half,
            zr,
            x - e,
            y + h,
            z - d,
            x - e,
            y + h,
            z,
            x - e,
            y + h + (rh * (d / 2)) / half,
            zr,
          ],
          3,
        ),
      );
      gb.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 0.5, 0, 0, 1, 0, 0.5, 0.5], 2));
      gb.computeVertexNormals();
      group.add(new THREE.Mesh(gb, tiled(...sideStyle, 2, 2)));
      W.box(group, x, y1 - 0.08, zr, L, 0.14, 0.22, 'plaster', [mix(roof, 0x201020, 0.4)]);
      W.box(group, x, y0 - 0.05, zf - 0.02, L, 0.12, 0.08, 'plaster', [mix(roof, 0x201020, 0.55)]);
      if (p.chimney !== false) W.box(group, x + w * 0.28, y + h + rh * 0.35, zr - 0.3, 0.55, rh * 0.95, 0.5, 'brick', [0x9c6c5c]);
    },
    tower(m, group, p) {
      const { x, z, w = 2.4, h = 6, c = 0xa0a0b0, roof = 0x4860a0 } = p,
        y = p.y ?? W.height(m, x, z);
      W.box(group, x, y, z - w / 2, w, h, w, 'brick', [c]);
      W.box(group, x, y + h, z - w / 2, w + 0.4, 0.5, w + 0.4, 'brick', [mix(c, 0xffffff, 0.12)]);
      const lit = MOOD[m.mood]?.lamps || m.mood === 'dusk';
      for (let i = 1; i < h - 1; i += 1.8) {
        const b = new THREE.Mesh(
          new THREE.PlaneGeometry(0.4, 0.75),
          new THREE.MeshBasicMaterial({ color: lit ? c3(0xffc860).multiplyScalar(1.6) : c3(0x304058) }),
        );
        b.position.set(x, y + i + 0.6, z + 0.02);
        group.add(b);
      }
      if (roof) {
        const g = new THREE.ConeGeometry(w * 0.86, w * 1.5, 4, 1);
        g.rotateY(Math.PI / 4);
        const r = new THREE.Mesh(g, tiled('roof', [roof], w * 5, w * 1.6));
        r.position.set(x, y + h + 0.5 + w * 0.75, z - w / 2);
        r.castShadow = true;
        group.add(r);
      } else for (let i = -1; i <= 1; i++) W.box(group, x + i * w * 0.38, y + h + 0.5, z - 0.1, 0.45, 0.45, 0.35, 'brick', [c]);
    },
    wall(m, group, p) {
      const { x, z, w = 4, h = 2, d = 0.7, c = 0xa0a0b0 } = p,
        y = p.y ?? W.height(m, x, z);
      W.box(group, x, y, z - d / 2, w, h, d, p.kind || 'brick', [c]);
      if (p.crenel !== false)
        for (let i = 0; i < w - 0.3; i += 0.9) W.box(group, x - w / 2 + 0.3 + i, y + h, z - d / 2, 0.45, 0.4, d, p.kind || 'brick', [c]);
    },
    block(m, group, p) {
      const y = p.y ?? W.height(m, p.x, p.z);
      W.box(
        group,
        p.x,
        y,
        p.z - (p.d || 1) / 2,
        p.w || 1,
        p.h || 1,
        p.d || 1,
        p.kind || 'planks',
        [p.c || 0x9a7048],
        p.top,
        p.tc ? [p.tc] : undefined,
      );
    },
    fountain(m, group, p) {
      const y = W.height(m, p.x, p.z),
        ring = (r, h, yy, kind, c) => {
          const g = new THREE.CylinderGeometry(r, r, h, 10, 1);
          const o = new THREE.Mesh(g, tiled(kind, [c], r * 6.28, h));
          o.position.set(p.x, y + yy + h / 2, p.z);
          o.castShadow = o.receiveShadow = true;
          group.add(o);
        };
      ring(1.5, 0.5, 0, 'brick', 0xb0b0c0);
      const w = new THREE.Mesh(
        new THREE.CylinderGeometry(1.3, 1.3, 0.05, 10),
        new THREE.MeshLambertMaterial({ color: 0x58b0e0, emissive: 0x204868 }),
      );
      w.position.set(p.x, y + 0.5, p.z);
      group.add(w);
      ring(0.28, 1.3, 0.3, 'brick', 0xb0b0c0);
      ring(0.7, 0.2, 1.4, 'brick', 0xc0c0d0);
      m.live.push({ t: 'jet', x: p.x, y: y + 1.6, z: p.z });
    },
    rune(m, group, p) {
      const g = new THREE.PlaneGeometry(p.s || 3, p.s || 3);
      g.rotateX(-Math.PI / 2);
      const mt = cached(
        matCache,
        'rune' + p.c,
        () =>
          new THREE.MeshBasicMaterial({
            map: toTex(G.ART.rune(p.c || 0x80c0ff).canvas()),
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            color: new THREE.Color(1.6, 1.6, 1.6),
          }),
      );
      const o = new THREE.Mesh(g, mt);
      o.position.set(p.x, W.height(m, p.x, p.z) + 0.04, p.z);
      group.add(o);
      m.live.push({ t: 'spin', o });
    },
    window(m, group, p) {
      // tall lit window with a shaft of light falling into the room
      const y = p.y ?? 1.4,
        c = c3(p.c || 0xffe8b0),
        g = new THREE.PlaneGeometry(p.w || 1, p.h || 2.4),
        o = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c.clone().multiplyScalar(1.7), fog: false }));
      o.position.set(p.x, y + (p.h || 2.4) / 2, p.z + 0.03);
      group.add(o);
      for (const dx of [-0.02, 0]) W.box(group, p.x + dx, y, p.z + 0.06, 0.08, p.h || 2.4, 0.04, 'plaster', [0x403848]);
      ray(m, group, { x: p.x + 1.6, z: p.z + 2.2, y: 0, w: p.w || 1.2, h: 5.4, rot: 0.55, c: p.c || 0xffe8b0, k: 0.3 });
    },
    custom(m, group, p) {
      p.fn(m, group, W);
    },
  };

  const rayGeo = new THREE.PlaneGeometry(1, 1);
  rayGeo.translate(0, 0.5, 0);
  function ray(m, group, p) {
    const mt = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: { uTime, c: { value: c3(p.c) }, k: { value: p.k ?? 0.2 }, o: { value: (p.x * 7.3) % 6 } },
      vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader:
        'uniform float uTime, k, o; uniform vec3 c; varying vec2 v; void main(){ float e = smoothstep(0., .35, v.x) * smoothstep(1., .65, v.x); float s = .75 + .25 * sin(v.x * 22. + o + uTime * .3); gl_FragColor = vec4(c, e * s * smoothstep(0., .25, v.y) * smoothstep(1.05, .4, v.y) * k * (.8 + .2 * sin(uTime * .6 + o))); }',
    });
    const r = new THREE.Mesh(rayGeo, mt);
    r.position.set(p.x, p.y ?? 0, p.z);
    r.rotation.z = p.rot ?? 0.45;
    r.scale.set(p.w || 1.6, p.h || 9, 1);
    r.renderOrder = 5;
    group.add(r);
  }

  const glowTex = () =>
    cached(texCache, 'glow', () => {
      const c = document.createElement('canvas');
      c.width = c.height = 64;
      const x = c.getContext('2d'),
        g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.3, 'rgba(255,255,255,.35)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g;
      x.fillRect(0, 0, 64, 64);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    });
  const shadeTex = () =>
    cached(texCache, 'shade', () => {
      const p = new G.Px(24, 24);
      for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) if (Math.hypot(x - 11.5, y - 11.5) < 11.5) p.set(x, y, 0x080410);
      const t = toTex(p.canvas());
      return t;
    });
  W.glow = (group, x, y, z, c, s, k = 0.5) => {
    const o = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex(),
        color: c3(c).multiplyScalar(k),
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        transparent: true,
        fog: false,
      }),
    );
    o.position.set(x, y, z);
    o.scale.setScalar(s);
    group.add(o);
    return o;
  };

  W.make = (m) => {
    // builds a stage without showing it
    const group = new THREE.Group();
    m.live = [];
    m.group = group;
    m.actors = [];
    terrain(m, group);
    billboards(m, group);
    for (const p of m.props) if (BUILD[p.k]) BUILD[p.k](m, group, p);
    const mood = MOOD[m.mood] || MOOD.day;
    m.lamps = m.lamps || [];
    for (const l of m.lamps) if (l.glow !== 0 && mood.lamps) l.sprite = W.glow(group, l.x, l.y, l.z + 0.1, l.c, (l.r || 5) * 0.5, 0.35);
    if (mood.rays && m.rays !== 0) {
      const R = G.rng(m.seed || 5);
      for (let i = 0; i < (m.rays ?? Math.round(m.w / 7)); i++)
        ray(m, group, {
          x: R.range(3, m.w - 3),
          z: R.range(m.d * 0.25, m.d * 0.75),
          w: R.range(1, 2.6),
          h: R.range(8, 11),
          rot: 0.5,
          c: mood.rays,
          k: 0.13,
        });
    }
    return m;
  };
  W.show = (m) => {
    if (W.map) scene.remove(W.map.group);
    W.map = m;
    scene.add(m.group);
    W.mood(m.mood);
    W.weather(m.weather);
    for (const mt of matCache.values()) if (mt.uniforms?.lum) mt.uniforms.lum.value = MOOD[m.mood]?.lamps ? 0.45 : 1;
    W.want = null;
  };
  W.drop = (m) => {
    scene.remove(m.group);
    m.group.traverse((o) => {
      if (o.geometry && o.geometry !== card && o.geometry !== rayGeo) o.geometry.dispose();
      if (o.isInstancedMesh) o.dispose();
      if (o.userData.own) {
        o.material.map?.dispose();
        o.material.dispose();
      }
    });
    if (W.map === m) W.map = null;
  };

  // ---------- actors ----------
  const sheets = new Map();
  const lookKey = (l) => JSON.stringify(l);
  const personMat = (look) =>
    cached(
      sheets,
      lookKey(look),
      () =>
        new THREE.MeshLambertMaterial({
          map: toTex(G.personSheet(look).canvas()),
          alphaTest: 0.5,
          side: THREE.DoubleSide,
          emissive: 0xffffff,
          emissiveIntensity: 0,
        }),
    );
  class Actor {
    constructor(m, x, z, o) {
      this.map = m;
      this.x = x;
      this.z = z;
      this.dir = o.dir || 'd';
      this.t = Math.random() * 9;
      this.s = o.s || 1;
      this.lift = o.lift || 0;
      this.walk = false;
      this.vy = 0;
      this.hop = 0;
      this.pose = null;
      this.speed = o.speed || 1;
      this.o = o;
      if (o.look) {
        this.look = o.look;
        const F = G.FRAME;
        this.n = F.names.length;
        this.w = F.FW / PPU;
        this.hh = F.FH / PPU;
        this.foot = (F.FH - F.FOOT - 1) / PPU;
        this.mat = personMat(o.look).clone();
      } else {
        const px = o.px;
        this.n = 1;
        this.w = px.w / PPU;
        this.hh = px.h / PPU;
        this.foot = 1 / PPU;
        this.mat = new THREE.MeshLambertMaterial({
          map: toTex(px.canvas()),
          alphaTest: 0.5,
          side: THREE.DoubleSide,
          emissive: 0xffffff,
          emissiveIntensity: 0,
        });
      }
      if (o.glow) {
        this.mat.emissiveMap = this.mat.map;
        this.baseGlow = o.glow;
        this.mat.emissiveIntensity = o.glow;
      } else {
        this.baseGlow = 0;
      }
      this.mesh = new THREE.Mesh(cardGeo(0, 1 / this.n, false), this.mat);
      this.mesh.castShadow = true;
      this.mesh.userData.own = true;
      const sg = new THREE.PlaneGeometry(1, 1);
      sg.rotateX(-Math.PI / 2);
      this.shade = new THREE.Mesh(
        sg,
        cached(
          matCache,
          'shade',
          () =>
            new THREE.MeshBasicMaterial({
              map: shadeTex(),
              transparent: true,
              opacity: 0.3,
              depthWrite: false,
              polygonOffset: true,
              polygonOffsetFactor: -2,
            }),
        ),
      );
      const sw = o.shadow ?? (o.look ? 0.95 : this.w * 0.8);
      this.shade.scale.set(sw * this.s, 1, sw * 0.5 * this.s);
      m.group.add(this.mesh, this.shade);
      m.actors.push(this);
      this.y = W.height(m, x, z);
      this.frame(0);
      this.update(0);
    }
    frame(i, flip = false) {
      if (this.fi === i && this.ff === flip) return;
      this.fi = i;
      this.ff = flip;
      setUV(this.mesh.geometry, i / this.n, (i + 1) / this.n, flip);
    }
    face(dir) {
      this.dir = dir;
      return this;
    }
    faceTo(x, z) {
      const dx = x - this.x,
        dz = z - this.z;
      this.dir = Math.abs(dx) > Math.abs(dz) * 0.8 ? (dx > 0 ? 'r' : 'l') : dz > 0 ? 'd' : 'u';
      return this;
    }
    flash(v = 1.4, c = 0xffffff) {
      this.fl = v;
      this.mat.emissive.set(c);
      this.mat.emissiveMap = null;
      this.mat.needsUpdate = true;
    }
    remove() {
      this.map.group.remove(this.mesh, this.shade);
      this.mesh.geometry.dispose();
      const i = this.map.actors.indexOf(this);
      if (i >= 0) this.map.actors.splice(i, 1);
      this.gone = true;
    }
    update(dt) {
      this.t += dt * this.speed;
      if (this.path?.length) {
        // scripted walking
        const [tx, tz] = this.path[0],
          dx = tx - this.x,
          dz = tz - this.z,
          d = Math.hypot(dx, dz),
          st = (this.pace || 3.2) * dt;
        if (d <= st) {
          this.x = tx;
          this.z = tz;
          this.path.shift();
          if (!this.path.length) {
            this.walk = false;
            const f = this.done;
            this.done = null;
            f?.();
          }
        } else {
          this.x += (dx / d) * st;
          this.z += (dz / d) * st;
          this.walk = true;
          this.faceTo(tx, tz);
        }
      }
      const ty = this.o.y ?? W.height(this.map, this.x, this.z);
      this.y += (ty - this.y) * Math.min(1, dt * 14 || 1);
      if (this.hop > 0 || this.vy > 0) {
        this.vy -= dt * 16;
        this.hop = Math.max(0, this.hop + this.vy * dt);
        if (!this.hop) this.vy = 0;
      }
      if (this.fl) {
        this.fl = Math.max(0, this.fl - dt * 6);
        this.mat.emissiveIntensity = this.fl;
        if (!this.fl) {
          this.mat.emissive.set(0xffffff);
          this.mat.emissiveMap = this.baseGlow ? this.mat.map : null;
          this.mat.emissiveIntensity = this.baseGlow;
          this.mat.needsUpdate = true;
        }
      }
      let sx = 1,
        sy = 1;
      if (this.look) {
        const F = G.FRAME.index,
          left = this.dir === 'l';
        if (this.pose) {
          this.frame(F[this.pose], this.pose === 'win' ? false : left);
          if (this.pose === 'ready') sy = 1 + Math.sin(this.t * 3.4) * 0.012;
        } else {
          const v = this.dir === 'l' || this.dir === 'r' ? 's' : this.dir,
            k = this.walk ? [0, 1, 0, 2][Math.floor(this.t * 7.5) % 4] : 0;
          this.frame(F[v + k], left);
          if (!this.walk) sy = 1 + Math.sin(this.t * 2.6) * 0.01;
        }
      } else {
        this.frame(0, this.dir === 'l');
        const b = Math.sin(this.t * (this.o.fly ? 5 : 3));
        sy = 1 + b * (this.o.squash ?? 0.03);
        sx = 1 - b * (this.o.squash ?? 0.03);
        if (this.o.fly) this.lift = this.o.fly + Math.sin(this.t * 2.6) * 0.12;
      }
      this.mesh.scale.set(this.w * this.s * sx * (this.sx ?? 1), this.hh * this.s * sy * STRETCH * (this.sy ?? 1), 1);
      this.mesh.position.set(this.x + (this.ox || 0), this.y + this.lift + this.hop - this.foot * this.s, this.z + (this.oz || 0));
      this.shade.position.set(this.x + (this.ox || 0), this.y + 0.03, this.z + 0.02);
      this.shade.visible = this.mesh.visible && !this.o.noShade;
    }
  }
  W.person = (look, x, z, dir, o = {}) => new Actor(o.map || W.map, x, z, { look, dir, ...o });
  W.creature = (px, x, z, dir, o = {}) => new Actor(o.map || W.map, x, z, { px, dir, ...o });
  W.actor = Actor;

  // ---------- weather ----------
  const N = 170;
  let weather = null,
    pData;
  function makeParticles() {
    const g = new THREE.BufferGeometry();
    pData = { p: new Float32Array(N * 3), c: new Float32Array(N * 4), s: new Float32Array(N), v: [] };
    g.setAttribute('position', new THREE.BufferAttribute(pData.p, 3));
    g.setAttribute('col', new THREE.BufferAttribute(pData.c, 4));
    g.setAttribute('size', new THREE.BufferAttribute(pData.s, 1));
    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { k: { value: 600 }, line: { value: 0 } },
      vertexShader:
        'attribute vec4 col; attribute float size; varying vec4 c; uniform float k; void main(){ c = col; vec4 m = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * m; gl_PointSize = size * k / -m.z; }',
      fragmentShader:
        'varying vec4 c; uniform float line; void main(){ vec2 q = gl_PointCoord - .5; if (line > .5) { if (abs(q.x + q.y * .12) > .045) discard; } else if (max(abs(q.x), abs(q.y)) > .5) discard; gl_FragColor = c; }',
    });
    points = new THREE.Points(g, m);
    points.frustumCulled = false;
    points.renderOrder = 6;
  }
  const WEATHER = {
    leaves: { n: 26, c: [0x9ccc58, 0xd8b848, 0x78a848], s: 0.055, v: [0.9, -0.7, 0.2], sway: 1.2, a: 1 },
    petals: { n: 60, c: [0xffc0d8, 0xffe0ec, 0xf098b8], s: 0.06, v: [0.8, -0.6, 0.3], sway: 1, a: 1 },
    motes: { n: 50, c: [0xfff0c0], s: 0.045, v: [0.1, 0.06, 0], sway: 0.4, a: 0.7, glow: 1.4 },
    fireflies: { n: 40, c: [0xd8ff80, 0xa8f088], s: 0.075, v: [0, 0.03, 0], sway: 0.9, a: 1, glow: 2.6, blink: 1 },
    snow: { n: 170, c: [0xffffff], s: 0.055, v: [-0.7, -1.3, 0.2], sway: 0.6, a: 0.95 },
    rain: { n: 170, c: [0xa8c0f0], s: 0.85, v: [-1.4, -17, 0], sway: 0, a: 0.4, line: 1 },
    embers: { n: 70, c: [0xff9040, 0xffc860], s: 0.055, v: [0.3, 1.0, 0], sway: 0.8, a: 1, glow: 2.4 },
    sand: { n: 90, c: [0xf0d8a0], s: 0.05, v: [4, -0.2, 0.3], sway: 0.5, a: 0.6 },
    code: { n: 60, c: [0x60f0ff, 0x80a0ff], s: 0.07, v: [0, 1.4, 0], sway: 0, a: 0.9, glow: 1.8 },
  };
  W.weather = (name) => {
    weather = WEATHER[name] || null;
    scene.remove(points);
    if (!weather) return;
    scene.add(points);
    points.material.uniforms.line.value = weather.line ? 1 : 0;
    const R = G.dice;
    pData.v = [];
    for (let i = 0; i < N; i++) {
      const on = i < weather.n,
        c = c3(R.pick(weather.c)),
        k = weather.glow || 1;
      pData.v.push({ x: R.range(-17, 17), y: R.range(0, 10), z: R.range(-15, 12), o: R.range(0, 6.28), k: R.range(0.7, 1.3) });
      pData.c.set([c.r * k, c.g * k, c.b * k, on ? weather.a : 0], i * 4);
      pData.s[i] = on ? weather.s * R.range(0.7, 1.4) : 0;
    }
    points.geometry.attributes.col.needsUpdate = points.geometry.attributes.size.needsUpdate = true;
  };
  function moveWeather(dt) {
    if (!weather) return;
    const cx = W.cam.x,
      cz = W.cam.z,
      wrap = (v, a, b) => {
        const r = b - a;
        return ((((v - a) % r) + r) % r) + a;
      };
    pData.v.forEach((q, i) => {
      if (i >= weather.n) return;
      q.x += (weather.v[0] * q.k + Math.sin(W.time * 1.3 + q.o) * weather.sway) * dt;
      q.y += (weather.v[1] * q.k + Math.sin(W.time * 0.9 + q.o * 2) * weather.sway * 0.3) * dt;
      q.z += weather.v[2] * dt;
      pData.p[i * 3] = wrap(q.x - cx, -17, 17) + cx;
      pData.p[i * 3 + 1] = wrap(q.y, 0, 10) + W.cam.y;
      pData.p[i * 3 + 2] = wrap(q.z - cz, -15, 12) + cz;
      if (weather.blink) pData.c[i * 4 + 3] = Math.max(0, Math.sin(W.time * 1.4 + q.o));
    });
    points.geometry.attributes.position.needsUpdate = true;
    if (weather.blink) points.geometry.attributes.col.needsUpdate = true;
  }

  // ---------- short-lived effects ----------
  const fx = [];
  W.fx = (o) => {
    fx.push({ t: 0, life: 0.6, ...o });
    return o;
  };
  const sparkGeo = new THREE.PlaneGeometry(1, 1);
  W.burst = (x, y, z, c, n = 14, o = {}) => {
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(
          sparkGeo,
          new THREE.MeshBasicMaterial({
            color: c3(Array.isArray(c) ? G.dice.pick(c) : c).multiplyScalar(o.glow ?? 1.8),
            transparent: true,
            depthWrite: false,
            fog: false,
          }),
        ),
        a = G.dice.range(0, 6.28),
        sp = G.dice.range(0.4, 1) * (o.speed ?? 4),
        s = (G.dice.pick([1, 2, 2, 3]) / PPU) * (o.size ?? 1.4);
      m.position.set(x, y, z);
      m.scale.setScalar(s);
      m.renderOrder = 8;
      const v = [Math.cos(a) * sp, Math.sin(a) * sp * 0.8 + (o.up ?? 1.5), G.dice.range(-0.5, 0.5)];
      W.map.group.add(m);
      fx.push({
        t: 0,
        life: G.dice.range(0.35, 0.8) * (o.life ?? 1),
        step: (k, dt) => {
          v[1] -= (o.g ?? 7) * dt;
          m.position.x += v[0] * dt;
          m.position.y += v[1] * dt;
          m.position.z += v[2] * dt;
          m.material.opacity = 1 - k * k;
        },
        end: () => {
          m.parent?.remove(m);
          m.material.dispose();
        },
      });
    }
  };
  // Pixel shapes for hits: slash, ring, bolt, beam.
  W.shape = (kind, x, y, z, c, o = {}) => {
    const p = new G.Px(64, 64),
      hi = mix(c, 0xffffff, 0.6);
    if (kind === 'slash')
      for (let i = 0; i < 90; i++) {
        const a = -0.9 + (i / 90) * 2.4,
          w = Math.sin((i / 90) * Math.PI) * 9;
        for (let r = 26 - w; r < 27; r += 0.7) p.set(32 + Math.cos(a) * r, 32 + Math.sin(a) * r, r > 24 ? 0xffffff : r > 21 ? hi : c);
      }
    if (kind === 'pierce')
      for (let i = 0; i < 60; i++) {
        const w = i < 40 ? i / 14 : (60 - i) / 7;
        for (let j = -w; j <= w; j++) p.set(2 + i, 32 + j, Math.abs(j) < 1 ? 0xffffff : c);
      }
    if (kind === 'ring')
      for (let i = 0; i < 260; i++) {
        const a = i / 41.4;
        for (let r = 24; r < 28; r++) p.set(32 + Math.cos(a) * r, 32 + Math.sin(a) * r, r > 25 ? 0xffffff : c);
      }
    if (kind === 'star')
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * 6.283,
          L = i % 2 ? 14 : 30;
        for (let r = 0; r < L; r += 0.5)
          for (let w = -(1 - r / L) * 4; w <= (1 - r / L) * 4; w++)
            p.set(32 + Math.cos(a) * r - Math.sin(a) * w, 32 + Math.sin(a) * r + Math.cos(a) * w, r < L * 0.5 ? 0xffffff : c);
      }
    if (kind === 'bolt') {
      let xx = 34;
      for (let yy = 0; yy < 62; yy++) {
        if (yy % 9 === 0) xx += G.dice.int(-9, 9);
        xx = clamp(xx, 12, 52);
        for (let w = -3; w <= 3; w++) p.set(xx + w, yy, Math.abs(w) < 2 ? 0xffffff : c);
      }
    }
    if (kind === 'flame') {
      for (let i = 0; i < 5; i++)
        p.poly(
          [
            [8 + i * 10, 62],
            [13 + i * 10, G.dice.int(4, 26)],
            [20 + i * 10, 62],
          ],
          i % 2 ? c : hi,
          { flat: 3 },
        );
      p.poly(
        [
          [18, 62],
          [32, 26],
          [46, 62],
        ],
        0xfff0b0,
        { flat: 3 },
      );
    }
    if (kind === 'ice')
      for (let i = 0; i < 5; i++) {
        const h = G.dice.int(26, 56);
        p.poly(
          [
            [4 + i * 11, 62],
            [11 + i * 11, 62 - h],
            [17 + i * 11, 62],
          ],
          i % 2 ? hi : c,
          { flat: 3 },
        );
        p.line(11 + i * 11, 62 - h, 11 + i * 11, 60, 0xffffff);
      }
    if (kind === 'beam')
      for (let yy = 0; yy < 64; yy++)
        for (let w = -9; w <= 9; w++) p.set(32 + w, yy, Math.abs(w) < 4 ? 0xffffff : Math.abs(w) < 7 ? hi : c);
    if (kind === 'claw')
      for (let k = 0; k < 3; k++)
        for (let i = 0; i < 46; i++) {
          const w = Math.sin((i / 46) * Math.PI) * 3;
          for (let j = -w; j <= w; j++) p.set(12 + k * 12 + i * 0.4 + j, 8 + i, Math.abs(j) < 1 ? 0xffffff : c);
        }
    if (kind === 'heart') {
      p.ell(23, 25, 10, 10, c);
      p.ell(41, 25, 10, 10, c);
      p.poly(
        [
          [14, 29],
          [50, 29],
          [32, 52],
        ],
        c,
      );
    }
    if (kind === 'flag') {
      p.rect(20, 6, 3, 54, 0xc0a070);
      p.poly(
        [
          [23, 8],
          [54, 16],
          [23, 28],
        ],
        c,
        { flat: 3 },
      );
    }
    const tex = toTex(p.canvas()),
      mt = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        depthWrite: false,
        depthTest: o.depth ?? false,
        fog: false,
        color: new THREE.Color(1.5, 1.5, 1.5),
      }),
      m = new THREE.Mesh(sparkGeo, mt),
      s = o.s ?? 2.2;
    m.position.set(x, y, z);
    m.rotation.z = o.rot ?? 0;
    if (o.flip) m.scale.x = -1;
    m.renderOrder = 7;
    W.map.group.add(m);
    fx.push({
      t: 0,
      life: o.life ?? 0.32,
      step: (k) => {
        const g = o.grow ? 0.3 + k * o.grow : 0.85 + k * 0.35;
        m.scale.set((o.flip ? -1 : 1) * s * g * (kind === 'beam' ? 1 - k * 0.7 : 1), s * (kind === 'beam' || kind === 'bolt' ? 2.6 : g), 1);
        mt.opacity = k < 0.4 ? 1 : 1 - (k - 0.4) / 0.6;
        if (o.rise) m.position.y = y + k * o.rise;
      },
      end: () => {
        m.parent?.remove(m);
        tex.dispose();
        mt.dispose();
      },
    });
  };

  // ---------- frame ----------
  W.look = (x, z, y = null) => {
    W.cam.x = x;
    W.cam.z = z;
    W.cam.y = y ?? (W.map ? W.height(W.map, x, z) : 0);
    W.want = null;
  };
  W.tween = (to, secs) =>
    new Promise((res) => {
      const from = { ...W.cam };
      W.want = null;
      fx.push({
        t: 0,
        life: secs,
        step: (k) => {
          const e = k * k * (3 - 2 * k);
          for (const n in to) W.cam[n] = lerp(from[n], to[n], e);
        },
        end: () => {
          Object.assign(W.cam, to);
          res();
        },
      });
    });
  W.u = () => post.u;
  W.screen = (x, y, z) => {
    const v = new V3(x, y, z).project(camera);
    return [((v.x + 1) / 2) * W.size[0], ((1 - v.y) / 2) * W.size[1]];
  };
  // Where a screen point meets the ground, for click-to-walk.
  W.pick = (sx, sy) => {
    const r = new THREE.Raycaster();
    r.setFromCamera(new THREE.Vector2((sx / W.size[0]) * 2 - 1, 1 - (sy / W.size[1]) * 2), camera);
    const o = r.ray.origin,
      d = r.ray.direction;
    for (let t = 5; t < 60; t += 0.1) {
      const x = o.x + d.x * t,
        y = o.y + d.y * t,
        z = o.z + d.z * t;
      if (y <= W.height(W.map, x, z) + 0.02) return [x, z];
    }
    return null;
  };
  W.update = (dt) => {
    W.time += dt;
    uTime.value = W.time;
    const m = W.map;
    if (!m) return;
    if (W.want) {
      const k = 1 - Math.exp(-dt * 5);
      for (const n in W.want) W.cam[n] += (W.want[n] - W.cam[n]) * k;
    }
    for (const a of [...m.actors]) a.update(dt);
    for (const l of m.live) {
      if (l.t === 'spin') l.o.rotation.y += dt * 0.4;
      if (l.t === 'jet' && Math.random() < dt * 30)
        W.burst(l.x, l.y, l.z, [0xd8f4ff, 0x90d0f0], 1, { speed: 1, up: 1.6, glow: 1, life: 1 });
      if (l.fn) l.fn(dt);
    }
    for (let i = fx.length - 1; i >= 0; i--) {
      const f = fx[i];
      f.t += dt;
      f.step?.(Math.min(1, f.t / f.life), dt);
      if (f.t >= f.life) {
        fx.splice(i, 1);
        f.end?.();
      }
    }
    moveWeather(dt);
    W.shake = Math.max(0, W.shake - dt * 2.4);
    const c = W.cam,
      sh = W.shake * 0.35,
      jx = (Math.random() - 0.5) * sh,
      jy = (Math.random() - 0.5) * sh;
    // Narrow screens step back, and then widen the lens, until at least W.half tiles fit on either side.
    const tan = Math.tan((c.fov * Math.PI) / 360),
      short = (W.half * c.dist) / 19 / (c.dist * tan * camera.aspect),
      back = Math.max(1, Math.min(1.35, short)),
      dist = c.dist * back,
      fov = (Math.atan(tan * Math.max(1, short / back)) * 360) / Math.PI;
    scene.fog.near = W.moodNow.near + dist - c.dist;
    scene.fog.far = W.moodNow.far + dist - c.dist;
    const cy = Math.sin(c.pitch) * dist,
      cr = Math.cos(c.pitch) * dist,
      lift = camera.aspect < 0.9 ? W.lift : 0;
    if (lift) camera.setViewOffset(W.size[0], W.size[1], 0, W.size[1] * lift, W.size[0], W.size[1]);
    else if (camera.view) camera.clearViewOffset();
    camera.fov = fov;
    camera.position.set(c.x + Math.sin(c.yaw) * cr + jx, c.y + 0.9 + cy + jy, c.z + Math.cos(c.yaw) * cr);
    camera.lookAt(c.x + jx, c.y + 0.9 + jy, c.z);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const d = W.moodNow.dir;
    const snap = (v) => Math.round(v * 27) / 27;
    sun.position.set(snap(c.x) + d[0] * 2, c.y + d[1] * 2, snap(c.z) - 3 + d[2] * 2);
    sun.target.position.set(snap(c.x), c.y, snap(c.z) - 3);
    const near = m.lamps.map((l) => [l, (l.x - c.x) ** 2 + (l.z - c.z) ** 2]).sort((a, b) => a[1] - b[1]);
    pool.forEach((p, i) => {
      const l = near[i]?.[0];
      if (!l || near[i][1] > 420) {
        p.intensity = 0;
        return;
      }
      p.position.set(l.x, l.y, l.z + (l.dz ?? 0.35));
      p.color.set(l.c);
      p.distance = l.r || 6;
      const f = l.flick ? 0.85 + Math.sin(W.time * 11 + i * 2) * 0.08 + Math.sin(W.time * 23 + i) * 0.07 : 1;
      p.intensity = (l.i || 6) * f * (W.moodNow.lamps ? 1 : W.moodName === 'dusk' ? 0.5 : 0.12);
      if (l.sprite) l.sprite.material.opacity = f;
    });
    points.material.uniforms.k.value = renderer.domElement.height / 2 / Math.tan((fov * Math.PI) / 360);
    post.u.focus.value = dist;
    post.u.range.value = c.range ?? 4.6;
    post.u.dof.value = W.blur;
  };
  W.render = () => post.render();
})();
