// Entrada animada del título del inicio, al estilo de dagartestudio.com:
// el título entra grande y desenfocado, las palabras aparecen desparramadas y con las letras
// mezcladas, se ordenan y caen en su lugar con un rebote; después bajan el menú, el texto,
// los botones y la tarjeta. Cualquier scroll, toque o tecla la termina de una.
// Al pasar el mouse por una palabra del título, sus letras se vuelven a mezclar un instante.
// Sin librerías: Web Animations API. Si el usuario pide menos movimiento, no se anima nada.
(function () {
  const root = document.documentElement;
  const title = document.querySelector(".hero h1");
  const words = title ? Array.from(title.querySelectorAll(".intro-word")) : [];

  const done = () => root.classList.remove("intro-wait", "intro-run");
  if (!title || !words.length || !("animate" in Element.prototype)) return done();

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Mezcla las letras de `text`: las que quedan antes de `progress` (0 a 1) ya están en su
  // lugar, el resto se baraja entre sí. Es lo que hace que la palabra se "ordene" de izquierda
  // a derecha.
  function scramble(text, progress, rand) {
    const chars = [...text];
    const fixed = Math.floor(Math.min(1, Math.max(0, progress)) * chars.length);
    const idx = [];
    chars.forEach((c, i) => { if (i >= fixed && /\p{L}/u.test(c)) idx.push(i); });
    const pool = idx.map((i) => chars[i]);
    if (pool.length === 1) pool[0] = "abcdefghijklmnopqrstuvwxyz"[Math.floor(rand() * 26)];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    idx.forEach((pos, k) => { chars[pos] = pool[k]; });
    return chars.join("");
  }

  // Curvas equivalentes a las de GSAP que usa la referencia.
  const EASE = {
    expoOut: "cubic-bezier(0.16, 1, 0.3, 1)",
    power3Out: "cubic-bezier(0.215, 0.61, 0.355, 1)",
    backOut: "cubic-bezier(0.34, 1.6, 0.64, 1)",
    power1InOut: "cubic-bezier(0.45, 0, 0.55, 1)",
  };

  // Desde dónde arranca cada palabra (en % de su propio tamaño) y con qué giro.
  const SCATTER = [
    { x: -45, y: -120, r: -10 },
    { x: 35, y: -165, r: 8 },
    { x: 170, y: -70, r: 16 },
    { x: -30, y: 70, r: -6 },
    { x: 25, y: 110, r: 7 },
  ];

  // Mezcla de letras al pasar el mouse (solo con mouse de verdad).
  function hoverScramble() {
    if (reduced || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const running = new Set();
    title.addEventListener("pointerover", (e) => {
      const word = e.target.closest && e.target.closest(".intro-word");
      const node = word && word.firstChild;
      if (!word || running.has(word) || !node || node.nodeType !== 3) return;
      const text = node.data;
      const start = performance.now();
      let last = 0;
      running.add(word);
      word.style.width = word.offsetWidth + "px";
      (function tick(now) {
        const p = (now - start) / 450;
        if (p >= 1) {
          node.data = text;
          word.style.removeProperty("width");
          running.delete(word);
          return;
        }
        if (now - last >= 50) { last = now; node.data = scramble(text, p, Math.random); }
        requestAnimationFrame(tick);
      })(start);
    });
  }

  // Sin animación de entrada: con menos movimiento, si la página no arranca arriba de todo
  // o si se llegó con un #ancla.
  if (reduced || window.scrollY > 0 || location.hash) {
    done();
    hoverScramble();
    return;
  }

  const desktop = window.matchMedia("(min-width: 861px)").matches;
  const header = document.querySelector(".site-header");
  const sub = document.querySelector(".hero-sub");
  const actions = document.querySelector(".hero-text .hero-actions");
  const pill = document.querySelector(".hero-text .pill");
  const visual = document.querySelector(".hero-visual");
  const gradLine = title.querySelector(".gr");

  const anims = [];
  const texts = [];
  let finished = false;
  let rafId = 0;

  const add = (el, frames, opts) => {
    if (!el) return;
    anims.push(el.animate(frames, Object.assign({ fill: "both" }, opts)));
  };
  const ms = (s) => s * 1000;

  function finish() {
    if (finished) return;
    finished = true;
    cancelAnimationFrame(rafId);
    anims.forEach((a) => a.cancel());
    texts.forEach(({ node, text, word }) => { node.data = text; word.style.removeProperty("width"); });
    ["wheel", "touchstart", "pointerdown", "keydown"].forEach((ev) => window.removeEventListener(ev, finish));
    done();
    hoverScramble();
  }

  function play() {
    // Ancho fijo por palabra mientras las letras se mezclan, para que la línea no tiemble.
    words.forEach((w) => {
      const node = w.firstChild;
      if (node && node.nodeType === 3) {
        w.style.width = w.offsetWidth + "px";
        texts.push({ node, text: node.data, word: w });
      }
    });

    // 1. El título entra grande, transparente y desenfocado.
    add(title, [
      { transform: `scale(${desktop ? 2.4 : 1.7})`, opacity: 0, filter: `blur(${desktop ? 16 : 8}px)` },
      { transform: "scale(1)", opacity: 1, filter: "blur(0px)" },
    ], { duration: ms(1.3), easing: EASE.expoOut });

    words.forEach((w, i) => {
      const s = SCATTER[i] || { x: 0, y: 0, r: 0 };
      const x = s.x * (desktop ? 1 : 0.5);
      // 2. Cada palabra aparece de a una...
      add(w, [{ opacity: 0 }, { opacity: 1 }], {
        duration: ms(0.6), delay: ms(0.1 + i * 0.09), easing: EASE.power3Out,
      });
      // 3. ...y desde su lugar desparramado cae en su sitio con rebote.
      add(w, [
        { transform: `translate(${x}%, ${s.y}%) rotate(${s.r}deg) scale(0.7)` },
        { transform: "none" },
      ], { duration: ms(0.9), delay: ms(1 + i * 0.05), easing: EASE.backOut });
    });

    // 4. La línea con degradé arranca blanca y se tiñe.
    if (gradLine) {
      add(gradLine, [{ color: "#ffffff" }, { color: "rgba(255,255,255,0)" }], {
        duration: ms(0.8), delay: ms(1.1), easing: EASE.power1InOut,
      });
    }

    // 5. Baja el menú y aparece el resto del hero.
    add(header, [{ transform: "translateY(-100%)" }, { transform: "none" }], {
      duration: ms(0.7), delay: ms(1.7), easing: EASE.power3Out,
    });
    add(pill, [{ opacity: 0, transform: "translateY(-10px)" }, { opacity: 1, transform: "none" }], {
      duration: ms(0.6), delay: ms(1.8), easing: EASE.power3Out,
    });
    add(sub, [
      { opacity: 0, transform: "translateY(24px)", clipPath: "inset(0% 0% 100% 0%)" },
      { opacity: 1, transform: "none", clipPath: "inset(0% 0% 0% 0%)" },
    ], { duration: ms(0.8), delay: ms(1.95), easing: EASE.power3Out });
    add(actions, [{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }], {
      duration: ms(0.6), delay: ms(2.2), easing: EASE.power3Out,
    });
    add(visual, [{ opacity: 0, transform: "translateY(40px)" }, { opacity: 1, transform: "none" }], {
      duration: ms(0.9), delay: ms(2.25), easing: EASE.power3Out,
    });

    // Las letras de cada palabra se mezclan y se van ordenando.
    const t0 = performance.now();
    let last = 0;
    (function tick(now) {
      if (finished) return;
      const draw = now - last >= 50;
      if (draw) last = now;
      let pending = false;
      texts.forEach(({ node, text }, i) => {
        const start = ms(0.1 + i * 0.09);
        const dur = ms(1.1 + i * 0.12);
        const t = Math.min(1, Math.max(0, (now - t0 - start) / dur));
        if (t < 1) pending = true;
        const p = t * t; // power1.in
        if (t >= 1) { if (node.data !== text) node.data = text; }
        else if (draw) node.data = scramble(text, p, Math.random);
      });
      if (pending) rafId = requestAnimationFrame(tick);
    })(t0);

    root.classList.remove("intro-wait");
    ["wheel", "touchstart", "pointerdown", "keydown"].forEach((ev) =>
      window.addEventListener(ev, finish, { passive: true })
    );
    Promise.all(anims.map((a) => a.finished)).then(finish, () => {});
  }

  // Espera la tipografía (máximo 0,8 s) para que los anchos sean los definitivos.
  const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  Promise.race([fontsReady, new Promise((r) => setTimeout(r, 800))]).then(() => {
    if (window.scrollY > 0) return finish();
    play();
  });
})();
