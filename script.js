
    // Fond animé : halos gris et lignes lumineuses.
    const mesh = document.getElementById("mesh-canvas");
    const mctx = mesh.getContext("2d");
    const pierce = document.getElementById("pierce-canvas");
    const pctx = pierce.getContext("2d");
    const trail = document.createElement("canvas");
    const tctx = trail.getContext("2d");

    let w = 0, h = 0, dpr = 1, time = 0;
    let pointerX = innerWidth / 2, pointerY = innerHeight / 2;
    let currentX = pointerX, currentY = pointerY, hasMoved = false;

    const lights = [
      { x: .2, y: .28, r: .48, a: .13, phase: 0 },
      { x: .78, y: .72, r: .52, a: .15, phase: 2.1 },
      { x: .62, y: .18, r: .34, a: .08, phase: 4.2 }
    ];
    const blobs = [
      { x: 0, y: 0, rx: 140, ry: 100, speed: 1.4, phase: 0 },
      { x: 45, y: -25, rx: 100, ry: 78, speed: 1.8, phase: 1.5 },
      { x: -48, y: 25, rx: 108, ry: 75, speed: 1.6, phase: 2.8 },
      { x: 18, y: 38, rx: 82, ry: 68, speed: 2.1, phase: 4.1 }
    ];

    function resize() {
      dpr = Math.min(devicePixelRatio || 1, 1.25);
      w = innerWidth; h = innerHeight;
      [mesh, pierce, trail].forEach(canvas => {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        canvas.style.width = w + "px";
        canvas.style.height = h + "px";
      });
      mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      tctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    addEventListener("resize", resize);
    resize();

    function movePointer(x, y) {
      pointerX = x; pointerY = y; hasMoved = true;
    }
    addEventListener("mousemove", e => movePointer(e.clientX, e.clientY), { passive: true });
    addEventListener("touchmove", e => {
      if (e.touches[0]) movePointer(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });

    // Fumée procédurale : nappes diffuses + volutes qui dérivent lentement.
    const smokeWisps = Array.from({ length: 16 }, (_, i) => ({
      x: ((i * 0.61803398875) % 1) * 1.25 - .12,
      y: ((i * 0.41421356237) % 1) * 1.15 - .08,
      size: 90 + (i % 7) * 42,
      speed: .12 + (i % 5) * .035,
      phase: i * 2.17,
      alpha: .025 + (i % 4) * .012
    }));

    function drawBackground() {
      mctx.fillStyle = "#08090a";
      mctx.fillRect(0, 0, w, h);
      const base = Math.max(w, h);

      // Grandes nappes de brouillard argenté.
      const clouds = [
        { x: .16, y: .32, r: .58, a: .22, p: .3 },
        { x: .82, y: .62, r: .64, a: .20, p: 2.1 },
        { x: .52, y: .10, r: .42, a: .12, p: 4.2 },
        { x: .48, y: .92, r: .48, a: .15, p: 1.2 }
      ];
      clouds.forEach(c => {
        const x = (c.x + Math.sin(time * .16 + c.p) * .10) * w;
        const y = (c.y + Math.cos(time * .13 + c.p) * .09) * h;
        const r = c.r * base;
        const g = mctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, `rgba(218,222,226,${c.a})`);
        g.addColorStop(.28, `rgba(155,162,169,${c.a * .55})`);
        g.addColorStop(.68, `rgba(92,99,106,${c.a * .16})`);
        g.addColorStop(1, "rgba(30,33,36,0)");
        mctx.fillStyle = g;
        mctx.fillRect(0, 0, w, h);
      });

      // Volutes organiques, légèrement floues et déformées par le temps.
      mctx.save();
      mctx.filter = "blur(22px)";
      smokeWisps.forEach((s, i) => {
        const drift = time * s.speed;
        const x = ((s.x + drift * .035 + 1.25) % 1.25 - .12) * w;
        const y = (s.y + Math.sin(time * .22 + s.phase) * .10) * h;
        const rx = s.size * (w < 700 ? .72 : 1.35);
        const ry = s.size * .42;
        mctx.save();
        mctx.translate(x, y);
        mctx.rotate(Math.sin(time * .12 + s.phase) * .42);
        const g = mctx.createRadialGradient(0, 0, 2, 0, 0, rx);
        g.addColorStop(0, `rgba(226,230,233,${s.alpha})`);
        g.addColorStop(.42, `rgba(151,158,165,${s.alpha * .58})`);
        g.addColorStop(1, "rgba(90,96,102,0)");
        mctx.fillStyle = g;
        mctx.beginPath(); mctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); mctx.fill();
        mctx.restore();
      });
      mctx.restore();

      // Un léger contraste au centre donne de la profondeur au noir.
      const vignette = mctx.createRadialGradient(w*.5, h*.48, base*.12, w*.5, h*.48, base*.8);
      vignette.addColorStop(0, "rgba(0,0,0,0)");
      vignette.addColorStop(1, "rgba(0,0,0,.62)");
      mctx.fillStyle = vignette;
      mctx.fillRect(0, 0, w, h);
    }

    function drawWhiteSurface() {
      pctx.save();
      pctx.globalCompositeOperation = "source-over";
      pctx.fillStyle = "#f7f7f5";
      pctx.fillRect(0, 0, w, h);

      const left = Math.max(34, w * .105);
      const top = Math.max(100, h * .285);
      pctx.textAlign = "left";
      pctx.textBaseline = "alphabetic";
      pctx.fillStyle = "#777";
      pctx.font = `700 ${Math.max(9, Math.min(12, w * .011))}px Inter, sans-serif`;
      pctx.letterSpacing = "3px";
      pctx.fillText("PORTFOLIO  /  AUDIOVISUEL", left + 4, top - 48);

      const size = Math.max(42, Math.min(w * .092, 126));
      pctx.fillStyle = "#101010";
      pctx.font = `normal ${size}px "Archivo Black", Impact, sans-serif`;
      pctx.letterSpacing = `${Math.max(-5, -size*.055)}px`;
      pctx.fillText("MÉLINA", left, top + size * .20);
      pctx.font = `normal ${Math.max(25, size * .48)}px "Archivo Black", Impact, sans-serif`;
      pctx.fillText("ALVES PORTELA", left + 3, top + size * .82);

      pctx.fillStyle = "#777";
      pctx.font = "600 10px Inter, sans-serif";
      pctx.letterSpacing = "2px";
      pctx.fillText("IMAGE  ·  MONTAGE  ·  CRÉATION", left + 4, top + size * 1.34);

      pctx.textAlign = "center";
      pctx.fillStyle = "#777";
      pctx.font = "700 9px Inter, sans-serif";
      pctx.letterSpacing = "2px";
      pctx.fillText("DÉPLACE LA SOURIS POUR RÉVÉLER", w / 2, h - 38);

      pctx.globalCompositeOperation = "destination-out";
      pctx.drawImage(trail, 0, 0, w, h);
      pctx.restore();
    }

    function stampHole(cx, cy) {
      const scale = w < 640 ? .82 : 1;
      blobs.forEach(blob => {
        const bx = cx + blob.x * scale + Math.cos(time * blob.speed + blob.phase) * 24 * scale;
        const by = cy + blob.y * scale + Math.sin(time * blob.speed * .9 + blob.phase) * 19 * scale;
        const rx = blob.rx * scale, ry = blob.ry * scale;
        const radius = Math.max(rx, ry);
        tctx.save();
        tctx.translate(bx, by);
        tctx.scale(rx / radius, ry / radius);
        const grad = tctx.createRadialGradient(0, 0, radius * .22, 0, 0, radius);
        grad.addColorStop(0, "rgba(0,0,0,1)");
        grad.addColorStop(.72, "rgba(0,0,0,.95)");
        grad.addColorStop(1, "rgba(0,0,0,0)");
        tctx.fillStyle = grad;
        tctx.beginPath(); tctx.arc(0, 0, radius, 0, Math.PI * 2); tctx.fill();
        tctx.restore();
      });
    }

    // Boucle allégée : rendu plafonné à environ 30 images/seconde.
    // La fumée reste animée, mais le navigateur ne recalcule plus chaque couche à 60 FPS.
    let lastFrame = 0;
    let animationId = 0;
    const frameInterval = 1000 / 30;

    function animate(timestamp) {
      animationId = requestAnimationFrame(animate);
      if (document.hidden || timestamp - lastFrame < frameInterval) return;

      const delta = lastFrame ? Math.min((timestamp - lastFrame) / 1000, .05) : 1 / 30;
      lastFrame = timestamp;
      time += delta;

      drawBackground();

      if (!document.body.classList.contains("all-open")) {
        currentX += (pointerX - currentX) * .22;
        currentY += (pointerY - currentY) * .22;

        tctx.globalCompositeOperation = "destination-out";
        tctx.fillStyle = "rgba(0,0,0,.055)";
        tctx.fillRect(0, 0, w, h);
        if (hasMoved) {
          tctx.globalCompositeOperation = "source-over";
          stampHole(currentX, currentY);
        }
        drawWhiteSurface();
      } else {
        pctx.clearRect(0, 0, w, h);
      }
    }

    animationId = requestAnimationFrame(animate);

    // Suspendre totalement les animations lorsque l'onglet n'est pas visible.
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        cancelAnimationFrame(animationId);
      } else {
        lastFrame = 0;
        animationId = requestAnimationFrame(animate);
      }
    });

    // Ouvrir ou retirer la surface blanche.
    const toggleBtn = document.getElementById("toggle-open-btn");
    function setAllOpen(open) {
      document.body.classList.toggle("all-open", open);
      toggleBtn.textContent = open ? "Refermer" : "Tout ouvrir";
      toggleBtn.setAttribute("aria-pressed", String(open));
    }
    if (matchMedia("(max-width: 768px), (pointer: coarse)").matches) setAllOpen(true);
    toggleBtn.addEventListener("click", () => setAllOpen(!document.body.classList.contains("all-open")));

    // Navigation entre les panneaux.
    function closePanels() {
      document.querySelectorAll(".detail-overlay").forEach(panel => panel.classList.remove("is-active"));
      document.body.style.overflow = "";
    }
    document.querySelectorAll("[data-open]").forEach(button => {
      button.addEventListener("click", () => {
        closePanels();
        document.getElementById("panel-" + button.dataset.open)?.classList.add("is-active");
        document.body.style.overflow = "hidden";
      });
    });
    document.querySelectorAll("[data-close]").forEach(button => button.addEventListener("click", closePanels));

    // Tiroir de personnalisation.
    const drawer = document.getElementById("editor-drawer");
    document.getElementById("open-editor-btn").addEventListener("click", () => drawer.classList.add("is-open"));
    document.getElementById("close-editor-btn").addEventListener("click", () => drawer.classList.remove("is-open"));

    const toast = document.getElementById("toast");
    let toastTimer;
    function showToast(message) {
      toast.textContent = message;
      toast.classList.add("show");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
    }

    document.getElementById("editor-form").addEventListener("submit", event => {
      event.preventDefault();
      const name = document.getElementById("input-name").value.trim() || "MÉLINA ALVES PORTELA";
      const role = document.getElementById("input-role").value.trim() || "PORTFOLIO AUDIOVISUEL";
      const city = document.getElementById("input-city").value.trim() || "PARIS · FRANCE";
      const email = document.getElementById("input-email").value.trim();

      document.getElementById("under-name").innerHTML = "";
      const nameLine = document.createElement("span");
      nameLine.textContent = name.toUpperCase();
      document.getElementById("under-name").appendChild(nameLine);
      const secondLine = document.createElement("span");
      secondLine.textContent = "PORTFOLIO.";
      document.getElementById("under-name").appendChild(secondLine);

      document.getElementById("under-role").textContent = role.toUpperCase();
      document.getElementById("under-city").textContent = city.toUpperCase();
      document.getElementById("panel-city").textContent = city;
      document.getElementById("panel-role").textContent = role;
      document.getElementById("footer-copy").textContent = "© 2026 " + name.toUpperCase();
      if (email) {
        document.getElementById("footer-email").textContent = email;
        const link = document.getElementById("panel-email-display");
        link.textContent = email + " ↗";
        link.href = "mailto:" + email;
      }
      document.title = name.toUpperCase() + " — PORTFOLIO AUDIOVISUEL";
      drawer.classList.remove("is-open");
      showToast("Informations mises à jour");
    });

    document.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        closePanels();
        drawer.classList.remove("is-open");
      }
    });
  
