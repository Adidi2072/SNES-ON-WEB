(() => {
  const input = document.getElementById("rom-file");
  const fileName = document.getElementById("file-name");
  const loading = document.getElementById("loading");
  const detail = document.getElementById("loading-detail");
  const empty = document.getElementById("empty");
  const game = document.getElementById("game");
  const fullscreen = document.getElementById("fullscreen");
  const reset = document.getElementById("reset");

  let currentRomUrl = null;
  let loaderScript = null;

  function setLoading(show, message) {
    loading.hidden = !show;
    if (message) detail.textContent = message;
  }

  function clearPreviousGame() {
    game.replaceChildren();
    game.style.display = "none";
    fullscreen.disabled = true;
    reset.disabled = true;
    if (currentRomUrl) URL.revokeObjectURL(currentRomUrl);
    currentRomUrl = null;
    if (loaderScript) {
      loaderScript.remove();
      loaderScript = null;
    }
  }

  input.addEventListener("change", () => {
    const file = input.files && input.files[0];
    if (!file) return;

    const extension = file.name.toLowerCase().split(".").pop();
    if (!["sfc", "smc"].includes(extension)) {
      alert("Choisis une ROM Super Nintendo au format .sfc ou .smc.");
      input.value = "";
      return;
    }

    clearPreviousGame();
    currentRomUrl = URL.createObjectURL(file);
    fileName.textContent = file.name;
    empty.hidden = true;
    setLoading(true, "Chargement du cœur Super Nintendo…");

    // EmulatorJS reads its EJS_* configuration when loader.js is added.
    // Configure the SNES core first, then load the script exactly once.
    window.EJS_player = "#game";
    window.EJS_core = "snes";
    window.EJS_gameUrl = currentRomUrl;
    window.EJS_gameName = file.name.replace(/\.(sfc|smc)$/i, "");
    window.EJS_pathtodata = "https://cdn.emulatorjs.org/stable/data/";
    window.EJS_language = "fr-FR";
    window.EJS_biosUrl = "";
    window.EJS_startOnLoaded = true;
    window.EJS_color = "#8b7cf6";
    window.EJS_ready = () => {
      game.style.display = "block";
      setLoading(false);
      fullscreen.disabled = false;
      reset.disabled = false;
    };

    loaderScript = document.createElement("script");
    loaderScript.src = "https://cdn.emulatorjs.org/stable/data/loader.js";
    loaderScript.async = true;
    loaderScript.onerror = () => {
      setLoading(false);
      empty.hidden = false;
      alert("EmulatorJS n’a pas pu être chargé. Vérifie ta connexion puis réessaie.");
    };
    document.head.appendChild(loaderScript);
  });

  fullscreen.addEventListener("click", () => {
    if (game.requestFullscreen) game.requestFullscreen();
    else if (game.webkitRequestFullscreen) game.webkitRequestFullscreen();
  });

  reset.addEventListener("click", () => {
    if (!currentRomUrl) return;
    input.value = "";
    clearPreviousGame();
    fileName.textContent = "Aucun jeu sélectionné";
    empty.hidden = false;
    setLoading(false);
  });
})();
