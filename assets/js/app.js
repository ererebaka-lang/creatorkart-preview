/* CreatorKart interactions — no build step required. */
(function () {
  "use strict";

  const root = document.documentElement;
  const queryTheme = new URLSearchParams(window.location.search).get("theme");
  const storedTheme = queryTheme || localStorage.getItem("creatorkart-theme");
  if (storedTheme === "dark" || storedTheme === "light") root.setAttribute("data-bs-theme", storedTheme);

  function showToast(message) {
    const toastEl = document.getElementById("appToast");
    if (!toastEl || !window.bootstrap) return;
    toastEl.querySelector(".toast-body").textContent = message;
    bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 3200 }).show();
  }

  document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      const next = root.getAttribute("data-bs-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-bs-theme", next);
      localStorage.setItem("creatorkart-theme", next);
      button.setAttribute("aria-label", `Switch to ${next === "dark" ? "light" : "dark"} mode`);
      showToast(`${next === "dark" ? "Dark" : "Light"} mode enabled.`);
    });
  });

  const sidebarToggle = document.querySelector("[data-sidebar-toggle]");
  if (sidebarToggle) {
    sidebarToggle.addEventListener("click", () => {
      if (window.innerWidth < 992) document.body.classList.toggle("sidebar-open");
      else document.body.classList.toggle("sidebar-collapsed");
    });
  }
  document.querySelector(".sidebar-backdrop")?.addEventListener("click", () => document.body.classList.remove("sidebar-open"));
  document.querySelectorAll(".side-link").forEach((link) => link.addEventListener("click", () => document.body.classList.remove("sidebar-open")));

  // Search + category/status filtering. Add data-search and data-filter-value to cards/rows.
  document.querySelectorAll("[data-filter-scope]").forEach((scope) => {
    const search = scope.querySelector("[data-filter-search]");
    const buttons = scope.querySelectorAll("[data-filter-button]");
    const items = scope.querySelectorAll("[data-filter-item]");
    const empty = scope.querySelector("[data-filter-empty]");
    let active = "all";

    function apply() {
      const query = (search?.value || "").trim().toLowerCase();
      let visible = 0;
      items.forEach((item) => {
        const matchesText = !query || item.textContent.toLowerCase().includes(query);
        const matchesFilter = active === "all" || (item.dataset.filterValue || "").split(" ").includes(active);
        const show = matchesText && matchesFilter;
        item.classList.toggle("d-none", !show);
        if (show) visible += 1;
      });
      empty?.classList.toggle("d-none", visible !== 0);
    }

    search?.addEventListener("input", apply);
    buttons.forEach((button) => button.addEventListener("click", () => {
      active = button.dataset.filterButton;
      buttons.forEach((b) => b.classList.toggle("active", b === button));
      apply();
    }));
  });


  // Storefront product details. Replace the demo link with a real affiliate URL in production.
  const productModalEl = document.getElementById("productModal");
  document.querySelectorAll("[data-product-view]").forEach((button) => {
    button.addEventListener("click", () => {
      const card = button.closest(".store-product");
      if (!card || !productModalEl || !window.bootstrap) return;
      const name = card.querySelector("h2")?.textContent.trim() || "Product";
      const category = card.querySelector(".badge-soft")?.textContent.trim() || "Creator pick";
      const meta = card.querySelector("p")?.textContent.trim() || "";
      const commission = card.querySelector("strong")?.textContent.trim() || "";
      const thumb = card.querySelector(".product-thumb");
      const modalThumb = productModalEl.querySelector("[data-product-modal-thumb]");
      productModalEl.querySelector("[data-product-modal-category]").textContent = category;
      productModalEl.querySelector("[data-product-modal-title]").textContent = name;
      productModalEl.querySelector("[data-product-modal-meta]").textContent = meta;
      productModalEl.querySelector("[data-product-modal-commission]").textContent = commission;
      modalThumb.textContent = thumb?.textContent.trim() || "CK";
      modalThumb.className = `product-modal-thumb ${[...(thumb?.classList || [])].find((c) => c.startsWith("thumb-")) || "thumb-violet"}`;
      const copyButton = productModalEl.querySelector("[data-product-modal-copy]");
      copyButton.dataset.copy = `https://example.com/alya-picks/${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
      bootstrap.Modal.getOrCreateInstance(productModalEl).show();
    });
  });

  document.querySelectorAll("[data-copy]").forEach((button) => {
    button.addEventListener("click", async () => {
      const value = button.dataset.copy;
      try {
        await navigator.clipboard.writeText(value);
        showToast("Link copied to clipboard.");
      } catch (_) {
        const input = document.createElement("textarea");
        input.value = value;
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        input.remove();
        showToast("Link copied to clipboard.");
      }
    });
  });

  document.querySelectorAll("[data-toast]").forEach((button) => {
    button.addEventListener("click", () => showToast(button.dataset.toast));
  });

  document.querySelectorAll("[data-wishlist]").forEach((button) => {
    button.addEventListener("click", () => {
      const active = button.getAttribute("aria-pressed") === "true";
      button.setAttribute("aria-pressed", String(!active));
      button.textContent = !active ? "♥ Saved" : "♡ Save";
      showToast(!active ? "Product saved to your list." : "Product removed from your list.");
    });
  });

  // Demo task list progress.
  const tasks = document.querySelectorAll("[data-task]");
  const taskProgress = document.querySelector("[data-task-progress]");
  const taskCount = document.querySelector("[data-task-count]");
  function updateTasks() {
    if (!tasks.length) return;
    const done = [...tasks].filter((task) => task.checked).length;
    tasks.forEach((task) => task.closest(".task")?.classList.toggle("done", task.checked));
    if (taskProgress) taskProgress.style.width = `${(done / tasks.length) * 100}%`;
    if (taskCount) taskCount.textContent = `${done} of ${tasks.length} complete`;
  }
  tasks.forEach((task) => task.addEventListener("change", updateTasks));
  updateTasks();

  // Lightweight SVG chart range switcher.
  const chartSets = {
    "7d": { points: "40,205 145,176 250,190 355,132 460,148 565,92 670,64", area: "M40,205 L145,176 L250,190 L355,132 L460,148 L565,92 L670,64 L670,238 L40,238 Z", total: "$1,284.60", change: "+18.4%" },
    "30d": { points: "40,218 145,198 250,158 355,172 460,112 565,126 670,58", area: "M40,218 L145,198 L250,158 L355,172 L460,112 L565,126 L670,58 L670,238 L40,238 Z", total: "$4,926.18", change: "+24.1%" },
    "90d": { points: "40,226 145,210 250,184 355,150 460,160 565,96 670,42", area: "M40,226 L145,210 L250,184 L355,150 L460,160 L565,96 L670,42 L670,238 L40,238 Z", total: "$13,842.90", change: "+41.7%" }
  };
  document.querySelectorAll("[data-chart-range]").forEach((button) => {
    button.addEventListener("click", () => {
      const data = chartSets[button.dataset.chartRange];
      if (!data) return;
      document.querySelectorAll("[data-chart-range]").forEach((b) => b.classList.toggle("active", b === button));
      document.querySelector("[data-chart-line]")?.setAttribute("points", data.points);
      document.querySelector("[data-chart-area]")?.setAttribute("d", data.area);
      const total = document.querySelector("[data-chart-total]");
      const change = document.querySelector("[data-chart-change]");
      if (total) total.textContent = data.total;
      if (change) change.textContent = data.change;
    });
  });

  document.querySelectorAll("[data-password-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      const input = document.getElementById(button.dataset.passwordToggle);
      if (!input) return;
      input.type = input.type === "password" ? "text" : "password";
      button.textContent = input.type === "password" ? "Show" : "Hide";
    });
  });

  document.querySelectorAll("form[data-demo-form]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      showToast(form.dataset.demoForm || "Saved successfully.");
    });
  });

  document.querySelectorAll("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
