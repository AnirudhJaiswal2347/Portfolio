console.log("SCRIPT.JS LOADED");

import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

import {
  vertexShader,
  fluidFragmentShader,
  displayFragmentShader,
} from "./shaders.js";


// =====================================================
// START
// =====================================================

window.addEventListener("load", init);

function init() {

  // ===================================================
  // WEBGL SETUP
  // ===================================================

  const canvas = document.querySelector("canvas");

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    precision: "highp",
  });

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
  );


  const scene = new THREE.Scene();

  const camera = new THREE.OrthographicCamera(
    -1,
    1,
    1,
    -1,
    0,
    1
  );


  // ===================================================
  // MOUSE / TOUCH
  // ===================================================

  const mouse = new THREE.Vector2(0.5, 0.5);
  const prevMouse = new THREE.Vector2(0.5, 0.5);

  let isMoving = false;
  let lastMoveTime = 0;


  // ===================================================
  // FLUID SIMULATION
  // ===================================================

  const size = 500;

  const pingPongTargets = [

    new THREE.WebGLRenderTarget(
      size,
      size,
      {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
        type: THREE.FloatType,
      }
    ),

    new THREE.WebGLRenderTarget(
      size,
      size,
      {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
        type: THREE.FloatType,
      }
    ),

  ];

  let currentTarget = 0;


  // ===================================================
  // TEXTURES
  // ===================================================

  const topTexture =
    createPlaceholderTexture("#0000ff");

  const bottomTexture =
    createPlaceholderTexture("#ff0000");

  const topTextureSize =
    new THREE.Vector2(1, 1);

  const bottomTextureSize =
    new THREE.Vector2(1, 1);


  // ===================================================
  // FLUID MATERIAL
  // ===================================================

  const trailsMaterial =
    new THREE.ShaderMaterial({

      uniforms: {

        uPrevTrails: {
          value: null,
        },

        uMouse: {
          value: mouse,
        },

        uPrevMouse: {
          value: prevMouse,
        },

        uResolution: {
          value: new THREE.Vector2(
            size,
            size
          ),
        },

        uDecay: {
          value: 0.97,
        },

        uIsMoving: {
          value: false,
        },

      },

      vertexShader,
      fragmentShader: fluidFragmentShader,

    });


  // ===================================================
  // DISPLAY MATERIAL
  // ===================================================

  const displayMaterial =
    new THREE.ShaderMaterial({

      uniforms: {

        uFluid: {
          value: null,
        },

        uTopTexture: {
          value: topTexture,
        },

        uBottomTexture: {
          value: bottomTexture,
        },

        uResolution: {
          value: new THREE.Vector2(
            window.innerWidth,
            window.innerHeight
          ),
        },

        uDpr: {
          value: Math.min(
            window.devicePixelRatio,
            2
          ),
        },

        uTopTextureSize: {
          value: topTextureSize,
        },

        uBottomTextureSize: {
          value: bottomTextureSize,
        },

      },

      vertexShader,
      fragmentShader: displayFragmentShader,

    });


  // ===================================================
  // LOAD IMAGES
  // ===================================================

  loadImage(
    "./assets/portrait_top.jpg",
    topTexture,
    topTextureSize
  );

  loadImage(
    "./assets/portrait_bottom.jpg",
    bottomTexture,
    bottomTextureSize
  );


  // ===================================================
  // GEOMETRY
  // ===================================================

  const planeGeometry =
    new THREE.PlaneGeometry(2, 2);


  const displayMesh =
    new THREE.Mesh(
      planeGeometry,
      displayMaterial
    );

  scene.add(displayMesh);


  // Simulation scene

  const simScene =
    new THREE.Scene();

  const simMesh =
    new THREE.Mesh(
      planeGeometry,
      trailsMaterial
    );

  simScene.add(simMesh);


  // ===================================================
  // CLEAR RENDER TARGETS
  // ===================================================

  renderer.setRenderTarget(
    pingPongTargets[0]
  );

  renderer.clear();

  renderer.setRenderTarget(
    pingPongTargets[1]
  );

  renderer.clear();

  renderer.setRenderTarget(null);


  // ===================================================
  // EVENTS
  // ===================================================

  window.addEventListener(
    "mousemove",
    onMouseMove
  );

  window.addEventListener(
    "touchmove",
    onTouchMove,
    {
      passive: false,
    }
  );

  window.addEventListener(
    "resize",
    onWindowResize
  );


  // ===================================================
  // START WEBGL
  // ===================================================

  animate();


  // ===================================================
  // AJ LOADER / TRANSITION
  // ===================================================

  initLoader();


  // ===================================================
  // IMAGE PLACEHOLDER
  // ===================================================

  function createPlaceholderTexture(color) {

    const canvas =
      document.createElement("canvas");

    canvas.width = 512;
    canvas.height = 512;

    const ctx =
      canvas.getContext("2d");

    ctx.fillStyle = color;

    ctx.fillRect(
      0,
      0,
      canvas.width,
      canvas.height
    );


    const texture =
      new THREE.CanvasTexture(canvas);

    texture.minFilter =
      THREE.LinearFilter;

    texture.magFilter =
      THREE.LinearFilter;

    return texture;
  }


  // ===================================================
  // IMAGE LOADER
  // ===================================================

  function loadImage(
    url,
    texture,
    textureSizeVector
  ) {

    const img = new Image();

    img.crossOrigin = "Anonymous";


    img.onload = function () {

      const originalWidth =
        img.width;

      const originalHeight =
        img.height;


      textureSizeVector.set(
        originalWidth,
        originalHeight
      );


      console.log(
        `Loaded texture: ${url}, ${originalWidth}x${originalHeight}`
      );


      const maxSize = 4096;

      let newWidth =
        originalWidth;

      let newHeight =
        originalHeight;


      if (
        originalWidth > maxSize ||
        originalHeight > maxSize
      ) {

        console.log(
          "Image exceeds max texture size, resizing..."
        );


        if (
          originalWidth >
          originalHeight
        ) {

          newWidth = maxSize;

          newHeight =
            Math.round(
              (
                originalHeight /
                originalWidth
              ) *
              maxSize
            );

        } else {

          newHeight = maxSize;

          newWidth =
            Math.round(
              (
                originalWidth /
                originalHeight
              ) *
              maxSize
            );

        }

      }


      const canvas =
        document.createElement("canvas");

      canvas.width = newWidth;
      canvas.height = newHeight;


      const ctx =
        canvas.getContext("2d");


      ctx.drawImage(
        img,
        0,
        0,
        newWidth,
        newHeight
      );


      const newTexture =
        new THREE.CanvasTexture(canvas);

      newTexture.minFilter =
        THREE.LinearFilter;

      newTexture.magFilter =
        THREE.LinearFilter;


      if (url.includes("top")) {

        displayMaterial
          .uniforms
          .uTopTexture
          .value = newTexture;

      } else {

        displayMaterial
          .uniforms
          .uBottomTexture
          .value = newTexture;

      }

    };


    img.onerror = function (err) {

      console.error(
        `Failed to load image: ${url}`,
        err
      );

    };


    img.src = url;

  }


  // ===================================================
  // MOUSE
  // ===================================================

  function onMouseMove(event) {

    const canvasRect =
      canvas.getBoundingClientRect();


    if (

      event.clientX >=
        canvasRect.left &&

      event.clientX <=
        canvasRect.right &&

      event.clientY >=
        canvasRect.top &&

      event.clientY <=
        canvasRect.bottom

    ) {

      prevMouse.copy(mouse);


      mouse.x =
        (
          event.clientX -
          canvasRect.left
        ) /
        canvasRect.width;


      mouse.y =
        1 -
        (
          event.clientY -
          canvasRect.top
        ) /
        canvasRect.height;


      isMoving = true;

      lastMoveTime =
        performance.now();

    } else {

      isMoving = false;

    }

  }


  // ===================================================
  // TOUCH
  // ===================================================

  function onTouchMove(event) {

    if (
      event.touches.length === 0
    ) {
      return;
    }


    event.preventDefault();


    const canvasRect =
      canvas.getBoundingClientRect();


    const touchX =
      event.touches[0].clientX;

    const touchY =
      event.touches[0].clientY;


    if (

      touchX >=
        canvasRect.left &&

      touchX <=
        canvasRect.right &&

      touchY >=
        canvasRect.top &&

      touchY <=
        canvasRect.bottom

    ) {

      prevMouse.copy(mouse);


      mouse.x =
        (
          touchX -
          canvasRect.left
        ) /
        canvasRect.width;


      mouse.y =
        1 -
        (
          touchY -
          canvasRect.top
        ) /
        canvasRect.height;


      isMoving = true;

      lastMoveTime =
        performance.now();

    } else {

      isMoving = false;

    }

  }


  // ===================================================
  // RESIZE
  // ===================================================

  function onWindowResize() {

    const dpr =
      Math.min(
        window.devicePixelRatio,
        2
      );


    renderer.setSize(
      window.innerWidth,
      window.innerHeight
    );


    renderer.setPixelRatio(dpr);


    displayMaterial
      .uniforms
      .uResolution
      .value
      .set(
        window.innerWidth,
        window.innerHeight
      );


    displayMaterial
      .uniforms
      .uDpr
      .value = dpr;

  }


  // ===================================================
  // WEBGL ANIMATION
  // ===================================================

  function animate() {

    requestAnimationFrame(
      animate
    );


    const now =
      performance.now();


    // Stop drawing shortly after
    // mouse/touch stops

    if (
      isMoving &&
      now - lastMoveTime > 50
    ) {

      isMoving = false;

    }


    // -----------------------------------------------
    // Ping-pong simulation
    // -----------------------------------------------

    const prevTarget =
      pingPongTargets[
        currentTarget
      ];


    currentTarget =
      (currentTarget + 1) % 2;


    const currentRenderTarget =
      pingPongTargets[
        currentTarget
      ];


    trailsMaterial
      .uniforms
      .uPrevTrails
      .value =
      prevTarget.texture;


    trailsMaterial
      .uniforms
      .uMouse
      .value
      .copy(mouse);


    trailsMaterial
      .uniforms
      .uPrevMouse
      .value
      .copy(prevMouse);


    trailsMaterial
      .uniforms
      .uIsMoving
      .value =
      isMoving;


    renderer.setRenderTarget(
      currentRenderTarget
    );


    renderer.render(
      simScene,
      camera
    );


    // -----------------------------------------------
    // Final display
    // -----------------------------------------------

    displayMaterial
      .uniforms
      .uFluid
      .value =
      currentRenderTarget.texture;


    renderer.setRenderTarget(null);


    renderer.render(
      scene,
      camera
    );

  }


  // ===================================================
  // AJ LOADER
  // ===================================================

  function initLoader() {

    const loader =
      document.getElementById("loader");

    const home =
      document.getElementById("home");

    const loaderLogo =
      document.getElementById("loader-logo");


    const LOOP_DURATION = 2600;

    const MINIMUM_LOOPS = 2;


    let completedLoops = 0;

    let pageReady = false;

    let transitioning = false;

    let loopTimer = null;


    // -----------------------------------------------
    // Load AJ SVG
    // -----------------------------------------------

    fetch("./assets/AJ-loader.svg")

      .then(response => {

        if (!response.ok) {
          throw new Error(
            `HTTP error: ${response.status}`
          );
        }

        return response.text();

      })

      .then(svgText => {

        loaderLogo.innerHTML =
          svgText;


        startLoopTracking();

      })

      .catch(error => {

        console.error(
          "Failed to load AJ loader:",
          error
        );

      });


    // -----------------------------------------------
    // Page ready
    // -----------------------------------------------

    window.addEventListener(
      "load",
      () => {

        pageReady = true;

        checkTransition();

      }
    );


    // -----------------------------------------------
    // Track AJ loops
    // -----------------------------------------------

    function startLoopTracking() {

      loopTimer =
        setInterval(() => {

          completedLoops++;

          checkTransition();

        }, LOOP_DURATION);

    }


    // -----------------------------------------------
    // Check transition
    // -----------------------------------------------

    function checkTransition() {

      if (transitioning) {
        return;
      }


      if (!pageReady) {
        return;
      }


      if (
        completedLoops <
        MINIMUM_LOOPS
      ) {
        return;
      }


      finishAJ();

    }


    // -----------------------------------------------
    // Freeze AJ
    // -----------------------------------------------

    function finishAJ() {

      transitioning = true;


      clearInterval(
        loopTimer
      );


      const svg =
        loaderLogo.querySelector(
          "svg"
        );


      if (svg) {

        const animatedParts =
          svg.querySelectorAll(
            ".draw-a, .draw-j, .glow-a, .glow-j"
          );


        animatedParts.forEach(
          element => {

            element.style.animationPlayState =
              "paused";

          }
        );

      }


      // Small hold before reveal

      setTimeout(() => {

        startTransition();

      }, 120);

    }


    // -----------------------------------------------
    // Start AJ reveal
    // -----------------------------------------------

    function startTransition() {

      loader.classList.add(
        "transitioning"
      );


      // Let the homepage arrive
      // during the reveal

      setTimeout(() => {

        home.classList.add(
          "arrived"
        );

      }, 700);


      // Remove loader

      setTimeout(() => {

        loader.remove();

        document.body.style.overflow =
          "auto";

      }, 1900);

    }


    // -----------------------------------------------
    // Safety
    // -----------------------------------------------

    if (
      document.readyState ===
      "complete"
    ) {

      pageReady = true;

      checkTransition();

    }

  }

}