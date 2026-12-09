(() => {
  "use strict";

  const scenes = Array.from(document.querySelectorAll(".scene"));
  const progressFill = document.getElementById("progress-fill");
  const audio = document.getElementById("birthday-audio");
  const musicToggle = document.getElementById("music-toggle");
  const restartButton = document.getElementById("restart-button");
  const toast = document.getElementById("toast");
  const candles = Array.from(document.querySelectorAll(".candle"));
  const wishComplete = document.getElementById("wish-complete");
  const cakeInstruction = document.getElementById("cake-instruction");
  const gate = document.getElementById("gate");
  const gatePlay = document.getElementById("gate-play");
  let currentScene = 0;
  let toastTimer;

  function createStars() {
    const field = document.getElementById("star-field");
    if (!field) return;
    const count = window.innerWidth < 600 ? 48 : 90;
    for (let i = 0; i < count; i += 1) {
      const star = document.createElement("span");
      star.className = "star";
      star.style.left = `${Math.random() * 100}%`;
      star.style.top = `${Math.random() * 100}%`;
      star.style.setProperty("--duration", `${2 + Math.random() * 4}s`);
      star.style.animationDelay = `${Math.random() * 4}s`;
      if (Math.random() > 0.8) {
        star.style.width = "3px";
        star.style.height = "3px";
      }
      field.appendChild(star);
    }
  }

  function createFloatingHearts() {
    const field = document.getElementById("floating-hearts");
    if (!field) return;
    [8, 24, 39, 57, 73, 89].forEach((left, index) => {
      const heart = document.createElement("span");
      heart.className = "float-heart";
      heart.textContent = index % 2 ? "✧" : "♡";
      heart.style.left = `${left}%`;
      heart.style.setProperty("--size", `${12 + (index % 3) * 5}px`);
      heart.style.setProperty("--duration", `${15 + index * 2}s`);
      heart.style.setProperty("--delay", `${index * -2.2}s`);
      field.appendChild(heart);
    });
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2600);
  }

  function goToScene(nextIndex) {
    if (nextIndex < 0 || nextIndex >= scenes.length || nextIndex === currentScene) return;
    const previous = scenes[currentScene];
    const next = scenes[nextIndex];
    previous.classList.add("is-leaving");
    previous.setAttribute("aria-hidden", "true");
    window.setTimeout(() => {
      previous.classList.remove("is-active", "is-leaving");
      next.classList.add("is-active");
      next.setAttribute("aria-hidden", "false");
      currentScene = nextIndex;
      progressFill.style.width = `${((currentScene + 1) / scenes.length) * 100}%`;
      window.scrollTo({ top: 0, behavior: "smooth" });
      if (currentScene === 1) launchConfetti(65);
    }, 240);
  }

  document.querySelectorAll("[data-next]").forEach((button) => {
    button.addEventListener("click", () => goToScene(currentScene + 1));
  });

  function launchConfetti(amount = 50) {
    const colours = ["#ffc2d9", "#d6c6ff", "#ffe7af", "#fff7f3", "#f5a9bd"];
    for (let i = 0; i < amount; i += 1) {
      const piece = document.createElement("span");
      piece.className = "confetti-piece";
      piece.style.left = `${Math.random() * 100}vw`;
      piece.style.background = colours[Math.floor(Math.random() * colours.length)];
      piece.style.setProperty("--fall-time", `${2.2 + Math.random() * 2.2}s`);
      piece.style.setProperty("--drift", `${Math.random() * 150 - 75}px`);
      piece.style.animationDelay = `${Math.random() * 0.45}s`;
      piece.style.transform = `rotate(${Math.random() * 180}deg)`;
      document.body.appendChild(piece);
      window.setTimeout(() => piece.remove(), 5200);
    }
  }

  candles.forEach((candle) => {
    candle.addEventListener("click", () => {
      if (candle.classList.contains("is-out")) return;
      candle.classList.add("is-out");
      candle.setAttribute("aria-label", "Candle blown out");
      const remaining = candles.filter((item) => !item.classList.contains("is-out")).length;
      if (remaining === 0) {
        cakeInstruction.textContent = "Wish made. Now let the magic find its way to you. 💗";
        cakeInstruction.classList.add("is-done");
        wishComplete.classList.add("visible");
        launchConfetti(95);
      } else {
        cakeInstruction.textContent = `${remaining} little ${remaining === 1 ? "flame" : "flames"} left — make your wish!`;
      }
    });
  });

  function setMusicUI(playing) {
    musicToggle.setAttribute("aria-pressed", playing ? "true" : "false");
    musicToggle.setAttribute("aria-label", playing ? "Pause background music" : "Play background music");
    musicToggle.querySelector(".music-label").textContent = playing ? "Pause music" : "Play music";
    musicToggle.querySelector(".music-icon").textContent = playing ? "\u275A\u275A" : "\u266B";
    musicToggle.classList.toggle("is-playing", playing);
  }

  async function startMusic() {
    try {
      await audio.play();
      setMusicUI(true);
      return true;
    } catch (error) {
      setMusicUI(false);
      showToast("Tap \u201cPlay music\u201d at the top to start the song \u266a");
      return false;
    }
  }

  musicToggle.addEventListener("click", () => {
    if (audio.paused) {
      startMusic();
    } else {
      audio.pause();
      setMusicUI(false);
    }
  });

  audio.addEventListener("error", () => {
    setMusicUI(false);
    showToast("Music file not found: put birthday-song.mp3 inside assets/music/");
  });

  function openGate() {
    document.body.classList.add("gate-open");
    gate.classList.remove("is-closing");
    gate.hidden = false;
    window.setTimeout(() => gatePlay.focus({ preventScroll: true }), 50);
  }

  function closeGate() {
    gate.classList.add("is-closing");
    document.body.classList.remove("gate-open");
    window.setTimeout(() => { gate.hidden = true; }, 600);
  }

  gatePlay.addEventListener("click", () => {
    // play() is called straight from the tap so phones allow the sound
    startMusic();
    closeGate();
    launchConfetti(40);
  });

  document.querySelectorAll("[data-photo-card]").forEach((card) => {
    const image = card.querySelector("img");
    const fallback = card.querySelector(".photo-fallback");
    const revealImage = () => {
      if (image.naturalWidth > 0) {
        fallback.hidden = true;
        image.style.display = "block";
      } else {
        fallback.hidden = false;
        image.style.display = "none";
      }
    };
    image.addEventListener("load", revealImage);
    image.addEventListener("error", revealImage);
    if (image.complete) revealImage();
  });

  restartButton.addEventListener("click", () => {
    candles.forEach((candle) => {
      candle.classList.remove("is-out");
      candle.setAttribute("aria-label", `Blow out candle ${candles.indexOf(candle) + 1}`);
    });
    cakeInstruction.textContent = "Tap the candles to make your birthday wish ✨";
    cakeInstruction.classList.remove("is-done");
    wishComplete.classList.remove("visible");
    goToScene(0);
  });

  createStars();
  createFloatingHearts();
  openGate();
})();
