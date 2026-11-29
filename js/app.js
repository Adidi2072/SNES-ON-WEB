(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const romInput = $("romInput");
  const placeholder = $("placeholder");
  const game = $("game");
  const loading = $("loading");
  const screenWrap = $("screenWrap");
  let emulatorStarted = false;
  let loaderInjected = false;
  let currentObjectUrl = null;

  function setStatus(message, isError = false) {
    $("gameName").textContent = message;
    $("gameName").style.color = isError ? "#ff9caa" : "";
  }

  function showError(message) {
    loading.hidden = true;
    placeholder.hidden = false;
    game.style.display = "none";
    setStatus(message, true);
  }

  romInput.addEventListener("change", (event) => {
    const file = event.target.files && event.target.files[0];
    event.target.value = "";
    if (!file) return;

    const ext = file.name.split(".").pop().toLowerCase();
    if (!["sfc", "smc"].includes(ext)) {
      setStatus("Format non pris en charge — choisissez .sfc ou .smc", true);
      return;
    }
    if (loaderInjected || emulatorStarted) {
      setStatus("Pour charger un autre jeu, rechargez la page puis choisissez sa ROM.", true);
      return;
    }

    loading.hidden = false;
    placeholder.hidden = true;
    game.style.display = "none";
    $("fullscreenBtn").disabled = true;
    setStatus("Préparation de " + file.name + "…");

    try {
      currentObjectUrl = URL.createObjectURL(file);

      // EmulatorJS reads its configuration from globals before loader.js is executed.
      window.EJS_player = "#game";
      window.EJS_core = "snes";
      window.EJS_gameUrl = currentObjectUrl;
      window.EJS_gameName = file.name.replace(/\.(sfc|smc)$/i, "");
      window.EJS_pathtodata = "https://cdn.emulatorjs.org/stable/data/";
      window.EJS_startOnLoaded = true;
      window.EJS_color = "#8b8cff";
      window.EJS_volume = 0.7;
      window.EJS_gameID = 1;
      window.EJS_mouse = false;
      window.EJS_multitap = false;
      window.EJS_ready = () => {
        emulatorStarted = true;
        loading.hidden = true;
        game.style.display = "flex";
        $("fullscreenBtn").disabled = false;
        setStatus(file.name);
      };
      window.EJS_onSaveState = () => setStatus(file.name + " — Save State créé");
      window.EJS_onLoadState = () => setStatus(file.name + " — Save State chargé");

      loaderInjected = true;
      const script = document.createElement("script");
      script.src = "https://cdn.emulatorjs.org/stable/data/loader.js";
      script.async = true;
      script.onerror = () => {
        loaderInjected = false;
        showError("Impossible de charger EmulatorJS. Vérifiez la connexion puis rechargez la page.");
      };
      document.head.appendChild(script);
    } catch (error) {
      console.error(error);
      showError("Erreur pendant l’initialisation de l’émulateur.");
    }
  });

  $("fullscreenBtn").addEventListener("click", async () => {
    try {
      if (!document.fullscreenElement) await screenWrap.requestFullscreen();
      else await document.exitFullscreen();
    } catch (error) {
      setStatus("Plein écran indisponible dans ce navigateur.", true);
    }
  });

  $("helpBtn").addEventListener("click", () => $("helpDialog").showModal());
  $("helpOk").addEventListener("click", () => $("helpDialog").close());
  $("controlsBtn").addEventListener("click", () => $("controlsDialog").showModal());

  window.addEventListener("beforeunload", () => {
    if (currentObjectUrl) URL.revokeObjectURL(currentObjectUrl);
  });
})();
