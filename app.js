(() => {
  "use strict";

  const CHRIS_EMAIL = "hello@kerbside.energy";
  const SITE_URL = "https://lukeet332.github.io/fittest-dwarves/";
  const STORAGE_KEY = "short-list-dossier-v1";

  const athleteLines = {
    mikey: {
      name: "Mikey Witous",
      line: "USA — Adaptive CrossFit · 132 cm · 216 kg reported squat · 2022 WheelWOD champion"
    },
    pratik: {
      name: "Pratik Mohite",
      line: "India — Bodybuilding · 102 cm · 84 push-ups in 60 seconds · two Guinness World Records titles"
    },
    rich: {
      name: "Rich Willis",
      line: "UK — Powerlifting · 112 cm · 97.5 kg bench press · 2017 WPC world champion"
    },
    joby: {
      name: "Joby Mathew",
      line: "India — Arm wrestling · 104 cm · 24 world medals by 2017 · 5 golds at the 2013 World Dwarf Games"
    },
    ellie: {
      name: "Ellie Simmonds",
      line: "UK — Para swimming · 123 cm · 5 Paralympic golds, 1 silver, 2 bronze"
    },
    zach: {
      name: "Zach Shattuck",
      line: "USA — Para swimming · 137 cm · 7 medals at the 2013 World Dwarf Games · Paris 2024 relay silver"
    },
    juli: {
      name: "Juli Windsor",
      line: "USA — Marathon running · 114 cm · 3:42:00 marathon (2026) · provisional U.S. T40 record"
    }
  };

  const cards = Array.from(document.querySelectorAll(".athlete-card"));
  const checkboxes = Array.from(document.querySelectorAll("input[data-select]"));
  const countNodes = Array.from(document.querySelectorAll("[data-selected-count]"));
  const openers = Array.from(document.querySelectorAll("[data-open-dossier]"));
  const selectAllButton = document.querySelector("[data-select-all]");
  const searchInput = document.getElementById("search");
  const filterButtons = Array.from(document.querySelectorAll("[data-filter]"));
  const resultCount = document.getElementById("result-count");
  const emptyState = document.getElementById("empty-state");
  const dialog = document.getElementById("dossier-dialog");
  const mailtoLink = document.getElementById("mailto-link");
  const copyButton = document.getElementById("copy-dossier");
  const copyStatus = document.getElementById("copy-status");
  const previewSubject = document.getElementById("preview-subject");
  const previewBody = document.getElementById("preview-body");
  const closeButton = document.querySelector("[data-close-dialog]");

  const allIds = cards.map((card) => card.dataset.athleteId);
  const cardById = new Map(cards.map((card) => [card.dataset.athleteId, card]));
  const searchIndex = new Map(
    cards.map((card) => {
      const parts = [
        ".athlete-name",
        ".sport-tag",
        ".country",
        ".headline-stat",
        ".headline-label",
        ".card-copy",
        ".mini-stats"
      ]
        .map((selector) => card.querySelector(selector)?.textContent || "")
        .join(" ");
      return [card.dataset.athleteId, parts.replace(/\s+/g, " ").trim().toLowerCase()];
    })
  );

  const selected = new Set(allIds);
  let activeFilter = "all";
  let lastTrigger = null;

  function readStoredSelection() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw === null) return null;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return null;
      return parsed.filter((id) => cardById.has(id));
    } catch (error) {
      return null;
    }
  }

  function storeSelection() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(selected)));
    } catch (error) {
      // Private browsing, storage disabled, or quota exhausted: the dossier still works for this page view.
    }
  }

  function countLabel(count) {
    return count === 1 ? "athlete" : "athletes";
  }

  function updateSelectionUI() {
    const hasSelection = selected.size > 0;

    checkboxes.forEach((checkbox) => {
      checkbox.checked = selected.has(checkbox.dataset.select);
    });

    countNodes.forEach((node) => {
      node.textContent = String(selected.size);
    });

    openers.forEach((button) => {
      button.disabled = !hasSelection;
      if (hasSelection) {
        button.removeAttribute("title");
      } else {
        button.setAttribute("title", "Select at least one athlete first");
      }
    });

    if (selectAllButton) {
      selectAllButton.hidden = selected.size === allIds.length;
    }
  }

  function applyFilters() {
    const query = (searchInput?.value || "").trim().toLowerCase();
    let visible = 0;

    cards.forEach((card) => {
      const id = card.dataset.athleteId;
      const matchesDiscipline = activeFilter === "all" || card.dataset.sport === activeFilter;
      const matchesQuery = !query || (searchIndex.get(id) || "").includes(query);
      const show = matchesDiscipline && matchesQuery;

      card.hidden = !show;
      if (show) visible += 1;
    });

    if (emptyState) {
      emptyState.hidden = visible !== 0;
    }

    if (resultCount) {
      if (!query && activeFilter === "all") {
        resultCount.textContent = `Showing all ${cards.length} athletes`;
      } else if (visible === 0) {
        resultCount.textContent = "No athletes on show";
      } else {
        resultCount.textContent = `Showing ${visible} of ${cards.length} athletes`;
      }
    }
  }

  function buildDossier() {
    const chosen = allIds.filter((id) => selected.has(id));
    const entries = chosen.map((id) => athleteLines[id]).filter(Boolean);
    const noun = countLabel(entries.length);
    const subject = `The Short List — ${entries.length} ${noun}, all the numbers`;
    const body = [
      "Hi Chris,",
      "",
      `Here's the short list: ${entries.length} ${noun} with dwarfism and the numbers that make them worth a look.`,
      "",
      ...entries.flatMap((entry, index) => [`${index + 1}. ${entry.name}`, `   ${entry.line}`, ""]),
      "Sporting numbers only — no phone numbers.",
      "",
      `Full window, with sources: ${SITE_URL}`
    ].join("\n");

    const mailto = `mailto:${CHRIS_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g, "\r\n"))}`;
    return { subject, body, mailto };
  }

  function openDossier(trigger) {
    if (selected.size === 0 || !dialog) return;

    lastTrigger = trigger || null;
    const dossier = buildDossier();

    if (previewSubject) previewSubject.textContent = dossier.subject;
    if (previewBody) previewBody.textContent = dossier.body;
    if (mailtoLink) mailtoLink.href = dossier.mailto;
    if (copyStatus) copyStatus.textContent = "";

    if (!dialog.open) {
      dialog.showModal();
      document.documentElement.classList.add("modal-open");
    }

    window.requestAnimationFrame(() => {
      if (mailtoLink) mailtoLink.focus();
    });
  }

  async function copyText(text) {
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (error) {
        // Fall through to the legacy path.
      }
    }

    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-1000px";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();

    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch (error) {
      copied = false;
    }

    textarea.remove();
    return copied;
  }

  // Selection state
  const storedSelection = readStoredSelection();
  if (storedSelection !== null) {
    selected.clear();
    storedSelection.forEach((id) => selected.add(id));
  }

  checkboxes.forEach((checkbox) => {
    checkbox.addEventListener("change", () => {
      const id = checkbox.dataset.select;
      if (checkbox.checked) {
        selected.add(id);
      } else {
        selected.delete(id);
      }
      storeSelection();
      updateSelectionUI();
    });
  });

  if (selectAllButton) {
    selectAllButton.addEventListener("click", () => {
      selected.clear();
      allIds.forEach((id) => selected.add(id));
      storeSelection();
      updateSelectionUI();
      const first = cards.find((card) => !card.hidden);
      if (first) {
        const box = first.querySelector("input[data-select]");
        box?.focus({ preventScroll: true });
      }
    });
  }

  // Search and filter
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.filter || "all";
      filterButtons.forEach((other) => {
        other.setAttribute("aria-pressed", String(other === button));
      });
      applyFilters();
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", applyFilters);
  }

  // Dialog plumbing
  openers.forEach((button) => {
    button.addEventListener("click", () => openDossier(button));
  });

  if (closeButton) {
    closeButton.addEventListener("click", () => dialog?.close());
  }

  if (dialog) {
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) {
        dialog.close();
      }
    });

    dialog.addEventListener("close", () => {
      document.documentElement.classList.remove("modal-open");
      if (lastTrigger && document.contains(lastTrigger)) {
        lastTrigger.focus({ preventScroll: true });
      }
    });
  }

  if (copyButton) {
    copyButton.addEventListener("click", async () => {
      const dossier = buildDossier();
      const copied = await copyText(`Subject: ${dossier.subject}\n\n${dossier.body}`);
      if (copyStatus) {
        copyStatus.textContent = copied
          ? "Copied. Paste it anywhere."
          : "Couldn't copy automatically — select the preview text instead.";
      }
    });
  }

  if (mailtoLink) {
    mailtoLink.addEventListener("click", () => {
      if (copyStatus) {
        copyStatus.textContent = "Opening your email app…";
      }
    });
  }

  // Initial state
  updateSelectionUI();
  applyFilters();
})();
