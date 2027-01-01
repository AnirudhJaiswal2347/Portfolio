import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

import {
  vertexShader,
  fluidFragmentShader,
  displayFragmentShader,
} from "./shaders.js";
import { initPortfolioUI } from "./ui.js";

// =====================================================
// START
// =====================================================

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init, { once: true });
} else {
  init();
}

function init() {
  history.scrollRestoration = "manual";
  window.scrollTo(0, 0);

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  initMenu();
  initWebGL(prefersReducedMotion);
  initScrollAnimation(prefersReducedMotion);
  initHeroHud(prefersReducedMotion);
  initPortfolioUI(prefersReducedMotion);
  initLoader(prefersReducedMotion);
}

// =====================================================
// MENU DRAWER
// =====================================================

function initMenu() {
  const toggleBtn = document.querySelector(".menu-toggle");
  const drawer = document.getElementById("menu-drawer");
  const backdrop = document.querySelector(".menu-backdrop");
  const closeTargets = document.querySelectorAll("[data-menu-close]");

  if (!toggleBtn || !drawer || !backdrop) {
    return;
  }

  let isOpen = false;
  let lastFocused = null;

  function openMenu() {
    if (isOpen) return;
    isOpen = true;
    lastFocused = document.activeElement;

    drawer.classList.add("is-open");
    backdrop.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    toggleBtn.setAttribute("aria-expanded", "true");
    document.body.classList.add("menu-open");

    const closeBtn = drawer.querySelector(".menu-close");
    if (closeBtn) {
      closeBtn.focus({ preventScroll: true });
    }
  }

  function closeMenu() {
    if (!isOpen) return;
    isOpen = false;

    drawer.classList.remove("is-open");
    backdrop.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    toggleBtn.setAttribute("aria-expanded", "false");
    document.body.classList.remove("menu-open");

    if (lastFocused instanceof HTMLElement) {
      lastFocused.focus({ preventScroll: true });
    } else {
      toggleBtn.focus({ preventScroll: true });
    }
  }

  toggleBtn.addEventListener("click", () => {
    if (isOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  closeTargets.forEach((el) => {
    el.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen) {
      closeMenu();
    }
  });
}

// =====================================================
// WEBGL HERO
// =====================================================

function initWebGL(prefersReducedMotion) {
  const portraitContainer = document.querySelector(".portrait");
  const canvas = document.querySelector(".portrait canvas");

  if (!portraitContainer || !canvas) {
    return;
  }

  if (prefersReducedMotion) {
    portraitContainer.dataset.webgl = "reduced";
    return;
  }

  let renderer;

  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      precision: "highp",
    });
  } catch (err) {
    console.warn("WebGL unavailable, using static portrait fallback.", err);
    portraitContainer.dataset.webgl = "failed";
    return;
  }

  const size = 500;
  const targetType = pickFluidTargetType(renderer);

  if (!targetType) {
    console.warn(
      "Float/half-float linear render targets unsupported, using static portrait fallback."
    );
    renderer.dispose();
    portraitContainer.dataset.webgl = "failed";
    return;
  }

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const pingPongTargets = [
    createFluidTarget(size, targetType),
    createFluidTarget(size, targetType),
  ];

  // Confirm framebuffer completeness on the active GPU/browser
  if (!isTargetRenderable(renderer, pingPongTargets[0])) {
    console.warn(
      "Fluid render target incomplete on this device, using static portrait fallback."
    );
    pingPongTargets.forEach((t) => t.dispose());
    renderer.dispose();
    portraitContainer.dataset.webgl = "failed";
    return;
  }

  const scene = new THREE.Scene();
  const simScene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const mouse = new THREE.Vector2(0.5, 0.5);
  const prevMouse = new THREE.Vector2(0.5, 0.5);

  let isMoving = false;
  let lastMoveTime = 0;
  let lastActiveTime = performance.now();
  let currentTarget = 0;
  let rafId = null;
  let contextLost = false;
  let fluidNeedsClear = false;
  let heroInView = true;
  const FLUID_IDLE_MS = 2600;

  const topTexture = createPlaceholderTexture("#050505");
  const bottomTexture = createPlaceholderTexture("#050505");
  const topTextureSize = new THREE.Vector2(1, 1);
  const bottomTextureSize = new THREE.Vector2(1, 1);

  const trailsMaterial = new THREE.ShaderMaterial({
    uniforms: {
      uPrevTrails: { value: null },
      uMouse: { value: mouse },
      uPrevMouse: { value: prevMouse },
      uResolution: { value: new THREE.Vector2(size, size) },
      uDecay: { value: 0.97 },
      uIsMoving: { value: false },
    },
    vertexShader,
    fragmentShader: fluidFragmentShader,
  });

  const displayMaterial = new THREE.ShaderMaterial({
    uniforms: {
      uFluid: { value: null },
      uTopTexture: { value: topTexture },
      uBottomTexture: { value: bottomTexture },
      uResolution: {
        value: new THREE.Vector2(window.innerWidth, window.innerHeight),
      },
      uDpr: { value: Math.min(window.devicePixelRatio, 2) },
      uTopTextureSize: { value: topTextureSize },
      uBottomTextureSize: { value: bottomTextureSize },
    },
    vertexShader,
    fragmentShader: displayFragmentShader,
  });

  const planeGeometry = new THREE.PlaneGeometry(2, 2);
  scene.add(new THREE.Mesh(planeGeometry, displayMaterial));
  simScene.add(new THREE.Mesh(planeGeometry, trailsMaterial));

  renderer.setRenderTarget(pingPongTargets[0]);
  renderer.clear();
  renderer.setRenderTarget(pingPongTargets[1]);
  renderer.clear();
  renderer.setRenderTarget(null);

  loadImage(
    "./assets/portrait_top.webp",
    "top",
    topTextureSize,
    "./assets/portrait_top.jpg"
  );
  loadImage(
    "./assets/portrait_bottom.webp",
    "bottom",
    bottomTextureSize,
    "./assets/portrait_bottom.jpg"
  );

  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    contextLost = true;
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    portraitContainer.dataset.webgl = "failed";
  });

  window.addEventListener("mousemove", onMouseMove, { passive: true });
  window.addEventListener("touchstart", onTouchStart, { passive: true });
  window.addEventListener("touchmove", onTouchMove, { passive: true });
  window.addEventListener("resize", onWindowResize);
  document.addEventListener("visibilitychange", onVisibilityChange);
  window.addEventListener("pagehide", disposeResources);

  const heroStage = document.querySelector(".hero-stage");
  if (heroStage && "IntersectionObserver" in window) {
    const heroObs = new IntersectionObserver(
      (entries) => {
        heroInView = entries.some((e) => e.isIntersecting);
        if (heroInView && !contextLost && !document.hidden) {
          lastActiveTime = performance.now();
          startLoop();
        } else if (!heroInView && rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { threshold: 0.01 }
    );
    heroObs.observe(heroStage);
  }

  startLoop();

  function pickFluidTargetType(glRenderer) {
    const gl = glRenderer.getContext();
    const isWebGL2 = glRenderer.capabilities.isWebGL2;

    if (isWebGL2) {
      if (gl.getExtension("EXT_color_buffer_float")) {
        return THREE.HalfFloatType;
      }
      if (gl.getExtension("EXT_color_buffer_half_float")) {
        return THREE.HalfFloatType;
      }
      return null;
    }

    // WebGL1 fallbacks
    if (
      gl.getExtension("OES_texture_half_float") &&
      gl.getExtension("OES_texture_half_float_linear")
    ) {
      return THREE.HalfFloatType;
    }

    if (
      gl.getExtension("OES_texture_float") &&
      gl.getExtension("OES_texture_float_linear")
    ) {
      return THREE.FloatType;
    }

    return null;
  }

  function createFluidTarget(targetSize, type) {
    return new THREE.WebGLRenderTarget(targetSize, targetSize, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      type,
      depthBuffer: false,
      stencilBuffer: false,
    });
  }

  function isTargetRenderable(glRenderer, target) {
    try {
      const gl = glRenderer.getContext();
      glRenderer.setRenderTarget(target);
      const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
      glRenderer.setRenderTarget(null);
      return status === gl.FRAMEBUFFER_COMPLETE;
    } catch {
      return false;
    }
  }

  function createPlaceholderTexture(color) {
    const c = document.createElement("canvas");
    c.width = 16;
    c.height = 16;
    const ctx = c.getContext("2d");
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, c.width, c.height);

    const texture = new THREE.CanvasTexture(c);
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    return texture;
  }

  function loadImage(url, slot, textureSizeVector, fallbackUrl) {
    const img = new Image();
    img.crossOrigin = "Anonymous";

    img.onload = function () {
      textureSizeVector.set(img.width, img.height);

      const maxSize = 4096;
      let newWidth = img.width;
      let newHeight = img.height;

      if (img.width > maxSize || img.height > maxSize) {
        if (img.width > img.height) {
          newWidth = maxSize;
          newHeight = Math.round((img.height / img.width) * maxSize);
        } else {
          newHeight = maxSize;
          newWidth = Math.round((img.width / img.height) * maxSize);
        }
      }

      const offscreen = document.createElement("canvas");
      offscreen.width = newWidth;
      offscreen.height = newHeight;
      offscreen.getContext("2d").drawImage(img, 0, 0, newWidth, newHeight);

      const newTexture = new THREE.CanvasTexture(offscreen);
      newTexture.minFilter = THREE.LinearFilter;
      newTexture.magFilter = THREE.LinearFilter;

      if (slot === "top") {
        const old = displayMaterial.uniforms.uTopTexture.value;
        displayMaterial.uniforms.uTopTexture.value = newTexture;
        if (old) old.dispose();
      } else {
        const old = displayMaterial.uniforms.uBottomTexture.value;
        displayMaterial.uniforms.uBottomTexture.value = newTexture;
        if (old) old.dispose();
      }

      lastActiveTime = performance.now();
      renderFrame();
      startLoop();
    };

    img.onerror = function (err) {
      if (fallbackUrl && img.src !== new URL(fallbackUrl, location.href).href) {
        console.warn(`Failed to load ${url}, retrying with ${fallbackUrl}`);
        loadImage(fallbackUrl, slot, textureSizeVector, null);
        return;
      }
      console.error(`Failed to load image: ${url}`, err);
    };

    img.src = url;
  }

  function updatePointer(clientX, clientY, resetPrev = false) {
    const rect = canvas.getBoundingClientRect();

    if (
      clientX >= rect.left &&
      clientX <= rect.right &&
      clientY >= rect.top &&
      clientY <= rect.bottom
    ) {
      const nextX = (clientX - rect.left) / rect.width;
      const nextY = 1 - (clientY - rect.top) / rect.height;

      if (resetPrev) {
        prevMouse.set(nextX, nextY);
      } else {
        prevMouse.copy(mouse);
      }

      mouse.set(nextX, nextY);
      isMoving = true;
      lastMoveTime = performance.now();
      lastActiveTime = lastMoveTime;
      fluidNeedsClear = true;
      startLoop();
    } else {
      isMoving = false;
    }
  }

  function onMouseMove(event) {
    updatePointer(event.clientX, event.clientY, false);
  }

  function onTouchStart(event) {
    if (event.touches.length === 0) return;
    const touch = event.touches[0];
    updatePointer(touch.clientX, touch.clientY, true);
  }

  function onTouchMove(event) {
    if (event.touches.length === 0) return;
    const touch = event.touches[0];
    updatePointer(touch.clientX, touch.clientY, false);
  }

  function onWindowResize() {
    const dpr = Math.min(window.devicePixelRatio, 2);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(dpr);
    displayMaterial.uniforms.uResolution.value.set(
      window.innerWidth,
      window.innerHeight
    );
    displayMaterial.uniforms.uDpr.value = dpr;
    lastActiveTime = performance.now();
    renderFrame();
    startLoop();
  }

  function onVisibilityChange() {
    if (document.hidden) {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    } else if (!contextLost) {
      lastActiveTime = performance.now();
      startLoop();
    }
  }

  function startLoop() {
    if (rafId !== null || contextLost || document.hidden || !heroInView) return;
    rafId = requestAnimationFrame(animate);
  }

  function clearFluidTargets() {
    renderer.setRenderTarget(pingPongTargets[0]);
    renderer.clear();
    renderer.setRenderTarget(pingPongTargets[1]);
    renderer.clear();
    renderer.setRenderTarget(null);
    fluidNeedsClear = false;
  }

  function renderFrame() {
    if (contextLost) return;

    const prevTarget = pingPongTargets[currentTarget];
    currentTarget = (currentTarget + 1) % 2;
    const currentRenderTarget = pingPongTargets[currentTarget];

    trailsMaterial.uniforms.uPrevTrails.value = prevTarget.texture;
    trailsMaterial.uniforms.uMouse.value.copy(mouse);
    trailsMaterial.uniforms.uPrevMouse.value.copy(prevMouse);
    trailsMaterial.uniforms.uIsMoving.value = isMoving;

    renderer.setRenderTarget(currentRenderTarget);
    renderer.render(simScene, camera);

    displayMaterial.uniforms.uFluid.value = currentRenderTarget.texture;
    renderer.setRenderTarget(null);
    renderer.render(scene, camera);
  }

  function animate() {
    if (contextLost || document.hidden || !heroInView) {
      rafId = null;
      return;
    }

    const now = performance.now();
    if (isMoving && now - lastMoveTime > 50) {
      isMoving = false;
    }

    renderFrame();

    // Pause the GPU loop once the fluid trail has decayed below visibility
    if (!isMoving && now - lastActiveTime > FLUID_IDLE_MS) {
      if (fluidNeedsClear) {
        clearFluidTargets();
        displayMaterial.uniforms.uFluid.value = pingPongTargets[currentTarget].texture;
        renderer.render(scene, camera);
      }
      rafId = null;
      return;
    }

    rafId = requestAnimationFrame(animate);
  }

  function disposeResources() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    pingPongTargets.forEach((t) => t.dispose());
    if (displayMaterial.uniforms.uTopTexture.value) {
      displayMaterial.uniforms.uTopTexture.value.dispose();
    }
    if (displayMaterial.uniforms.uBottomTexture.value) {
      displayMaterial.uniforms.uBottomTexture.value.dispose();
    }
    planeGeometry.dispose();
    trailsMaterial.dispose();
    displayMaterial.dispose();
    renderer.dispose();
  }
}

