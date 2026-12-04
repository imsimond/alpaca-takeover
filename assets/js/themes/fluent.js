(() => {
  "use strict";

  const { addFilter } = wp.hooks;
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

  /**
   * Initialize Fluent filter popover behavior.
   *
   * @return {void}
   */
  function initializeFluentBehavior() {
    if (!document.body?.classList.contains("alpaca-theme-fluent")) {
      return;
    }

    initializeFilterPopoverWidths();
  }

  if ("loading" === document.readyState) {
    document.addEventListener("DOMContentLoaded", initializeFluentBehavior, {
      once: true,
    });
  } else {
    initializeFluentBehavior();
  }
})();
