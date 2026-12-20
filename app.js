(() => {
  "use strict";

  const CHRIS_EMAIL = "hello@kerbside.energy";
  const SITE_URL = "https://lukeet332.github.io/fittest-dwarves/";
  const STORAGE_KEY = "short-list-dossier-v2";

  const dwarfLines = {
    "gregzilla": { name: "Gregzilla", rank: 1, line: "The Gregs — side-eye · 9.9/10 · Sexiest overall" },
    "christopher": { name: "Christopher", rank: 2, line: "The Chrises — laugh · 9.7/10 · Runner-up heartthrob" },
    "g-reg": { name: "G-Reg", rank: 3, line: "The Gregs — wink · 9.5/10 · Certified heartthrob" },
    "chrissy": { name: "Chrissy", rank: 4, line: "The Chrises — wink · 9.3/10 · Trouble, probably" },
    "gregorio": { name: "Gregorio", rank: 5, line: "The Gregs — pout · 9.1/10 · He knows" },
    "topher": { name: "Topher", rank: 6, line: "The Chrises — surprise · 8.9/10 · Sweet chaos" },
    "gregg": { name: "Gregg", rank: 7, line: "The Gregs — laugh · 8.7/10 · Warm and funny" },
    "christobel": { name: "Christobel", rank: 8, line: "The Chrises — pout · 8.5/10 · Elegant menace" },
    "greg": { name: "Greg", rank: 9, line: "The Gregs — smile · 8.3/10 · Old reliable" },
    "crispin": { name: "Crispin", rank: 10, line: "The Chrises — eyebrow · 8.1/10 · Brooding" },
    "greggy": { name: "Greggy", rank: 11, line: "The Gregs — surprise · 7.9/10 · Enthusiastic" },
    "chris": { name: "Chris", rank: 12, line: "The Chrises — smile · 7.7/10 · Clean classic" },
    "gregster": { name: "Gregster", rank: 13, line: "The Gregs — eyebrow · 7.5/10 · Trying his best" },
    "chrispy": { name: "Chrispy", rank: 14, line: "The Chrises — side-eye · 7.3/10 · Least sexy" },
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

  const allIds = cards.map((card) => card.dataset.dwarfId);
  const cardById = new Map(cards.map((card) => [card.dataset.dwarfId, card]));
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
      return [card.dataset.dwarfId, parts.replace(/\s+/g, " ").trim().toLowerCase()];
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
    return count === 1 ? "dwarf" : "dwarfs";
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
        button.setAttribute("title", "Select at least one dwarf first");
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
      const id = card.dataset.dwarfId;
      const matchesDiscipline = activeFilter === "all" || card.dataset.window === activeFilter;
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
        resultCount.textContent = `Showing all ${cards.length} dwarfs`;
      } else if (visible === 0) {
        resultCount.textContent = "No dwarfs on show";
      } else {
        resultCount.textContent = `Showing ${visible} of ${cards.length} dwarfs`;
      }
    }
  }

  function buildDossier() {
    const chosen = allIds.filter((id) => selected.has(id));
    const entries = chosen.map((id) => dwarfLines[id]).filter(Boolean);
    const noun = countLabel(entries.length);
    const subject = `The Short List — ${entries.length} ${noun}, sexiest to least sexy`;
    const body = [
      "Hi Chris,",
      "",
      `Here's the short list: ${entries.length} ${noun}, ranked from sexiest to least sexy. Totally fictional, mostly harmless.`,
      "",
      ...entries.flatMap((entry) => [`${entry.rank}. ${entry.name}`, `   ${entry.line}`, ""]),
      "Fantasy characters only — not people with dwarfism. Scores are invented; Omar will still haggle them.",
      "",
      `Both windows and the live ranking: ${SITE_URL}`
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
