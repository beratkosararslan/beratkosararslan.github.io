/* ==========================================================================
   ETKİLEŞİMLİ 3B FİBONACCİ KÜRESİ & UZAY BOŞLUĞU DAĞILIMI (SOFT-SPA)
   Saf HTML5 Canvas + Vanilla JS · Harici Kütüphane Yok
   ========================================================================== */

(() => {
  if (window.__sphereBgInitialized) return;
  window.__sphereBgInitialized = true;

  /* ------------------------------------------------------------------------
1. YAPILANDIRMA
     ------------------------------------------------------------------------ */
  const CONFIG = {
    desktopParticles: 420,
    mobileParticles: 220,
    mobileBreakpoint: 860,
    stackBreakpoint: 900,
    maxDpr: 2,
    frameMinMs: 1000 / 62, // ~60 FPS sınırı
    fov: 620,
    idleSpeedY: 0.0038,
    idleSpeedX: 0.001,
    hoverMaxSpeed: 0.02,
    hoverZoneMultiplier: 1.45,
    dispersedOpacity: 0.32,
    // Mevcut tema: ~%75 yumuşak gümüş/buz grisi, ~%25 bordo vurgu
    silverColor: "203, 214, 220",   // #CBD6DC
    burgundyColor: "209, 96, 117"   // #D16075
  };

  /* ------------------------------------------------------------------------
2. SABİT CANVAS KATMANI
     ------------------------------------------------------------------------ */
  let canvas = document.getElementById("bg-canvas");
  if (!canvas) {
    canvas = document.createElement("canvas");
    canvas.id = "bg-canvas";
    canvas.setAttribute("aria-hidden", "true");
    document.body.prepend(canvas);
  }

  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;

  /* ------------------------------------------------------------------------
3. DURUM DEĞİŞKENLERİ
     ------------------------------------------------------------------------ */
  let width = 0;
  let height = 0;
  let centerX = 0;
  let centerY = 0;

  let sphereOffsetX = 0;
  let sphereOffsetY = 0;
  let sphereRadius = 150;

  const checkIsHome = () => Boolean(document.querySelector("main .hero"));
  let isSphereMode = checkIsHome();
  // İlk açılışta toplanma hissi için dağınık parlaklıktan başla
  let currentOpacityMult = CONFIG.dispersedOpacity;

  let particles = [];
  let currentCount = 0;

  let rotY = 0;
  let rotX = 0.2;
  let velY = CONFIG.idleSpeedY;
  let velX = CONFIG.idleSpeedX;

  const mouse = { x: 0, y: 0, active: false };
  let rafId = null;
  let lastFrameTime = 0;

  /* ------------------------------------------------------------------------
4. KÜRE KONUMU (DOĞRUDAN #sphere-slot MERKEZİNE KİLİTLİ)
     ------------------------------------------------------------------------ */
  function updateSphereAnchor() {
    const slot = document.getElementById("sphere-slot");

    if (slot) {
      const rect = slot.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        sphereOffsetX = rect.left + rect.width / 2 - centerX;
        sphereOffsetY = rect.top + rect.height / 2 - centerY;
        sphereRadius = Math.min(160, Math.max(85, Math.min(rect.width, rect.height) * 0.44));
        return;
      }
    }

    // Alt sayfadayken pencere yeniden boyutlanırsa güvenli varsayılan
    sphereRadius = width > CONFIG.stackBreakpoint ? 150 : 102;
    sphereOffsetX = width > CONFIG.stackBreakpoint ? Math.min(width * 0.2, 240) : 0;
    sphereOffsetY = 0;
  }

  /* ------------------------------------------------------------------------
5. FİBONACCİ KÜRESİ & RASTGELE 3B UZAY KOORDİNATLARI
     ------------------------------------------------------------------------ */
  function createParticles(count, startDispersed = false) {
    const list = new Array(count);
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const spawnInSphere = isSphereMode && !startDispersed;

    for (let i = 0; i < count; i++) {
      const y = 1 - (i / Math.max(1, count - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;

      const nx = Math.cos(theta) * r;
      const ny = y;
      const nz = Math.sin(theta) * r;

      // Dağınık mod ve ilk açılış için tamamen rastgele 3B derin uzay koordinatları
      const sx = (Math.random() - 0.5) * width * 1.25;
      const sy = (Math.random() - 0.5) * height * 1.25;
      const sz = (Math.random() - 0.5) * 650;

      const isAccent = Math.random() < 0.25;

      list[i] = {
        x: spawnInSphere ? nx * sphereRadius : sx,
        y: spawnInSphere ? ny * sphereRadius : sy,
        z: spawnInSphere ? nz * sphereRadius : sz,
        ox: spawnInSphere ? sphereOffsetX : 0,
        oy: spawnInSphere ? sphereOffsetY : 0,
        nx,
        ny,
        nz,
        sx,
        sy,
        sz,
        ease: 0.045 + Math.random() * 0.03,
        driftPhase: Math.random() * Math.PI * 2,
        driftSpeed: 0.0005 + Math.random() * 0.0006,
        color: isAccent ? CONFIG.burgundyColor : CONFIG.silverColor
      };
    }

    particles = list;
    currentCount = count;
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, CONFIG.maxDpr);
    const prevWidth = width || window.innerWidth;
    const prevHeight = height || window.innerHeight;

    width = window.innerWidth;
    height = window.innerHeight;
    centerX = width / 2;
    centerY = height / 2;

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    updateSphereAnchor();

    const desiredCount =
      width < CONFIG.mobileBreakpoint ? CONFIG.mobileParticles : CONFIG.desktopParticles;
    const isFirstInit = particles.length === 0;

    if (isFirstInit || desiredCount !== currentCount) {
      createParticles(desiredCount, isFirstInit);
    } else {
      const ratioX = width / prevWidth;
      const ratioY = height / prevHeight;
      for (let i = 0; i < currentCount; i++) {
        particles[i].sx *= ratioX;
        particles[i].sy *= ratioY;
      }
    }
  }

  /* ------------------------------------------------------------------------
6. ANİMASYON DÖNGÜSÜ (60 FPS, .sort() YOK, ARKA PLANDA DURUR)
     ------------------------------------------------------------------------ */
  function animate(now) {
    if (document.hidden) {
      rafId = null;
      return;
    }

    if (lastFrameTime && now - lastFrameTime < CONFIG.frameMinMs) {
      rafId = requestAnimationFrame(animate);
      return;
    }

    const deltaMs = lastFrameTime ? Math.min(now - lastFrameTime, 48) : 16.67;
    lastFrameTime = now;
    const dt = deltaMs / 16.6667;

    ctx.clearRect(0, 0, width, height);

    // 1. Dönüş yönü ve hızı (şekil bozulmadan ataletli yön değişimi)
    let targetVelY = CONFIG.idleSpeedY;
    let targetVelX = CONFIG.idleSpeedX;

    if (isSphereMode && mouse.active) {
      const sphereScreenX = centerX + sphereOffsetX;
      const sphereScreenY = centerY + sphereOffsetY;
      const dx = mouse.x - sphereScreenX;
      const dy = mouse.y - sphereScreenY;
      const hoverZone = sphereRadius * CONFIG.hoverZoneMultiplier;
      const dist = Math.hypot(dx, dy);

      if (dist < hoverZone) {
        targetVelY = (dx / hoverZone) * CONFIG.hoverMaxSpeed;
        targetVelX = -(dy / hoverZone) * (CONFIG.hoverMaxSpeed * 0.8);
      }
    }

    const velLerp = 1 - Math.pow(1 - 0.05, dt);
    velY += (targetVelY - velY) * velLerp;
    velX += (targetVelX - velX) * velLerp;
    rotY += velY * dt;
    rotX += velX * dt;

    // 2. Dağınık modda opaklığı yumuşakça kıs (~%32), küre modunda tam aç
    const targetOpacityMult = isSphereMode ? 1 : CONFIG.dispersedOpacity;
    currentOpacityMult += (targetOpacityMult - currentOpacityMult) * velLerp;

    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);

    // 3. 3B Konum, uzay süzülmesi ve perspektif çizimi
    for (let i = 0; i < currentCount; i++) {
      const p = particles[i];
      let goalX, goalY, goalZ, goalOx, goalOy;

      if (isSphereMode) {
        const tx = p.nx * sphereRadius;
        const ty = p.ny * sphereRadius;
        const tz = p.nz * sphereRadius;

        const x1 = tx * cosY - tz * sinY;
        const z1 = tz * cosY + tx * sinY;
        const y2 = ty * cosX - z1 * sinX;
        const z2 = z1 * cosX + ty * sinX;

        goalX = x1;
        goalY = y2;
        goalZ = z2;
        goalOx = sphereOffsetX;
        goalOy = sphereOffsetY;
      } else {
        // Uzay boşluğu hissi: 3 eksende (X, Y ve Z derinliği) yavaş organik süzülme
        const wave = now * p.driftSpeed + p.driftPhase;
        goalX = p.sx + Math.sin(wave) * 28;
        goalY = p.sy + Math.cos(wave * 0.85) * 22;
        goalZ = p.sz + Math.sin(wave * 0.6) * 35;
        goalOx = 0;
        goalOy = 0;
      }

      const step = 1 - Math.pow(1 - p.ease, dt);
      p.x += (goalX - p.x) * step;
      p.y += (goalY - p.y) * step;
      p.z += (goalZ - p.z) * step;
      p.ox += (goalOx - p.ox) * step;
      p.oy += (goalOy - p.oy) * step;

      const depth = CONFIG.fov + p.z;
      if (depth <= 20) continue;

      const scale = CONFIG.fov / depth;
      const screenX = centerX + p.ox + p.x * scale;
      const screenY = centerY + p.oy + p.y * scale;

      const depthFactor = Math.max(0.15, Math.min(1, (sphereRadius - p.z) / (2 * sphereRadius)));
      const alpha = depthFactor * currentOpacityMult;
      const radius = Math.max(0.8, 2.0 * scale);

      ctx.fillStyle = `rgba(${p.color}, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(screenX, screenY, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    rafId = requestAnimationFrame(animate);
  }

  function startLoop() {
    if (rafId !== null || document.hidden) return;
    lastFrameTime = 0;
    rafId = requestAnimationFrame(animate);
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  /* ------------------------------------------------------------------------
7. OLAY DİNLEYİCİLERİ
     ------------------------------------------------------------------------ */
  window.addEventListener(
    "mousemove",
    (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    },
    { passive: true }
  );

  const clearMouse = () => {
    mouse.active = false;
  };
  document.addEventListener("mouseleave", clearMouse);
  window.addEventListener("blur", clearMouse);

  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener(
    "scroll",
    () => {
      if (isSphereMode) updateSphereAnchor();
    },
    { passive: true }
  );

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopLoop();
    } else {
      startLoop();
    }
  });

  function syncModeWithDom() {
    isSphereMode = checkIsHome();
    if (isSphereMode) {
      updateSphereAnchor();
      requestAnimationFrame(updateSphereAnchor);
    }
  }

  /* ------------------------------------------------------------------------
8. KESİNTİSİZ SAYFA GEÇİŞİ (4 HTML DOSYALI SOFT-SPA)
     ------------------------------------------------------------------------ */
  const loadedScripts = new Set(
    Array.from(document.querySelectorAll("script[src]")).map((s) =>
      new URL(s.getAttribute("src"), window.location.href).href
    )
  );

  function loadExternalScript(srcUrl) {
    return new Promise((resolve) => {
      if (loadedScripts.has(srcUrl)) {
        resolve();
        return;
      }
      const script = document.createElement("script");
      script.src = srcUrl;
      script.onload = () => {
        loadedScripts.add(srcUrl);
        resolve();
      };
      script.onerror = () => resolve();
      document.body.appendChild(script);
    });
  }

  function normalizePath(pathname) {
    return pathname.replace(/\/index\.html$/i, "/");
  }

  function updateActiveNav(targetUrl) {
    const targetPath = normalizePath(targetUrl.pathname);
    document.querySelectorAll(".nav-links a").forEach((link) => {
      const linkUrl = new URL(link.getAttribute("href"), window.location.href);
      const isMatch = normalizePath(linkUrl.pathname) === targetPath;
      link.classList.toggle("active", isMatch);
      if (isMatch) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  let isNavigating = false;
  let currentPath = normalizePath(window.location.pathname);

  async function navigateTo(href, pushHistory = true) {
    if (isNavigating) return;
    const targetUrl = new URL(href, window.location.href);
    const targetPath = normalizePath(targetUrl.pathname);

    if (targetPath === currentPath) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    isNavigating = true;

    try {
      const response = await fetch(targetUrl.href, {
        headers: { "X-Requested-With": "soft-spa" }
      });
      if (!response.ok) throw new Error("Sayfa alınamadı");

      // HTML dışındaki dosyaları (PDF, görsel vb.) doğrudan tarayıcıya bırak
      const contentType = response.headers.get("content-type") || "";
      if (!contentType.includes("text/html")) {
        window.location.href = targetUrl.href;
        return;
      }

      const htmlText = await response.text();
      const doc = new DOMParser().parseFromString(htmlText, "text/html");
      const newMain = doc.querySelector("main");
      const currentMain = document.querySelector("main");

      if (!newMain || !currentMain) {
        window.location.href = targetUrl.href;
        return;
      }

      const targetScripts = Array.from(doc.querySelectorAll("script[src]"))
        .map((s) => new URL(s.getAttribute("src"), targetUrl.href).href)
        .filter((src) => !src.includes("sphere-bg.js"));

      for (const src of targetScripts) {
        if (!loadedScripts.has(src)) {
          await loadExternalScript(src);
        }
      }

      currentMain.replaceWith(document.importNode(newMain, true));

      const newFooter = doc.querySelector(".site-footer");
      const currentFooter = document.querySelector(".site-footer");
      if (newFooter && currentFooter) {
        currentFooter.replaceWith(document.importNode(newFooter, true));
      }

      if (doc.title) document.title = doc.title;
      if (pushHistory) {
        window.history.pushState({ url: targetUrl.href }, "", targetUrl.href);
      }

      currentPath = targetPath;
      updateActiveNav(targetUrl);
      window.scrollTo(0, 0);
      syncModeWithDom();

      document.dispatchEvent(new Event("DOMContentLoaded"));

      const projectsGrid =
        document.getElementById("projects-grid") || document.querySelector(".projects-grid");
      if (
        projectsGrid &&
        !projectsGrid.querySelector(".project-card") &&
        typeof window.renderProjects === "function"
      ) {
        window.renderProjects();
      }
    } catch {
      window.location.href = targetUrl.href;
    } finally {
      isNavigating = false;
    }
  }

  document.addEventListener("click", (e) => {
    if (window.location.protocol === "file:") return;
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return;
    }

    const link = e.target.closest("a[href]");
    if (!link) return;
    if (link.target && link.target !== "_self") return;
    if (link.hasAttribute("download")) return;

    const rawHref = link.getAttribute("href");
    if (!rawHref || rawHref.startsWith("#") || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:")) {
      return;
    }

    const url = new URL(rawHref, window.location.href);
    if (url.origin !== window.location.origin) return;

    e.preventDefault();
    navigateTo(url.href, true);
  });

  window.addEventListener("popstate", () => {
    if (window.location.protocol === "file:") return;
    navigateTo(window.location.href, false);
  });

  /* ------------------------------------------------------------------------
9. BAŞLATMA
     ------------------------------------------------------------------------ */
  resize();
  syncModeWithDom();
  startLoop();

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      if (isSphereMode) updateSphereAnchor();
    });
  }
})();