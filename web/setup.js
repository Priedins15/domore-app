(function () {
  "use strict";

  var STORAGE_KEY = "domore.serverUrl";
  var form = document.getElementById("setupForm");
  var input = document.getElementById("serverUrl");
  var errorBox = document.getElementById("error");
  var savedBadge = document.getElementById("savedBadge");
  var openSavedBtn = document.getElementById("openSavedBtn");
  var platformLabel = document.getElementById("platformLabel");

  function readSaved() {
    try {
      return localStorage.getItem(STORAGE_KEY) || "";
    } catch (e) {
      return "";
    }
  }

  function writeSaved(value) {
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch (e) {
      // Storage can be unavailable in private modes; navigation still works.
    }
  }

  function detectPlatform() {
    var ua = navigator.userAgent || "";
    if (/Android/i.test(ua)) return "ANDROID APP";
    if (/iPhone|iPad|iPod/i.test(ua)) return "iOS APP";
    if (/Macintosh/i.test(ua)) return "macOS APP";
    if (/Windows/i.test(ua)) return "WINDOWS APP";
    if (/Linux/i.test(ua)) return "LINUX APP";
    return "DESKTOP / MOBILE";
  }

  function normalize(raw) {
    if (!raw) return null;
    var value = raw.trim();
    if (!/^https?:\/\//i.test(value)) value = "https://" + value;
    var url;
    try {
      url = new URL(value);
    } catch (e) {
      return null;
    }
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    if (!url.hostname || url.hostname.indexOf(".") === -1 && url.hostname !== "localhost") {
      return null;
    }
    // Accept a pasted app/login URL and reduce it to the deployment root.
    var path = url.pathname.replace(/\/+$/, "");
    path = path.replace(/\/(app|login|register|unlock|download|privacy)$/i, "");
    url.pathname = path || "/";
    url.search = "";
    url.hash = "";
    return url.toString().replace(/\/$/, "");
  }

  function showError(message) {
    errorBox.textContent = message;
    errorBox.hidden = false;
  }

  function clearError() {
    errorBox.textContent = "";
    errorBox.hidden = true;
  }

  function openDeck(base) {
    window.location.replace(base + "/app");
  }

  function updateSavedState() {
    var saved = readSaved();
    if (saved) {
      savedBadge.textContent = "CONNECTED";
      openSavedBtn.hidden = false;
      if (!input.value) input.value = saved;
    }
  }

  platformLabel.textContent = detectPlatform();

  var params = new URLSearchParams(window.location.search);
  var forceSetup = params.get("setup") === "1";
  var saved = readSaved();
  var fallback = (typeof window.DOMORE_DEFAULT_URL === "string" && window.DOMORE_DEFAULT_URL) || "";
  if (fallback) {
    var normalizedFallback = normalize(fallback);
    if (normalizedFallback) fallback = normalizedFallback;
  }

  if (!saved && fallback) {
    saved = fallback;
    writeSaved(saved);
  }

  // Normal app launch: jump straight into the saved deck.
  if (saved && !forceSetup) {
    updateSavedState();
    openDeck(saved);
    return;
  }

  if (saved) {
    input.value = saved;
  }
  updateSavedState();

  // Keep query strings clean once we show the setup screen.
  if (forceSetup && window.history && window.history.replaceState) {
    window.history.replaceState(null, "", window.location.pathname);
  }

  input.addEventListener("input", clearError);

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    clearError();
    var normalized = normalize(input.value);
    if (!normalized) {
      showError("Enter a valid server address, for example https://domore.example.com");
      input.focus();
      return;
    }
    writeSaved(normalized);
    openDeck(normalized);
  });

  openSavedBtn.addEventListener("click", function () {
    var latest = readSaved() || normalize(input.value);
    if (!latest) {
      showError("Enter a server address first.");
      input.focus();
      return;
    }
    openDeck(latest);
  });
})();