// =====================================================
// AJ LOADER
// =====================================================

function initLoader(prefersReducedMotion) {
  const loader = document.getElementById("loader");
  const home = document.getElementById("home");
  const loaderLogo = document.getElementById("loader-logo");
  const cutout = loader ? loader.querySelector(".cutout") : null;

  function dismissLoaderImmediately() {
    if (loader && loader.isConnected) {
      loader.remove();
    }
    document.body.classList.remove("loading");
  }

  if (!loader || !loaderLogo || prefersReducedMotion) {
    dismissLoaderImmediately();
    return;
  }

  const LOOP_DURATION = 2600;
  const MINIMUM_LOOPS = 1;
  const SAFETY_TIMEOUT_MS = 5500;

  let completedLoops = 0;
  let pageReady = document.readyState === "complete";
  let transitioning = false;
  let loopTimer = null;
  let safetyTimer = null;
  let cleanupTimer = null;

  function clearTimers() {
    if (loopTimer !== null) {
      clearInterval(loopTimer);
      loopTimer = null;
    }
    if (safetyTimer !== null) {
      clearTimeout(safetyTimer);
      safetyTimer = null;
    }
  }

  function removeLoader() {
    if (cleanupTimer !== null) {
      clearTimeout(cleanupTimer);
      cleanupTimer = null;
    }
    dismissLoaderImmediately();
  }

  // Fallback so a stalled network request or missing SVG can never lock the site
  safetyTimer = setTimeout(() => {
    if (!transitioning) {
      clearTimers();
      finishAJ();
    }
  }, SAFETY_TIMEOUT_MS);

  fetch("./assets/AJ-loader.svg")
    .then((response) => {
      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
      }
      return response.text();
    })
    .then((svgText) => {
      if (transitioning) return;
      loaderLogo.innerHTML = svgText;
      startLoopTracking();
    })
    .catch((error) => {
      console.error("Failed to load AJ loader:", error);
      clearTimers();
      dismissLoaderImmediately();
    });

  if (!pageReady) {
    window.addEventListener(
      "load",
      () => {
        pageReady = true;
        checkTransition();
      },
      { once: true }
    );
  }

  function startLoopTracking() {
    loopTimer = setInterval(() => {
      completedLoops++;
      checkTransition();
    }, LOOP_DURATION);
  }

  function checkTransition() {
    if (transitioning || !pageReady || completedLoops < MINIMUM_LOOPS) {
      return;
    }
    finishAJ();
  }

  function finishAJ() {
    if (transitioning) return;
    transitioning = true;
    clearTimers();

    const svg = loaderLogo.querySelector("svg");
    if (svg) {
      svg
        .querySelectorAll(".draw-a, .draw-j, .glow-a, .glow-j")
        .forEach((element) => {
          element.style.animationPlayState = "paused";
        });
    }

    setTimeout(() => {
      startTransition();
    }, 120);
  }

  function startTransition() {
    loader.classList.add("transitioning");

    setTimeout(() => {
      if (home) home.classList.add("arrived");
    }, 700);

    if (cutout) {
      cutout.addEventListener(
        "animationend",
        (event) => {
          if (event.animationName === "cutout-expand") {
            removeLoader();
          }
        },
        { once: true }
      );
    }

    cleanupTimer = setTimeout(removeLoader, 2100);
  }
}

