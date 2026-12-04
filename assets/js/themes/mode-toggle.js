(() => {
  "use strict";

  const { __ } = wp.i18n;
  const settings = window.alpacaTakeoverModeToggleSettings;
  const themeId = settings?.theme;
  const supportedThemes = ["fluent", "material", "geranium"];

  if (!supportedThemes.includes(themeId)) {
    console.error("The Alpaca Takeover mode toggle has an unsupported theme.", themeId);
    return;
  }

  const modeStorageKey = `alpaca-takeover-${themeId}-mode`;

  /**
   * Read the saved color mode for the active theme.
   *
   * @return {"light"|"dark"|null} Saved mode, if available.
   */
  function getSavedMode() {
    try {
      const savedMode = window.localStorage.getItem(modeStorageKey);

      return "light" === savedMode || "dark" === savedMode ? savedMode : null;
    } catch (error) {
      if (!(error instanceof DOMException)) {
        throw error;
      }

      console.error("Unable to read the saved color mode.", error);
      return null;
    }
  }

  /**
   * Save the selected color mode for the active theme.
   *
   * @param {"light"|"dark"} mode Selected mode.
   * @return {void}
   */
  function saveMode(mode) {
    try {
      window.localStorage.setItem(modeStorageKey, mode);
    } catch (error) {
      if (!(error instanceof DOMException)) {
        throw error;
      }

      console.error("Unable to save the selected color mode.", error);
    }
  }

  /**
   * Set the root mode attributes used before the body is available.
   *
   * @param {"light"|"dark"} mode Selected mode.
   * @return {void}
   */
  function setDocumentMode(mode) {
    const root = document.documentElement;

    if ("dark" === mode) {
      root.setAttribute("data-alpaca-theme-mode", "dark");
    } else {
      root.removeAttribute("data-alpaca-theme-mode");
    }

    if ("fluent" === themeId && "dark" === mode) {
      root.setAttribute("data-alpaca-fluent-mode", "dark");
    } else {
      root.removeAttribute("data-alpaca-fluent-mode");
    }
  }

  const savedMode = getSavedMode();

  if ("dark" === savedMode) {
    setDocumentMode(savedMode);
  }

  /**
   * Apply the selected mode to the active theme.
   *
   * @param {"light"|"dark"} mode Selected mode.
   * @return {boolean} Whether the mode was applied.
   */
  function applyMode(mode) {
    const body = document.body;

    if (!body || !body.classList.contains(`alpaca-theme-${themeId}`)) {
      console.error("Unable to apply the selected color mode to the active theme.");
      return false;
    }

    body.classList.toggle("alpaca-mode-light", "light" === mode);
    body.classList.toggle("alpaca-mode-dark", "dark" === mode);
    setDocumentMode(mode);

    return true;
  }

  /**
   * Create the mode switch beside the admin options control.
   *
   * @param {"light"|"dark"} mode Current color mode.
   * @return {boolean} Whether the switch was created or already exists.
   */
  function createModeToggle(mode) {
    const utilityMenu = document.getElementById("alpaca-utility-menu");
    const panel = document.getElementById("alpaca-utility-panel");

    if (!utilityMenu || !panel) {
      return false;
    }

    if (document.getElementById("alpaca-mode-toggle")) {
      return true;
    }

    const toggle = document.createElement("button");
    toggle.id = "alpaca-mode-toggle";
    toggle.type = "button";
    toggle.className = "alpaca-mode-toggle";
    toggle.setAttribute("role", "switch");
    toggle.setAttribute("aria-label", __("Dark mode", "alpaca-issue-tracker"));

    const label = document.createElement("span");
    label.className = "alpaca-mode-toggle__label";
    label.textContent = __("Dark mode", "alpaca-issue-tracker");

    const control = document.createElement("span");
    control.className = "alpaca-mode-toggle__control";
    control.setAttribute("aria-hidden", "true");
    control.innerHTML = `
      <svg class="alpaca-mode-toggle__icon alpaca-mode-toggle__icon--sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" focusable="false">
        <circle cx="12" cy="12" r="4"></circle>
        <path d="M12 2v2"></path>
        <path d="M12 20v2"></path>
        <path d="m4.93 4.93 1.41 1.41"></path>
        <path d="m17.66 17.66 1.41 1.41"></path>
        <path d="M2 12h2"></path>
        <path d="M20 12h2"></path>
        <path d="m6.34 17.66-1.41 1.41"></path>
        <path d="m19.07 4.93-1.41 1.41"></path>
      </svg>
      <span class="alpaca-mode-toggle__track">
        <span class="alpaca-mode-toggle__thumb"></span>
      </span>
      <svg class="alpaca-mode-toggle__icon alpaca-mode-toggle__icon--moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" focusable="false">
        <path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"></path>
      </svg>
    `;
    toggle.append(label, control);

    const updateToggle = (currentMode) => {
      const isDarkMode = "dark" === currentMode;

      toggle.setAttribute("aria-checked", String(isDarkMode));
      toggle.setAttribute(
        "title",
        isDarkMode
          ? __("Switch to light mode", "alpaca-issue-tracker")
          : __("Switch to dark mode", "alpaca-issue-tracker"),
      );
    };

    updateToggle(mode);
    toggle.addEventListener("click", () => {
      const nextMode =
        document.body.classList.contains("alpaca-mode-dark") ? "light" : "dark";

      if (!applyMode(nextMode)) {
        return;
      }

      updateToggle(nextMode);
      saveMode(nextMode);
    });

    utilityMenu.insertBefore(toggle, panel);

    return true;
  }

  /**
   * Restore the preferred mode and attach the switch.
   *
   * @return {void}
   */
  function initializeModeToggle() {
    const body = document.body;

    if (!body || !body.classList.contains(`alpaca-theme-${themeId}`)) {
      console.error("Unable to initialize the mode toggle for the active theme.");
      return;
    }

    const currentMode =
      savedMode ||
      (body.classList.contains("alpaca-mode-dark") ? "dark" : "light");

    if (!applyMode(currentMode)) {
      return;
    }

    const adminMenu = document.getElementById("adminmenu");

    if (!adminMenu) {
      console.error("Unable to find the WordPress admin menu for the mode toggle.");
      return;
    }

    if (createModeToggle(currentMode)) {
      return;
    }

    const observer = new MutationObserver(() => {
      if (createModeToggle(currentMode)) {
        observer.disconnect();
      }
    });

    observer.observe(adminMenu, { childList: true });
  }

  if ("loading" === document.readyState) {
    document.addEventListener("DOMContentLoaded", initializeModeToggle, {
      once: true,
    });
  } else {
    initializeModeToggle();
  }
})();
