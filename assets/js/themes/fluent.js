(() => {
  "use strict";

  const { addFilter } = wp.hooks;
  const { __ } = wp.i18n;
  const MODE_STORAGE_KEY = "alpaca-takeover-fluent-mode";
  const FILTER_POPOVER_CONTENT_SELECTOR =
    ".alpaca-filter-control-popover-content[data-alpaca-filter-trigger-width]";
  const FLUENT_LABEL_COLOR_OPTIONS = [
    "#c50f1f",
    "#b6480e",
    "#986f0b",
    "#107c10",
    "#038387",
    "#0078d4",
    "#5c2e91",
    "#bf0077",
  ];

  /**
   * Read the saved Fluent color mode.
   *
   * @return {"light"|"dark"|null} Saved mode, if available.
   */
  function getSavedMode() {
    try {
      const savedMode = window.localStorage.getItem(MODE_STORAGE_KEY);

      return "light" === savedMode || "dark" === savedMode ? savedMode : null;
    } catch (error) {
      if (!(error instanceof DOMException)) {
        throw error;
      }

      console.error("Unable to read the Fluent color mode from localStorage.", error);
      return null;
    }
  }

  /**
   * Save the selected Fluent color mode.
   *
   * @param {"light"|"dark"} mode Selected mode.
   * @return {void}
   */
  function saveMode(mode) {
    try {
      window.localStorage.setItem(MODE_STORAGE_KEY, mode);
    } catch (error) {
      if (!(error instanceof DOMException)) {
        throw error;
      }

      console.error("Unable to save the Fluent color mode to localStorage.", error);
    }
  }

  const savedMode = getSavedMode();

  if ("dark" === savedMode) {
    document.documentElement.setAttribute("data-alpaca-fluent-mode", "dark");
  }

  /**
   * Apply the selected mode to the Fluent admin screen.
   *
   * @param {"light"|"dark"} mode Selected mode.
   * @return {void}
   */
  function applyMode(mode) {
    const body = document.body;

    if (!body || !body.classList.contains("alpaca-theme-fluent")) {
      return;
    }

    body.classList.toggle("alpaca-mode-light", "light" === mode);
    body.classList.toggle("alpaca-mode-dark", "dark" === mode);
    document.documentElement.removeAttribute("data-alpaca-fluent-mode");
  }

  /**
   * Apply the trigger width to a Fluent filter popover.
   *
   * @param {Element} content Filter popover content element.
   * @return {void}
   */
  function applyFilterPopoverWidth(content) {
    const triggerWidth = Number(
      content.getAttribute("data-alpaca-filter-trigger-width"),
    );

    if (!Number.isFinite(triggerWidth) || triggerWidth <= 0) {
      console.error("Invalid Fluent filter popover trigger width.", content);
      return;
    }

    content.style.setProperty(
      "--alpaca-filter-popover-trigger-width",
      `${triggerWidth}px`,
    );
  }

  /**
   * Apply Fluent filter widths to a node and its descendants.
   *
   * @param {Node} node Newly added DOM node.
   * @return {void}
   */
  function applyFilterPopoverWidths(node) {
    if (!(node instanceof Element)) {
      return;
    }

    if (node.matches(FILTER_POPOVER_CONTENT_SELECTOR)) {
      applyFilterPopoverWidth(node);
    }

    node
      .querySelectorAll(FILTER_POPOVER_CONTENT_SELECTOR)
      .forEach(applyFilterPopoverWidth);
  }

  /**
   * Watch for filter popovers rendered after the Fluent script loads.
   *
   * @return {void}
   */
  function initializeFilterPopoverWidths() {
    const body = document.body;

    if (!body) {
      return;
    }

    document
      .querySelectorAll(FILTER_POPOVER_CONTENT_SELECTOR)
      .forEach(applyFilterPopoverWidth);

    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if ("attributes" === mutation.type) {
          if (
            mutation.target instanceof Element &&
            mutation.target.matches(FILTER_POPOVER_CONTENT_SELECTOR)
          ) {
            applyFilterPopoverWidth(mutation.target);
          }

          return;
        }

        mutation.addedNodes.forEach(applyFilterPopoverWidths);
      });
    });

    observer.observe(body, {
      attributes: true,
      attributeFilter: ["data-alpaca-filter-trigger-width"],
      childList: true,
      subtree: true,
    });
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

    if (document.getElementById("alpaca-fluent-mode-toggle")) {
      return true;
    }

    const toggle = document.createElement("button");
    toggle.id = "alpaca-fluent-mode-toggle";
    toggle.type = "button";
    toggle.className = "alpaca-fluent-mode-toggle";
    toggle.setAttribute("role", "switch");
    toggle.setAttribute("aria-label", __("Dark mode", "alpaca-issue-tracker"));

    const label = document.createElement("span");
    label.className = "alpaca-fluent-mode-toggle__label";
    label.textContent = __("Dark mode", "alpaca-issue-tracker");

    const control = document.createElement("span");
    control.className = "alpaca-fluent-mode-toggle__control";
    control.setAttribute("aria-hidden", "true");
    control.innerHTML = `
      <svg class="alpaca-fluent-mode-toggle__icon alpaca-fluent-mode-toggle__icon--sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" focusable="false">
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
      <span class="alpaca-fluent-mode-toggle__track">
        <span class="alpaca-fluent-mode-toggle__thumb"></span>
      </span>
      <svg class="alpaca-fluent-mode-toggle__icon alpaca-fluent-mode-toggle__icon--moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" focusable="false">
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

      applyMode(nextMode);
      updateToggle(nextMode);
      saveMode(nextMode);
    });

    utilityMenu.insertBefore(toggle, panel);

    return true;
  }

  /**
   * Restore the preferred mode and attach the Fluent switch.
   *
   * @return {void}
   */
  function initializeFluentMode() {
    const body = document.body;

    if (!body || !body.classList.contains("alpaca-theme-fluent")) {
      document.documentElement.removeAttribute("data-alpaca-fluent-mode");
      return;
    }

    const currentMode =
      savedMode ||
      (body.classList.contains("alpaca-mode-dark") ? "dark" : "light");

    applyMode(currentMode);
    initializeFilterPopoverWidths();

    const adminMenu = document.getElementById("adminmenu");

    if (!adminMenu) {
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

  /**
   * Return accessible Fluent shared colors for issue labels.
   *
   * @return {string[]} Fluent shared color options.
   */
  function getFluentLabelColorOptions() {
    return FLUENT_LABEL_COLOR_OPTIONS;
  }

  addFilter(
    "alpaca.label_color_options",
    "alpaca-takeover/fluent-label-colors",
    getFluentLabelColorOptions,
  );

  if ("loading" === document.readyState) {
    document.addEventListener("DOMContentLoaded", initializeFluentMode, {
      once: true,
    });
  } else {
    initializeFluentMode();
  }
})();