// =====================================================
// SCROLL ANIMATION
// =====================================================

function initScrollAnimation(prefersReducedMotion) {
  const portrait = document.querySelector(".portrait");
  const signaturePath = document.querySelector(".signature-path");

  if (!portrait || !signaturePath) {
    return;
  }

  const SIGNATURE_PATH =
    "M977.479 1.56988C971.384 4.76288 902.545 43.8389 867.979 63.7279C855.054 71.1649 826.929 87.5999 805.479 100.249C784.029 112.899 761.529 126.143 755.479 129.681C743.421 136.733 703.735 160.935 689.479 169.932C684.529 173.056 677.779 177.177 674.479 179.091C665.588 184.247 625.015 209.551 604.979 222.436C587.479 233.691 587.479 233.691 572.979 234.356C533.736 236.155 484.971 239.568 435.479 243.981C303.611 255.737 133.846 282.153 36.4785 306.066C13.1195 311.803 5.51852 314.489 2.50552 318.069C-2.04048 323.472 -0.203482 330.692 6.42252 333.46C9.96452 334.94 12.1405 334.608 26.7385 330.362C70.3035 317.691 204.543 292.27 289.979 280.512C321.094 276.23 390.999 267.58 411.479 265.478C429.672 263.61 477.613 259.663 514.979 256.955C530.104 255.859 545.292 254.715 548.729 254.413C552.167 254.111 554.979 254.07 554.979 254.323C554.979 256.395 470.46 307.209 349.479 377.871C341.229 382.69 319.854 395.195 301.979 405.661C262.711 428.652 252.51 434.606 221.479 452.654C187.675 472.314 168.929 483.878 165.729 487.044C162.442 490.296 162.263 492.739 165.052 496.284C168.234 500.33 172.081 499.773 182.521 493.755C187.448 490.915 195.979 486.049 201.479 482.942C206.979 479.835 225.429 469.301 242.479 459.532C277.445 439.498 277.522 439.454 325.479 412.397C438.701 348.519 508.402 307.745 568.479 270.245C577.279 264.752 587.404 258.433 590.979 256.203C597.479 252.147 597.479 252.147 640.479 250.556C664.129 249.681 695.395 248.695 709.961 248.364C736.445 247.763 736.446 247.763 730.02 254.591C726.485 258.346 705.115 280.319 682.529 303.419C631.443 355.669 598.855 389.548 583.451 406.419C576.923 413.569 567.264 424.144 561.987 429.919C556.71 435.694 546.776 447.169 539.911 455.419C509.765 491.648 496.823 512.29 491.801 532.149C488.725 544.315 489.51 559.603 493.726 569.638C506.701 600.52 540.634 619.965 595.525 627.974C607.827 629.769 616.597 630.242 644.979 630.64C695.47 631.349 731.882 628.268 818.68 615.943C862.454 609.727 949.81 595.384 1019.98 582.891C1038.95 579.512 1064.38 575.025 1076.48 572.92C1088.58 570.814 1113.83 566.359 1132.59 563.019C1151.35 559.679 1178.35 554.941 1192.59 552.489C1206.83 550.037 1231.53 545.739 1247.48 542.938C1263.43 540.137 1289.53 535.582 1305.48 532.816C1321.43 530.051 1343.03 526.26 1353.48 524.393C1363.93 522.525 1388.45 518.295 1407.98 514.993C1427.5 511.691 1448.78 508.079 1455.26 506.966C1461.74 505.853 1474.11 503.815 1482.76 502.437C1491.4 501.058 1507.7 498.34 1518.98 496.396C1530.25 494.452 1553.88 490.59 1571.48 487.812C1589.08 485.035 1613.15 481.229 1624.98 479.354C1636.8 477.479 1647.92 475.939 1649.69 475.932C1651.46 475.925 1656.63 476.826 1661.19 477.934C1665.75 479.043 1683.43 483.328 1700.48 487.458C1758.75 501.572 1793.2 512.673 1821.52 526.469C1843.72 537.286 1862.61 551.219 1871.06 563.018C1878.45 573.334 1879.92 574.818 1883.47 575.483C1890.59 576.819 1895.99 570.39 1893.99 562.963C1889.17 545.052 1853.04 519.582 1806.98 501.624C1782.93 492.248 1744.43 481.473 1703.73 472.728C1697.82 471.458 1692.98 470.133 1692.98 469.783C1692.98 469.432 1695.12 468.828 1697.73 468.44C1705.83 467.235 1769.88 453.41 1792.98 447.88C1799.85 446.234 1821.23 441.111 1840.48 436.495C1859.73 431.879 1884.25 426.188 1894.98 423.846C1915.8 419.301 1918.98 417.855 1918.98 412.919C1918.98 408.951 1915.18 405.919 1910.21 405.919C1905.83 405.919 1876.87 412.135 1837.98 421.422C1750.3 442.362 1706.14 452.228 1672.28 458.441C1654.08 461.78 1654.08 461.78 1638.28 457.819C1577.43 442.566 1541.64 424.912 1523.88 401.405C1519.46 395.545 1514.38 385.008 1513.43 379.698C1512.8 376.17 1512.97 375.859 1516.62 373.725C1547.37 355.775 1588.47 320.123 1607.23 295.131C1625.68 270.564 1629.9 250.844 1619.04 239.985C1613.98 234.922 1607.5 233.264 1599.29 234.935C1573.38 240.214 1535.37 271.011 1512.3 305.419C1498.85 325.473 1491 347.103 1490.99 364.138C1490.98 371.858 1490.98 371.858 1485.23 375.538C1470.31 385.085 1445.86 398.849 1430.17 406.536C1396.35 423.102 1377.64 426.829 1368.52 418.82C1364.26 415.083 1362.7 410.492 1362.56 401.276C1362.48 395.981 1361.99 393.59 1360.71 392.178C1359.76 391.124 1358.97 389.172 1358.96 387.84C1358.91 382.883 1355.34 377.143 1350.88 374.868C1342.15 370.416 1329.73 374.43 1316.48 385.983C1308.08 393.305 1302.35 396.129 1295.55 396.295C1288.92 396.457 1284.52 394.506 1282.04 390.304C1277.82 383.15 1271.7 383.606 1266.03 391.497C1260.8 398.78 1247.71 411.218 1242.05 414.293C1235.45 417.874 1234.7 417.114 1235.32 407.419C1235.96 397.25 1233.88 393.919 1226.88 393.919C1224.49 393.919 1221.16 396.517 1208.92 407.906C1195.23 420.654 1189.98 424.955 1189.98 423.429C1189.98 422.442 1196.67 409.617 1200.38 403.478C1204.65 396.425 1204.86 393.71 1201.4 390.252C1199.25 388.101 1198.18 387.763 1194.92 388.2C1192.75 388.491 1189.33 390.037 1187.25 391.671C1182.09 395.706 1159.9 410.706 1150.08 416.798C1142.02 421.793 1142.02 421.793 1137.28 412.179C1134.24 405.997 1132.96 402.425 1133.71 402.174C1136.45 401.261 1151.71 391.588 1154.32 389.115C1160.72 383.039 1161.42 376.572 1156.22 371.715C1150.07 365.979 1140.57 365.576 1129.87 370.599C1118.04 376.154 1112.98 382.769 1112.98 392.686C1112.98 397.821 1112.98 397.821 1094.73 406.876C1084.69 411.857 1073.45 416.707 1069.74 417.654C1063.33 419.293 1062.92 419.291 1061.24 417.611C1058.85 415.22 1059.09 408.342 1061.88 399.348C1065.03 389.167 1062.93 384.919 1054.75 384.919C1052.12 384.919 1050.51 385.818 1047.43 389.001C1040.23 396.437 1013.49 413.655 1000.56 419.178C991.829 422.907 981.177 424.067 979.062 421.519C976.779 418.768 976.074 411.881 977.247 403.78C978.247 396.871 978.173 395.867 976.474 393.28C975.441 391.706 974.439 388.903 974.247 387.05C973.2 376.933 965.582 371.2 954.557 372.23C943.249 373.285 934.903 377.685 919.836 390.531C911.388 397.735 900.082 411.774 895.641 420.577C885.522 440.633 890.206 455.279 906.689 455.131C916.368 455.044 931.34 445.397 950.086 427.168C959.693 417.826 959.692 417.826 960.935 422.266C963.767 432.382 971.699 437.86 983.564 437.897C995.343 437.934 1009.88 432.107 1030.1 419.245C1041 412.309 1043.74 410.871 1042.64 412.665C1041.24 414.931 1044.1 423.696 1047.55 427.736C1051.93 432.848 1056.28 434.298 1065.37 433.682C1073.66 433.12 1084.56 428.57 1104.88 417.186C1117.27 410.24 1117.27 410.24 1122.52 420.272C1127.77 430.303 1127.77 430.303 1122.12 434.281C1106.02 445.629 1091.98 460.105 1086.72 470.785C1082.45 479.461 1081.71 489.123 1084.91 494.302C1088.1 499.472 1094.66 502.316 1101.88 501.662C1116.13 500.37 1136.33 484.118 1144.65 467.253C1148.48 459.495 1148.48 459.495 1148.42 446.403C1148.35 433.31 1148.35 433.31 1153.42 430.282C1156.2 428.617 1162.42 424.701 1167.23 421.581C1172.04 418.46 1175.98 416.022 1175.98 416.163C1175.98 416.304 1175.02 418.894 1173.86 421.919C1172.7 424.944 1171.7 429.831 1171.64 432.778C1171.55 437.658 1171.84 438.407 1174.9 441.142C1177.85 443.778 1178.83 444.091 1182.91 443.7C1189.36 443.08 1197.09 437.875 1209.51 425.799C1219.59 415.988 1219.75 415.88 1220.43 418.568C1222.21 425.677 1227.94 429.919 1235.77 429.919C1243.72 429.919 1251.74 425.219 1263.98 413.384C1274.48 403.233 1274.48 403.233 1277.77 405.501C1281.02 407.746 1288.78 409.919 1293.54 409.919C1296.01 409.919 1296.01 409.919 1293.41 415.056C1285.83 430.003 1291.4 442.084 1305.2 440.66C1314.32 439.718 1324.67 433.482 1340.74 419.241C1346.58 414.063 1346.58 414.063 1347.88 418.468C1349.66 424.485 1355.88 431.232 1362.76 434.613C1368.08 437.222 1369.32 437.417 1380.48 437.39C1391.01 437.365 1393.78 436.973 1403.06 434.195C1424.62 427.744 1449.98 414.865 1485.9 392.131C1492.31 388.068 1492.31 388.068 1495.65 395.744C1502.28 411.016 1512.91 423.411 1528.26 433.77C1545.38 445.324 1572.75 456.689 1600.88 463.931C1613.04 467.06 1615.42 466.211 1579.97 471.381C1543.43 476.71 1432.25 494.841 1401.98 500.407C1394.55 501.772 1385.33 503.362 1381.48 503.939C1377.63 504.517 1371.33 505.625 1367.48 506.4C1361.37 507.632 1301.91 518.065 1241.98 528.422C1180.58 539.033 1161.79 542.302 1146.48 545.039C1128.95 548.173 1103.28 552.667 1058.98 560.357C1044.95 562.792 1020.88 567.036 1005.48 569.787C910.536 586.753 804.164 603.445 756.388 608.876C700.277 615.254 647.753 617.553 617.575 614.952C554.479 609.515 518.345 590.931 510.375 559.818C504.936 538.588 518.757 511.045 556.89 467.121C563.264 459.78 570.729 451.172 573.479 447.994C591.541 427.117 621.683 395.619 706.326 309.169C767.276 246.919 767.276 246.919 783.877 246.918C793.008 246.917 822.47 246.618 849.348 246.253C898.216 245.589 898.216 245.589 897.525 254.004C894.759 287.641 887.169 334.95 880.13 362.419C877.478 372.766 877.168 373.406 874.895 373.201C873.566 373.081 867.818 372.519 862.122 371.951C815.862 367.34 746.121 378.163 692.414 398.288C642.755 416.896 606.522 441.613 596.851 463.476C592.18 474.035 594.965 485.887 603.676 492.522C608.219 495.983 619.614 500.105 629.979 502.037C638.455 503.616 668.866 503.637 680.979 502.072C738.835 494.595 807.121 467.507 850.714 434.742C863.571 425.079 879.415 409.12 884.979 400.228C889.053 393.717 889.79 393.031 892.773 392.978C899.603 392.856 903.349 385.071 898.871 380.304C896.763 378.06 896.763 378.06 899.848 365.24C907.542 333.264 913.821 295.771 916.685 264.714C918.409 246.009 918.409 246.009 923.444 245.506C926.213 245.229 945.713 244.751 966.776 244.442C1022.09 243.632 1062.69 242.173 1135.48 238.379C1163.41 236.923 1184.2 235.635 1239.98 231.903C1256.2 230.817 1283.2 229.018 1299.98 227.906C1316.75 226.793 1339.03 225.222 1349.48 224.415C1427.5 218.387 1479.75 214.733 1535.48 211.405C1558.58 210.025 1595.93 207.775 1618.48 206.405C1698.81 201.523 1766.71 199.196 1845.15 198.637C1875.81 198.419 1875.82 198.418 1878.31 196.074C1879.69 194.785 1881.08 192.651 1881.41 191.333C1882.32 187.705 1879.59 182.289 1875.89 180.375C1872.3 178.517 1873.09 178.507 1792.48 181.47C1726.55 183.893 1589.95 190.77 1574.98 192.419C1572.5 192.692 1563.28 193.363 1554.48 193.91C1514.18 196.417 1459.25 199.991 1446.98 200.904C1439.55 201.456 1417.28 203.037 1397.48 204.417C1353.4 207.488 1323.79 209.602 1305.98 210.948C1158.61 222.089 1005.42 229.895 933.729 229.915C919.979 229.919 919.979 229.919 919.979 218.842C919.979 207.932 919.935 207.721 917.056 204.842C913.107 200.893 908.203 200.853 903.859 204.734C900.833 207.438 900.673 207.982 899.796 218.449C899.294 224.444 898.642 229.589 898.348 229.884C898.054 230.178 872.156 230.559 840.797 230.729C783.78 231.039 783.781 231.039 785.352 228.796C786.216 227.563 795.859 217.298 806.781 205.986C817.704 194.674 835.795 175.744 846.983 163.919C858.172 152.094 881.108 128.019 897.953 110.419C914.799 92.8189 937.974 68.5189 949.453 56.4189C960.932 44.3189 975.196 29.4259 981.151 23.3229C990.969 13.2599 991.979 11.8809 991.979 8.52688C991.979 1.21288 984.767 -2.24712 977.479 1.56988ZM909.71 66.6689C905.087 71.4819 889.687 87.5689 875.489 102.419C740.153 243.969 757.589 230.541 708.167 231.276C683.588 231.642 655.604 232.195 645.979 232.505C628.479 233.069 628.479 233.069 637.479 227.103C642.429 223.822 654.129 216.448 663.479 210.718C672.829 204.987 692.854 192.65 707.979 183.301C746.662 159.39 799.245 127.385 820.479 114.828C830.379 108.973 854.454 94.7599 873.979 83.2439C893.504 71.7269 911.054 61.3549 912.979 60.1949C914.904 59.0339 916.847 58.0469 917.297 58.0019C917.748 57.9559 914.334 61.8569 909.71 66.6689ZM1603.66 259.232C1601.18 277.329 1573.02 311.333 1535.98 340.956C1529.65 346.015 1521.89 351.918 1518.73 354.074C1511.98 358.677 1511.72 358.203 1515.08 347.317C1519.59 332.726 1526.67 319.842 1538.85 304.042C1557.8 279.47 1588.88 255.464 1602.36 254.986C1604.02 254.927 1604.18 255.45 1603.66 259.232ZM1059.37 324.824C1053.7 328.281 1051.48 332.578 1051.48 340.103C1051.48 346.155 1051.76 347.089 1054.48 349.976C1060.18 356.036 1067.89 357.534 1074.92 353.947C1087.34 347.613 1087.91 330.587 1075.91 324.383C1071.84 322.278 1063.16 322.509 1059.37 324.824ZM1143.98 381.409C1143.98 382.23 1133.63 388.685 1131.14 389.42C1129.02 390.046 1128.91 389.918 1129.93 388.014C1131.36 385.347 1135.13 382.871 1139.25 381.89C1143.51 380.878 1143.98 380.831 1143.98 381.409ZM865.846 388.772C870.213 389.419 870.214 389.419 865.395 395.825C848.028 418.908 819.29 438.817 777.445 456.755C720.663 481.096 652.371 492.269 624.382 481.797C617.836 479.348 615.979 477.634 615.979 474.043C615.979 465.313 636.966 446.287 661.608 432.677C713.388 404.079 790.614 385.403 847.979 387.607C855.404 387.892 863.443 388.417 865.846 388.772ZM958.979 390.337C958.979 391.117 959.234 392.422 959.547 393.237C960.296 395.191 937.219 419.051 926.408 427.499C919.191 433.138 909.01 439.284 908.211 438.484C908.045 438.318 908.822 435.737 909.94 432.749C915.396 418.168 934.878 397.406 949.205 390.903C954.321 388.581 958.979 388.311 958.979 390.337ZM1343.98 393.169C1343.98 396.387 1324.43 414.382 1314.33 420.466C1311.18 422.365 1308.26 423.919 1307.84 423.919C1306.68 423.919 1309.83 417 1313.24 412.041C1318.13 404.931 1328.95 395.089 1335.44 391.845C1341.04 389.048 1341.54 388.961 1342.71 390.572C1343.41 391.523 1343.98 392.692 1343.98 393.169ZM1132.68 450.479C1131.81 458.948 1127.06 468.025 1119.58 475.5C1113.8 481.282 1104.79 486.881 1101.23 486.909C1099.09 486.926 1099.82 480.626 1102.6 475.056C1106.55 467.13 1128.37 444.919 1132.21 444.919C1132.88 444.919 1133.05 446.898 1132.68 450.479Z";

  signaturePath.setAttribute("d", SIGNATURE_PATH);

  const signatureLength = signaturePath.getTotalLength();
  signaturePath.style.strokeDasharray = signatureLength;

  if (prefersReducedMotion) {
    portrait.style.transform = "scale(1)";
    signaturePath.style.strokeDashoffset = "0";
    return;
  }

  signaturePath.style.strokeDashoffset = signatureLength;

  const heroStage = document.querySelector(".hero-stage");
  const hudScroll = document.getElementById("hud-scroll");

  let scrollProgress = 0;
  let targetScrollProgress = 0;
  let rafId = null;

  function computeTarget() {
    if (heroStage) {
      const runway = heroStage.offsetHeight - window.innerHeight;
      if (runway <= 0) {
        targetScrollProgress = 0;
      } else {
        targetScrollProgress = Math.max(0, Math.min(1, window.scrollY / runway));
      }
    } else {
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      targetScrollProgress =
        maxScroll <= 0 ? 0 : Math.max(0, Math.min(1, window.scrollY / maxScroll));
    }

    if (hudScroll) {
      const pct = String(Math.round(targetScrollProgress * 100)).padStart(3, "0");
      hudScroll.textContent = `SCR ${pct}%`;
    }
  }

  function startScrollLoop() {
    if (rafId !== null) return;
    rafId = requestAnimationFrame(updateScrollAnimation);
  }

  function updateScrollAnimation() {
    scrollProgress += (targetScrollProgress - scrollProgress) * 0.08;

    if (Math.abs(targetScrollProgress - scrollProgress) < 0.0005) {
      scrollProgress = targetScrollProgress;
    }

    // 0 -> 0.42: portrait shrinks cleanly from 1.0 to 0.5
    const shrinkProgress = Math.min(scrollProgress / 0.42, 1);
    const scale = 1 - shrinkProgress * 0.5;
    portrait.style.transform = `scale(${scale})`;

    // 0.42 -> 0.85: stroke-dashoffset signature draws in; 0.85 -> 1.0 dwells
    const signatureProgress = Math.max(
      0,
      Math.min((scrollProgress - 0.42) / 0.43, 1)
    );
    const easedSignatureProgress =
      signatureProgress * signatureProgress * (3 - 2 * signatureProgress);
    signaturePath.style.strokeDashoffset =
      signatureLength * (1 - easedSignatureProgress);

    if (scrollProgress !== targetScrollProgress && !document.hidden) {
      rafId = requestAnimationFrame(updateScrollAnimation);
    } else {
      rafId = null;
    }
  }

  window.addEventListener(
    "scroll",
    () => {
      computeTarget();
      startScrollLoop();
    },
    { passive: true }
  );

  window.addEventListener("resize", () => {
    computeTarget();
    startScrollLoop();
  });

  computeTarget();
  updateScrollAnimation();
}

// =====================================================
// HERO HUD TELEMETRY & HEADER SCROLL STATE
// =====================================================

function initHeroHud(prefersReducedMotion) {
  const header = document.querySelector(".site-header");
  const coordsEl = document.getElementById("hud-coords");
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (header) {
    const syncHeader = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 40);
    };
    window.addEventListener("scroll", syncHeader, { passive: true });
    syncHeader();
  }

  if (coordsEl && canHover && !prefersReducedMotion) {
    window.addEventListener(
      "pointermove",
      (event) => {
        const x = String(Math.round(event.clientX)).padStart(3, "0");
        const y = String(Math.round(event.clientY)).padStart(3, "0");
        coordsEl.textContent = `X ${x} · Y ${y}`;
      },
      { passive: true }
    );
  }
}