// Editor page behaviour: live preview, proofs list, saving.
(() => {
  "use strict";
  let dirty = false;
  let remarksPanel;

  async function postJSON(url, data, options) {
    const r = await fetch(url, { ...options, method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    let body = {};
    try {
      body = await r.json();
    } catch {
      /* ignore */
    }
    if (!r.ok) throw Object.assign(new Error(body.error || "HTTP " + r.status), { status: r.status, owner: body.owner });
    return body;
  }

  const activeEditLocks = new Set();
  const lockIdleMs = 10 * 60_000;

  function wireEditLock(form, { target, revision, draft }) {
    const notice = form.querySelector(".edit-lock-notice");
    const message = notice.querySelector('[role="status"]');
    const copyBox = notice.querySelector("textarea");
    const reload = notice.querySelector("button");
    const submit = form.querySelector('[type="submit"]');
    let token, pending, timer;
    let owner = null;
    let stale = false;
    let saving = false;
    let lastInput = Date.now();

    function render() {
      submit.disabled = saving || stale || owner !== null;
      const text = stale ? "这一条刚被修改过，请重新加载后再编辑。 (This item has just been changed. Reload it before editing.)"
        : owner === null ? "" : owner + " 正在编辑这一条，请稍后。 (" + owner + " is editing this item. Please wait.)";
      notice.hidden = !text;
      if (message.textContent !== text) message.textContent = text;
      reload.hidden = !stale;
      const unsaved = stale ? draft() : null;
      copyBox.parentElement.hidden = unsaved == null;
      if (unsaved != null && copyBox.value !== unsaved) copyBox.value = unsaved;
    }

    function schedule() {
      clearTimeout(timer);
      const remaining = lockIdleMs - (Date.now() - lastInput);
      if (!token || stale || remaining <= 0) return;
      timer = setTimeout(renew, Math.min(remaining, owner === null ? 30_000 : 15_000));
    }

    function release(previousToken) {
      return postJSON("/api/edit/lock", { target, token: previousToken, release: true }, { keepalive: true }).catch(() => {});
    }

    async function renew() {
      if (!token || stale || pending?.token === token || Date.now() - lastInput >= lockIdleMs) return;
      if (saving) return schedule();
      const request = { token };
      const pageRevision = revision();
      pending = request;
      try {
        const out = await postJSON("/api/edit/lock", { target, token: request.token }, { signal: AbortSignal.timeout(10_000) });
        if (token !== request.token) {
          if (out.ok) release(request.token);
          return;
        }
        if (pending !== request || saving) return;
        owner = out.ok ? null : out.owner;
        if (out.ok && pageRevision === revision() && pageRevision !== out.revision) stale = true;
      } catch {
        // The save endpoint still checks the lock if this request failed.
        if (token === request.token && pending === request && !saving) owner = null;
      } finally {
        if (pending === request) {
          pending = null;
          if (token === request.token) {
            render();
            if (stale) suspend();
            else schedule();
          }
        }
      }
    }

    function resume() {
      if (token || stale) return;
      token = crypto.randomUUID();
      lastInput = Date.now();
      renew();
    }

    function suspend() {
      clearTimeout(timer);
      if (token) release(token);
      token = null;
    }

    function onInput(event) {
      if (event.target.closest(".remark-form, .edit-lock-notice")) return;
      const wasIdle = Date.now() - lastInput >= lockIdleMs;
      lastInput = Date.now();
      if (stale) render();
      else if (wasIdle) renew();
    }

    reload.addEventListener("click", () => location.reload());
    form.addEventListener("input", onInput);
    form.addEventListener("edit-structure-change", onInput);
    const pageLock = { target, suspend, resume, renew };
    activeEditLocks.add(pageLock);
    resume();
    return {
      beginSave() {
        if (submit.disabled) return false;
        saving = true;
        return true;
      },
      finishSave(error) {
        saving = false;
        if (error.status === 409 && typeof error.owner === "string") {
          pending = null;
          owner = error.owner;
          schedule();
          render();
          return true;
        }
        render();
        if (error.status === 409) renew();
        return false;
      },
      close() {
        suspend();
        activeEditLocks.delete(pageLock);
        for (const other of activeEditLocks) {
          if (other.target === target) other.renew();
        }
      },
    };
  }

  window.addEventListener("pagehide", () => activeEditLocks.forEach((lock) => lock.suspend()));
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) activeEditLocks.forEach((lock) => lock.resume());
  });

  function showWarnings(ul, warnings) {
    if (!ul) return;
    ul.innerHTML = "";
    for (const w of warnings || []) {
      const li = document.createElement("li");
      li.textContent = (w.line ? "line " + w.line + ": " : "") + w.message;
      ul.appendChild(li);
    }
  }

  const remarkUrl = "/api/edit/remarks";
  const mathSource = 'annotation[encoding="application/x-tex"]';
  const remarkField = (textarea) => ({ statement_tex: "statement", body_tex: "proof", intro_tex: "intro" })[textarea.name];
  const proofId = (textarea) => Number(textarea.closest("fieldset.proof-edit")?.dataset.id) || null;
  const normal = (s) => s.replace(/\s+/g, " ").trim();
  const editableDrafts = new Set();
  let remarkLabels;

  function cloneTemplate(selector) {
    return document.querySelector(selector).content.firstElementChild.cloneNode(true);
  }

  function trackDraft(input, original = input.value) {
    input.addEventListener("input", () => {
      if (input.value === original) editableDrafts.delete(input);
      else editableDrafts.add(input);
    });
  }

  async function saveRemark(path, payload, status, container, onSave) {
    const controls = [...container.querySelectorAll("button, textarea")].filter((control) => !control.disabled);
    controls.forEach((control) => (control.disabled = true));
    status.textContent = "Saving…";
    try {
      const out = await postJSON(remarkUrl + path, payload);
      status.textContent = "Saved.";
      onSave?.(out);
    } catch (e) {
      status.textContent = e.message;
    } finally {
      controls.forEach((control) => (control.disabled = false));
    }
  }

  function remarkComposer({ label, initial = "", anchor, dismiss, save }) {
    const form = cloneTemplate(".remark-form-template");
    const note = form.querySelector(".remark-note-input");
    const status = form.querySelector(".remark-status");
    form.querySelector(".remark-form-label").textContent = label;
    note.value = initial;
    trackDraft(note);
    if (anchor?.quote) {
      const excerpt = document.createElement("pre");
      excerpt.className = "remark-quote";
      excerpt.textContent = anchor.quote;
      form.prepend(excerpt);
      if (anchor.start_off === null) {
        const lost = document.createElement("p");
        lost.className = "remark-lost";
        lost.textContent = "Anchor lost";
        excerpt.after(lost);
      }
    }
    const close = () => {
      editableDrafts.delete(note);
      form.remove();
      dismiss();
    };
    form.querySelector('[data-remark-action="save"]').onclick = () => {
      if (!note.value.trim()) {
        status.textContent = "Enter a message.";
        note.focus();
        return;
      }
      save(note.value, status, form, close);
    };
    form.querySelector('[data-remark-action="cancel"]').onclick = close;
    return form;
  }

  function renderMessage(message) {
    const item = cloneTemplate(".remark-message-template");
    item.dataset.author = message.author;
    item.querySelector(".remark-author").textContent = message.author === "ai" ? "AI"
      : message.created_by && message.created_by !== "admin" ? message.created_by : "Editor";
    const time = item.querySelector("time");
    time.dateTime = message.created_at.replace(" ", "T") + "Z";
    time.textContent = message.created_at + " UTC";
    item.querySelector(".remark-message-body").innerHTML = message.body_html;
    return item;
  }

  function setRemarkStatus(row, { status, parked }) {
    const displayStatus = parked ? "parked" : status;
    const badge = row.querySelector(".remark-badge");
    badge.textContent = remarkLabels[displayStatus];
    badge.dataset.status = displayStatus;
    row.classList.toggle("parked", !!parked);
    const close = row.querySelector('[data-remark-action="close"]');
    const awaiting = !parked && (status === "done" || status === "wontfix");
    close.hidden = !!parked || status === "closed";
    close.textContent = awaiting ? "Satisfied, close" : "Close";
    close.classList.toggle("primary", awaiting);
    row.querySelector('[data-remark-action="continue"]').classList.toggle("primary", awaiting);
    const park = row.querySelector(".remark-park");
    park.dataset.remarkAction = parked ? "unpark" : "park";
    park.textContent = parked ? "Send to AI" : "Park for later";
  }

  function wireRemarkActions(row, id, onSave) {
    const actions = row.querySelector(".remark-actions");
    const status = actions.querySelector(".remark-status");
    const more = actions.querySelector(".remark-more");
    const path = "/" + id;
    const update = (payload) => saveRemark(path, payload, status, actions, (out) => onSave(out.remark));
    actions.addEventListener("click", async (event) => {
      const button = event.target.closest("[data-remark-action]");
      if (!button) return;
      const action = button.dataset.remarkAction;
      if (more.open) {
        more.open = false;
        if (more.contains(button)) more.querySelector("summary").focus();
      }
      if (action === "continue" || action === "correct") {
        const correct = action === "correct";
        let initial = "";
        if (correct) {
          const controls = actions.querySelectorAll("button");
          controls.forEach((control) => (control.disabled = true));
          status.textContent = "Loading original note…";
          try {
            const response = await fetch(remarkUrl + path);
            if (!response.ok) throw new Error("HTTP " + response.status);
            initial = (await response.json()).note;
            status.textContent = "";
          } catch (e) {
            status.textContent = "Could not load original note. " + e.message;
            return;
          } finally {
            controls.forEach((control) => (control.disabled = false));
          }
        }
        const form = remarkComposer({
          label: correct ? "Correct original note" : "Reply",
          initial,
          dismiss: () => { actions.hidden = false; },
          save(value, formStatus, container, done) {
            saveRemark(correct ? path : path + "/messages", correct ? { note: value } : { body: value },
              formStatus, container, (out) => { done(); onSave(correct ? out.remark : out); });
          },
        });
        actions.hidden = true;
        row.append(form);
        form.querySelector("textarea").focus();
      } else if (action === "close") {
        update({ status: "closed" });
      } else if (action === "park" || action === "unpark") {
        update({ parked: action === "park" });
      } else if (action === "delete" && confirm("Delete this remark and all its messages?")) {
        saveRemark(path + "/delete", {}, status, actions, () => onSave(null));
      }
    });
  }

  function wireRemarksOverview(overview) {
    const filter = overview.dataset.status;
    const list = overview.querySelector(".remarks-list");
    const group = (status) => ["open", "closed", "parked"].indexOf(status);
    for (const row of list.children) {
      wireRemarkActions(row, row.dataset.id, (remark) => {
        const status = remark?.parked ? "parked" : remark?.status;
        const keep = filter === "all" || filter === status || (filter === "active" && group(status) <= 0) ||
          (filter === "review" && (status === "done" || status === "wontfix"));
        if (remark && keep) {
          setRemarkStatus(row, remark);
          row.querySelector(".remark-thread").replaceChildren(renderMessage(remark.messages.at(-1)));
          const firstInGroup = [...list.children].find((item) => {
            if (item === row) return false;
            return group(item.querySelector(".remark-badge").dataset.status) >= group(status);
          });
          if (row.nextElementSibling !== (firstInGroup ?? null)) {
            const focused = row.contains(document.activeElement) ? document.activeElement : null;
            list.insertBefore(row, firstInGroup ?? null);
            focused?.focus({ preventScroll: true });
          }
        } else {
          row.remove();
          overview.querySelector(".remark-empty").hidden = list.children.length > 0;
        }
      });
    }
  }

  function highlightRemarks(preview, source, target, remarks) {
    const quotes = remarks.filter((r) => r.target_tag === target.target_tag && r.field === target.field &&
      r.proof_id === target.proof_id && r.quote && source.includes(r.quote));
    // Remove math and commands to approximate the words a reader sees.
    const plain = (s) => normal(s.replace(/\$\$[\s\S]*?\$\$|\$[^$]*\$?|\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)/g, " ")
      .replace(/\\[a-zA-Z]+\*?/g, " ").replace(/[{}~]/g, " "));
    const mathParts = (s) => [...s.matchAll(/\$\$([\s\S]+?)\$\$|\$([^$]+)\$|\\\(([\s\S]+?)\\\)|\\\[([\s\S]+?)\\\]/g)]
      .map((m) => normal(m[1] || m[2] || m[3] || m[4])).filter((t) => t.length >= 2);
    for (const block of preview.querySelectorAll("p, li, .math-display")) {
      const previous = block.matches(".remark-highlight, .remark-highlight-parked");
      if (!quotes.length && !previous) continue;
      const formulas = [...block.querySelectorAll(mathSource)].map((a) => normal(a.textContent));
      const copy = block.cloneNode(true);
      copy.querySelectorAll(".katex, .pin-btn").forEach((node) => {
        if (node.matches(".pin-btn")) node.remove();
        else node.replaceWith(" ");
      });
      const text = normal(copy.textContent);
      const matches = quotes.filter((r) => {
        const quote = normal(r.quote);
        if (!quote) return false;
        if (formulas.some((tex) => tex && (tex.includes(quote) ||
          (/^(\$|\\[[(]|\\begin\{)/.test(quote) && quote.includes(tex))))) return true;
        if (mathParts(quote).some((m) => formulas.some((tex) => tex.includes(m)))) return true;
        const words = plain(quote);
        return !block.matches(".math-display") && words.length >= 3 && text.includes(words);
      });
      block.classList.toggle("remark-highlight", matches.some((r) => !r.parked));
      block.classList.toggle("remark-highlight-parked", matches.some((r) => r.parked));
      if (matches.length) block.title = matches.map((r) => r.messages.findLast((message) => message.author === "editor")?.body ?? r.note).join("\n\n");
      else if (previous) block.removeAttribute("title");
    }
  }

  function wireRemarks(panel) {
    const { tag, section, kind } = panel.dataset;
    const list = panel.querySelector(".remarks-list");
    const loadStatus = panel.querySelector(".remark-status");
    const general = panel.querySelector(".general-remark");
    const highlights = new Map();
    let remarks = [];
    let request = 0;

    // Status filter. "Ready for review" (AI fixed or AI suggests no change) is the default; the choice is remembered.
    const FILTER_KEY = "remarkFilter";
    const filters = [
      ["review", "Ready for review", (r) => !r.parked && (r.status === "done" || r.status === "wontfix")],
      ["open", "Waiting for AI", (r) => !r.parked && r.status === "open"],
      ["closed", "Closed", (r) => !r.parked && r.status === "closed"],
      ["parked", "Parked", (r) => !!r.parked],
      ["all", "All", () => true],
    ];
    let filter = filters.some(([key]) => key === localStorage.getItem(FILTER_KEY)) ? localStorage.getItem(FILTER_KEY) : "review";
    // Remarks the editor just wrote or acted on stay visible until the filter changes.
    const sticky = new Set();
    let knownIds = null;
    const filterBar = document.createElement("div");
    filterBar.className = "part-picker remark-filter";
    filterBar.setAttribute("role", "group");
    filterBar.setAttribute("aria-label", "Show remarks with status");
    const filterButtons = new Map(filters.map(([key, label]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.filter = key;
      button.dataset.label = label;
      button.addEventListener("click", () => {
        filter = key;
        localStorage.setItem(FILTER_KEY, key);
        sticky.clear();
        applyFilter();
      });
      filterBar.append(button);
      return [key, button];
    }));
    loadStatus.before(filterBar);
    const matches = (remark) => filters.find(([key]) => key === filter)[2](remark);
    const visibleRemarks = () => remarks.filter((r) => matches(r) || sticky.has(r.id));

    function applyFilter() {
      const byId = new Map(remarks.map((r) => [r.id, r]));
      for (const [key, button] of filterButtons) {
        const count = remarks.filter(filters.find(([k]) => k === key)[2]).length;
        button.textContent = `${button.dataset.label} (${count})`;
        button.setAttribute("aria-pressed", String(key === filter));
      }
      let shown = 0;
      for (const row of list.children) {
        const remark = byId.get(Number(row.id.replace("remark-", "")));
        const show = !remark || row.querySelector(".remark-form") || matches(remark) || sticky.has(remark.id);
        row.hidden = !show;
        if (show) shown++;
      }
      loadStatus.textContent = !remarks.length ? "No remarks yet."
        : shown ? "" : "No remarks with this status. Choose another status above.";
      filterBar.hidden = !remarks.length;
      for (const [element, refresh] of highlights) {
        if (element.isConnected) refresh();
        else highlights.delete(element);
      }
    }

    function renderRow(remark) {
      const row = panel.querySelector(".remark-row-template").content.firstElementChild.cloneNode(true);
      row.id = "remark-" + remark.id;
      const find = (selector) => row.querySelector(selector);
      const field = remark.field + (remark.proof_id ? " #" + remark.proof_id : "");
      const heading = find(".remark-field");
      if (kind === "result" && remark.field === "general") {
        heading.textContent = field;
      } else {
        const link = document.createElement("a");
        link.textContent = remark.target_label;
        link.href = document.getElementById(remark.target_anchor) ? "#" + remark.target_anchor : remark.target_href;
        heading.append(link, " · " + field);
      }
      setRemarkStatus(row, remark);
      find(".remark-lost").hidden = remark.anchor_ok;
      find(".remark-quote").textContent = remark.quote;
      find(".remark-quote").hidden = !remark.quote;
      find(".remark-thread").append(...remark.messages.map(renderMessage));
      wireRemarkActions(row, remark.id, () => {
        sticky.add(remark.id);
        load();
      });
      return row;
    }

    async function load() {
      const mine = ++request;
      loadStatus.textContent = "Loading remarks…";
      try {
        const params = new URLSearchParams(section ? { section } : { tag });
        const response = await fetch(remarkUrl + "?" + params);
        if (!response.ok) throw new Error("HTTP " + response.status);
        const data = await response.json();
        if (mine !== request) return;
        remarks = data;
        if (knownIds) for (const r of remarks) if (!knownIds.has(r.id)) sticky.add(r.id);
        knownIds = new Set(remarks.map((r) => r.id));
        const linked = /^remark-(\d+)$/.exec(location.hash.slice(1));
        if (mine === 1 && linked) sticky.add(Number(linked[1]));
        const old = new Map([...list.children].map((row) => [row.id, row]));
        const rows = remarks.map((remark) => {
          const row = old.get("remark-" + remark.id);
          return row?.querySelector(".remark-form") ? row : renderRow(remark);
        });
        for (const row of old.values()) if (row.querySelector(".remark-form") && !rows.includes(row)) rows.push(row);
        const focused = document.activeElement;
        list.replaceChildren(...rows);
        if (list.contains(focused)) focused.focus({ preventScroll: true });
        applyFilter();
        const fragment = document.getElementById(location.hash.slice(1));
        if (mine === 1 && fragment?.matches(".remark-row")) fragment.scrollIntoView();
      } catch (e) {
        if (mine === request) loadStatus.textContent = "Could not load remarks. " + e.message;
      }
    }

    const generalNote = general.elements.note;
    trackDraft(generalNote);
    general.addEventListener("submit", (event) => {
      event.preventDefault();
      saveRemark("", { target_tag: tag ?? section, field: "general", note: generalNote.value },
        general.querySelector(".remark-status"), general, () => {
          editableDrafts.delete(generalNote);
          general.reset();
          load();
        });
    });
    load();
    return {
      composer(anchor, dismiss) {
        return remarkComposer({
          label: "Remark for AI",
          anchor,
          dismiss,
          save(note, status, container, done) {
            saveRemark("", { ...anchor, note }, status, container, () => { done(); load(); });
          },
        });
      },
      registerHighlight(preview, getSource, getTarget) {
        const refresh = () => highlightRemarks(preview, getSource(), getTarget(), visibleRemarks());
        highlights.set(preview, refresh);
        refresh();
        return refresh;
      },
    };
  }

  function findRemarkQuote(source, quote) {
    const index = source.indexOf(quote);
    if (index >= 0) return { quote, start: index, end: index + quote.length };
    const normalizedQuote = normal(quote);
    const normalizedStart = source.replace(/\s+/g, " ").indexOf(normalizedQuote);
    if (normalizedStart < 0) return { quote, start: null, end: null };
    const normalizedEnd = normalizedStart + normalizedQuote.length;
    let start = normalizedStart;
    let end = normalizedEnd;
    let removed = 0;
    for (const gap of source.matchAll(/\s+/g)) {
      const position = gap.index - removed;
      if (position >= normalizedEnd) break;
      const extra = gap[0].length - 1;
      if (position < normalizedStart) start += extra;
      end += extra;
      removed += extra;
    }
    return { quote: source.slice(start, end), start, end };
  }

  const previewSelections = new WeakMap();
  let previewSelectionFrame = null;

  function updatePreviewSelection({ preview, clientY, mirror, place = true } = {}) {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || !selection.rangeCount) return;
    const range = selection.getRangeAt(0);
    for (let node = range.commonAncestorContainer; node; node = node.parentElement) {
      const update = previewSelections.get(node);
      if (!update) continue;
      if (!preview || preview === node) update(selection, range, { clientY, mirror, place });
      return true;
    }
    return false;
  }

  // Touch devices (iPad): selection handles fire only selectionchange, and Safari may dispatch it to a focused
  // textarea instead of the document. Accept it from any target; updatePreviewSelection ignores selections that
  // are not inside a registered preview.
  const coarsePointer = matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0;
  // A selection inside a source textarea (e.g. after it was mirrored there and the handles are dragged) updates the
  // offer of that textarea.
  const textareaSelections = new WeakMap();
  document.addEventListener("selectionchange", () => {
    if (previewSelectionFrame !== null) return;
    previewSelectionFrame = requestAnimationFrame(() => {
      previewSelectionFrame = null;
      if (updatePreviewSelection()) return;
      const active = document.activeElement;
      if (active && textareaSelections.has(active) && active.selectionEnd > active.selectionStart) textareaSelections.get(active)();
    });
  }, true);

  function wireRemarkSelection({ preview, controls, getSource, getTarget, textarea }) {
    const button = controls.querySelector(".remark-selection");
    let anchor;
    let form;
    let selectedInPreview = false;
    const offer = (quote, start, end) => {
      anchor = quote ? { ...getTarget(), quote, start_off: start, end_off: end } : null;
      button.hidden = !anchor || !!form;
    };
    function fromTextarea() {
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      offer(textarea.value.slice(start, end), start, end);
    }
    function fromPreview(text, mirror = false) {
      if (!text?.trim()) return;
      const { quote, start, end } = findRemarkQuote(getSource(), text.trim());
      if (mirror && textarea && start !== null) {
        textarea.focus({ preventScroll: true });
        textarea.setSelectionRange(start, end);
      }
      offer(quote, start, end);
    }
    if (textarea) {
      for (const event of ["select", "mouseup", "keyup", "input"]) textarea.addEventListener(event, fromTextarea);
      textareaSelections.set(textarea, () => { if (!form) fromTextarea(); });
    }
    // Mirror a preview selection into the source only for a real mouse; on touch it would move the selection away.
    let mousePointer = !coarsePointer;
    preview.addEventListener("pointerdown", (event) => {
      mousePointer = event.pointerType === "mouse";
    });
    preview.addEventListener("mousedown", (event) => {
      if (event.target.closest(".pin-btn")) return;
      selectedInPreview = false;
      offer("", null, null);
    });
    function placeOffer(clientY, range) {
      if (textarea) return;
      const y = clientY ?? range.getBoundingClientRect().bottom;
      const view = controls.parentElement.getBoundingClientRect();
      button.style.top = Math.max(0, Math.min(y - view.top, view.height - 30)) + "px";
    }
    previewSelections.set(preview, (selection, range, { clientY, mirror, place }) => {
      if (form) return;
      const formulaAt = (node) => (node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement)?.closest(".katex");
      const formula = formulaAt(range.startContainer);
      const annotation = formula && formula === formulaAt(range.endContainer) ? formula.querySelector(mathSource) : null;
      selectedInPreview = true;
      if (place) placeOffer(clientY, range);
      fromPreview(annotation?.textContent || selection.toString(), mirror);
    });
    preview.addEventListener("mouseup", (event) => {
      if (event.target.closest(".pin-btn")) return;
      updatePreviewSelection({ preview, clientY: event.clientY, mirror: mousePointer });
    });
    preview.addEventListener("click", (event) => {
      if (selectedInPreview || event.target.closest(".pin-btn")) return;
      placeOffer(event.clientY);
      fromPreview(event.target.closest(".katex-display, .math-display")?.querySelector(mathSource)?.textContent, mousePointer);
    });
    // Read the current selection when the button is touched, before the tap can collapse it, even if no
    // selectionchange reached us; a collapsed selection keeps the last quote.
    const readNow = () => {
      if (updatePreviewSelection({ preview, place: false })) return;
      if (textarea && document.activeElement === textarea && textarea.selectionEnd > textarea.selectionStart) fromTextarea();
    };
    button.addEventListener("pointerdown", readNow);
    button.addEventListener("touchstart", readNow, { passive: true });
    button.addEventListener("click", () => {
      if (!anchor || form) return;
      if (anchor.field === "proof" && !anchor.proof_id) {
        alert("Save this proof before adding a remark.");
        return;
      }
      button.hidden = true;
      form = remarksPanel.composer(anchor, () => {
        form = null;
        offer("", null, null);
      });
      controls.append(form);
      form.querySelector("textarea").focus();
    });
    return () => offer("", null, null);
  }

  // ---- live preview
  const nativeSourceSizing = CSS.supports("field-sizing", "content");

  function fitSource(input) {
    if (nativeSourceSizing || input.hasAttribute("data-manual-size")) return;
    const scroll = input.scrollTop;
    const border = input.offsetHeight - input.clientHeight;
    input.style.height = "0px";
    input.style.height = (input.scrollHeight + border) + "px";
    input.scrollTop = scroll;
  }

  function wireSourceSize(input) {
    const grip = input.parentElement.querySelector(".tex-resize");
    grip.hidden = false;
    const resize = (height) => {
      input.setAttribute("data-manual-size", "");
      input.style.height = height + "px";
    };
    let startY, startHeight;
    grip.addEventListener("pointerdown", (event) => {
      if (!event.isPrimary || event.button !== 0) return;
      event.preventDefault();
      startY = event.clientY;
      startHeight = input.getBoundingClientRect().height;
      grip.setPointerCapture(event.pointerId);
    });
    grip.addEventListener("pointermove", (event) => {
      if (grip.hasPointerCapture(event.pointerId) && (event.clientY !== startY || input.hasAttribute("data-manual-size"))) {
        resize(Math.max(0, startHeight + event.clientY - startY));
      }
    });
    grip.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
      event.preventDefault();
      resize(input.getBoundingClientRect().height + (event.key === "ArrowUp" ? -16 : 16));
    });
    fitSource(input);
  }

  // `target` is given by the whole-section page, whose blocks know their own tag/field/proof.
  function wirePreview(textarea, trackFormEdits = true, target = null) {
    const pair = textarea.closest(".tex-pair");
    wireSourceSize(textarea);
    const preview = pair.querySelector(".preview");
    const warn = pair.querySelector(".preview-warnings");
    const getSource = () => textarea.value;
    const getTarget = target ? () => target : () => ({
      target_tag: document.getElementById("ai-remarks").dataset.tag,
      field: remarkField(textarea),
      proof_id: proofId(textarea),
    });
    const highlight = (trackFormEdits || target) && remarksPanel?.registerHighlight(preview, getSource, getTarget);
    let timer = null;
    let seq = 0;
    const run = async () => {
      const mine = ++seq;
      try {
        const form = textarea.form;
        const selected = form?.querySelector("select[data-position-container]")?.selectedOptions[0];
        const part = selected?.dataset.partId;
        const out = await postJSON("/api/edit/preview", {
          tex: textarea.value,
          tag: target?.target_tag ?? form?.dataset.previewTag,
          field: target?.field ?? remarkField(textarea),
          proof_id: target?.proof_id ?? proofId(textarea),
          part_id: part === undefined ? undefined : part === "" ? null : Number(part),
        });
        if (mine !== seq) return;
        preview.innerHTML = out.html || '<p class="muted">(empty)</p>';
        if (highlight) highlight();
        showWarnings(warn, out.warnings);
      } catch (e) {
        if (mine === seq) showWarnings(warn, [{ message: "Preview failed: " + e.message }]);
      }
    };
    textarea.addEventListener("input", () => {
      fitSource(textarea);
      if (trackFormEdits) dirty = true;
      clearTimeout(timer);
      timer = setTimeout(run, 350);
    });
    textarea.addEventListener("preview-context-change", () => {
      clearTimeout(timer);
      run();
    });
    if (highlight) {
      wireRemarkSelection({ preview, controls: pair.querySelector(".tex-source"), getSource, getTarget, textarea });
    }
    run();
  }

  function wireReadingBlock(block, revisions) {
    const { tex, revision, target_tag, field, proof_id, label, lockTarget } = JSON.parse(block.querySelector('script[type="application/json"]').textContent);
    const target = { target_tag, field, proof_id };
    let stored = { tex, revision };
    const view = block.querySelector(".reading-view");
    const rendered = view.querySelector(".reading-rendered");
    const controls = view.querySelector(".reading-controls");
    const edit = controls.querySelector(".reading-edit");
    const resultStatus = block.querySelector(".reading-status");
    const warnings = block.querySelector(".reading-warnings");
    const getSource = () => stored.tex;
    const getTarget = () => target;
    const highlight = remarksPanel.registerHighlight(rendered, getSource, getTarget);
    const clearOffer = wireRemarkSelection({ preview: rendered, controls, getSource, getTarget });

    edit.addEventListener("click", () => {
      resultStatus.textContent = "";
      showWarnings(warnings);
      const form = cloneTemplate("#reading-edit-template");
      const input = form.elements.tex;
      const status = form.querySelector(".save-status");
      form.querySelector(".tex-label").textContent = label;
      input.setAttribute("aria-label", label);
      input.value = stored.tex;
      trackDraft(input);
      view.hidden = true;
      view.after(form);
      const lock = wireEditLock(form, {
        target: lockTarget, revision: () => revisions[lockTarget],
        draft: () => input.value === stored.tex ? null : input.value,
      });
      const dismiss = () => {
        lock.close();
        editableDrafts.delete(input);
        form.remove();
        view.hidden = false;
        edit.focus({ preventScroll: true });
      };
      form.querySelector(".reading-cancel").addEventListener("click", dismiss);
      clearOffer();
      wirePreview(input, false, target);
      // On touch devices focusing would raise the keyboard and keep the textarea focused while the editor selects
      // text in the preview; tap the source to type.
      if (!coarsePointer) input.focus();
      form.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (!lock.beginSave()) return;
        const enabled = [...form.querySelectorAll("button, textarea")].filter((control) => !control.disabled);
        enabled.forEach((control) => (control.disabled = true));
        status.classList.remove("error");
        status.textContent = "Saving…";
        try {
          const out = await postJSON("/api/edit/block/" + target_tag + "/" + field, {
            tex: input.value, revision: stored.revision, proof_id,
          });
          // Update only the field this page saved. A concurrent change to another
          // field must still make an older block stale.
          const known = JSON.parse(revisions[lockTarget]);
          if (field === "proof") known[2].find(([id]) => id === proof_id)[1] = out.revision;
          else known[0] = out.revision;
          revisions[lockTarget] = JSON.stringify(known);
          stored = { tex: out.tex, revision: out.revision };
          rendered.innerHTML = out.html || '<p class="muted">(empty)</p>';
          clearOffer();
          highlight();
          dismiss();
          resultStatus.textContent = "Saved.";
          showWarnings(warnings, out.warnings);
        } catch (e) {
          enabled.forEach((control) => (control.disabled = false));
          const lockShown = lock.finishSave(e);
          status.textContent = lockShown ? "" : e.message;
          status.classList.toggle("error", !lockShown);
          input.focus({ preventScroll: true });
        }
      });
      form.addEventListener("keydown", (event) => {
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
          event.preventDefault();
          if (!input.disabled) form.requestSubmit();
        }
      });
    });
  }

  // ---- editor form helpers
  function fillPlaceAfter(form, container, groups) {
    const sel = form.elements.place_after;
    const self = Number(sel.dataset.self);
    const group = groups.find((g) => String(g.id ?? "") === container.value);
    const same = container.value === container.dataset.current;
    sel.innerHTML = "";
    const add = (value, label) => {
      const o = document.createElement("option");
      o.value = value;
      o.textContent = label;
      sel.appendChild(o);
    };
    add("keep", same ? "(keep current position)" : "(at the end of the " + container.dataset.unit + ")");
    add("start", "At the beginning");
    for (const item of group?.entries ?? []) if (item.id !== self) add(String(item.id), "After " + item.label);
  }

  function wireProof(fs) {
    fs.querySelectorAll("textarea[data-preview]").forEach((textarea) => wirePreview(textarea));
    fs.querySelector("[data-remove]").addEventListener("click", () => {
      if (confirm("Remove this proof? (It stays in the history.)")) {
        const form = fs.closest("form");
        fs.remove();
        dirty = true;
        form.dispatchEvent(new Event("edit-structure-change"));
      }
    });
    fs.querySelectorAll("[data-move]").forEach((b) =>
      b.addEventListener("click", () => {
        const dir = Number(b.dataset.move);
        const sib = dir < 0 ? fs.previousElementSibling : fs.nextElementSibling;
        if (!sib) return;
        if (dir < 0) sib.before(fs);
        else sib.after(fs);
        dirty = true;
        fs.closest("form").dispatchEvent(new Event("edit-structure-change"));
      }),
    );
  }

  function collect(form) {
    const val = (name) => {
      const el = form.querySelector('[name="' + name + '"]');
      return el ? el.value : undefined;
    };
    const place = val("place_after");
    const data = { revision: Number(val("revision")), title: val("title") };
    data.place_after = place === "keep" || place === "start" || place === undefined ? place : Number(place);
    if (form.querySelector('[name="intro_tex"]')) {
      data.intro_tex = val("intro_tex");
      if (val("parent_id") !== undefined) data.parent_id = Number(val("parent_id"));
      if (val("part_id") !== undefined) data.part_id = partId(val("part_id"));
      data.short_title = val("short_title");
      data.description = val("description");
      const appendixBox = form.querySelector('[name="appendix"]');
      if (appendixBox) data.appendix = appendixBox.checked;
      return data;
    }
    data.type = val("type");
    data.section_id = Number(val("section_id"));
    const listedBox = form.querySelector('[name="listed"]');
    if (listedBox) data.listed = listedBox.checked;
    const understanding = form.querySelector('[name="understanding"]');
    if (understanding.value !== understanding.dataset.current || understanding.hasAttribute("data-restore")) {
      data.understanding = understanding.value;
    }
    data.statement_tex = val("statement_tex");
    data.aliases = (val("aliases") || "").split(",").map((s) => s.trim()).filter(Boolean);
    data.proofs = [...form.querySelectorAll("#proofs > fieldset.proof-edit")].map((fs) => {
      const f = (n) => fs.querySelector('[name="' + n + '"]').value;
      return {
        id: fs.dataset.id ? Number(fs.dataset.id) : null,
        revision: fs.dataset.revision ? Number(fs.dataset.revision) : null,
        body_tex: f("body_tex"),
        status: f("status"),
        understanding: f("understanding"),
        generated_by: f("generated_by"),
        generator_detail: f("generator_detail"),
        reviewed_by: f("reviewed_by"),
      };
    });
    return data;
  }

  function wireEditForm(form) {
    const status = document.getElementById("save-status");
    const warnUl = document.getElementById("save-warnings");
    const saveBar = form.querySelector(".save-bar");
    if (form.hasAttribute("data-restored")) dirty = true;
    const measureSaveBar = () => document.body.style.setProperty("--save-bar-height", saveBar.offsetHeight + "px");
    measureSaveBar();
    new ResizeObserver(measureSaveBar).observe(saveBar);
    form.querySelectorAll("textarea[data-preview]").forEach((t) => {
      if (!t.closest("fieldset.proof-edit")) wirePreview(t);
    });
    form.querySelectorAll("#proofs > fieldset.proof-edit").forEach(wireProof);
    const container = form.querySelector("select[data-position-container]");
    if (container) {
      const groups = JSON.parse(document.getElementById("position-data").textContent);
      fillPlaceAfter(form, container, groups);
      container.addEventListener("change", () => {
        fillPlaceAfter(form, container, groups);
        form.querySelectorAll("textarea[data-preview]").forEach((textarea) => {
          textarea.dispatchEvent(new Event("preview-context-change"));
        });
      });
    }
    const addBtn = document.getElementById("add-proof");
    if (addBtn) {
      addBtn.addEventListener("click", () => {
        const tpl = document.getElementById("proof-template");
        const fs = tpl.content.firstElementChild.cloneNode(true);
        document.getElementById("proofs").appendChild(fs);
        wireProof(fs);
        fs.querySelector("textarea").focus();
        dirty = true;
        form.dispatchEvent(new Event("edit-structure-change"));
      });
    }
    form.addEventListener("input", (e) => {
      if (!e.target.closest(".remark-form")) dirty = true;
    });

    const lock = wireEditLock(form, {
      target: form.dataset.lockTarget, revision: () => form.dataset.lockRevision,
      draft: () => {
        if (!dirty) return null;
        const { revision, proofs, ...fields } = collect(form);
        const text = (values) => Object.entries(values).filter(([, value]) => value !== undefined)
          .map(([name, value]) => name + "\n" + (value ?? "")).join("\n\n");
        return [text(fields), ...(proofs || []).map(({ id, revision, ...proof }, i) => "Proof " + (i + 1) + "\n" + text(proof))]
          .join("\n\n");
      },
    });
    const save = async () => {
      if (!lock.beginSave()) return;
      status.textContent = "Saving…";
      status.className = "";
      const payload = collect(form);
      if (payload.proofs) payload.lock_revision = form.dataset.lockRevision;
      // While a save is in flight, block edits so a reload cannot discard new text.
      const enabled = [...form.querySelectorAll("input, textarea, select, button")].filter((control) => !control.disabled);
      enabled.forEach((control) => (control.disabled = true));
      try {
        const out = await postJSON(form.dataset.saveUrl, payload);
        dirty = false;
        try {
          sessionStorage.setItem("grh-save-result", JSON.stringify({ warnings: out.warnings || [], publicUrl: form.dataset.publicUrl }));
        } catch {
          /* ignore */
        }
        location.href = location.pathname; // reload with fresh revision numbers (drops ?restore=)
      } catch (e) {
        enabled.forEach((control) => (control.disabled = false));
        const lockShown = lock.finishSave(e);
        status.textContent = lockShown ? "" : "Not saved: " + e.message;
        status.className = lockShown ? "" : "error";
      }
    };
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      save();
    });
    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s" && !e.target.closest?.(".remark-form, .remarks-panel")) {
        e.preventDefault();
        save();
      }
    });

    // Message from the previous save (after reload).
    try {
      const prev = JSON.parse(sessionStorage.getItem("grh-save-result") || "null");
      sessionStorage.removeItem("grh-save-result");
      if (prev) {
        status.innerHTML = 'Saved and published ✓ <a href="' + prev.publicUrl + '" target="_blank" rel="noopener">view public page ↗</a>';
        status.className = "ok";
        showWarnings(warnUl, prev.warnings);
      }
    } catch {
      /* ignore */
    }
  }

  function partId(value) {
    return value === "" ? null : Number(value);
  }

  function wireCreateForms() {
    document.querySelectorAll("form[data-create]").forEach((form) => {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const data = {};
        new FormData(form).forEach((v, k) => {
          data[k] = k === "part_id" ? partId(v) : /_id$/.test(k) ? Number(v) : v;
        });
        try {
          const out = await postJSON(form.dataset.create, data);
          location.href = out.url;
        } catch (err) {
          alert("Could not create: " + err.message);
        }
      });
    });
  }

  function wireUnderstanding(nav) {
    const toggle = document.querySelector(".understanding-toggle");
    toggle?.addEventListener("click", () => {
      const shown = nav.classList.toggle("show-understanding");
      toggle.setAttribute("aria-pressed", String(shown));
      toggle.textContent = shown ? "Done" : "Change understanding";
    });
    // Clicking a dot cycles not yet (grey) -> partly (yellow) -> understood (green) -> not yet,
    // by driving the row's select so the save logic below is shared.
    const nextLevel = { unclear: "partial", partial: "clear", clear: "unclear" };
    nav.addEventListener("click", (event) => {
      const dot = event.target.closest(".u-dot");
      if (!dot || dot.disabled) return;
      const select = dot.closest("li")?.querySelector("select.mark-understanding[data-result]");
      if (!select || select.disabled) return;
      select.value = nextLevel[select.dataset.saved] ?? "partial";
      select.dispatchEvent(new Event("change", { bubbles: true }));
    });
    nav.addEventListener("change", async (event) => {
      const select = event.target;
      if (!select.matches("select.mark-understanding") || !select.value) return;
      const { result, container, kind } = select.dataset;
      const level = select.value;
      const previous = select.dataset.saved ?? "";
      if (container && !confirm("Mark all results in this " + kind + " as “" + select.selectedOptions[0].text + "”?")) {
        select.value = previous;
        return;
      }
      const chapter = select.closest(".toc-chapter");
      const controls = chapter.querySelectorAll(".mark-understanding, .u-dot");
      const status = chapter.querySelector(".understanding-status");
      controls.forEach((control) => (control.disabled = true));
      status.textContent = "Saving…";
      try {
        const payload = container ? { tag: container, level, scope: "container" } : { tag: result, level };
        await postJSON("/api/edit/understanding", payload);
        const group = kind === "section" ? select.closest(".toc-section") : chapter;
        const results = container ? group.querySelectorAll("[data-result]") : [select];
        for (const field of results) {
          field.value = level;
          field.dataset.saved = level;
          const dot = field.closest("li")?.querySelector(".u-dot");
          if (dot) {
            dot.dataset.level = level;
            const label = field.querySelector(`option[value="${level}"]`)?.text ?? "";
            dot.title = label + " (click to change)";
            dot.setAttribute("aria-label", (dot.getAttribute("aria-label") ?? "").replace(/: [^:]*$/, ": " + label));
          }
        }
        if (container) select.value = "";
        const counts = { clear: 0, partial: 0, unclear: 0 };
        chapter.querySelectorAll("[data-result]").forEach((field) => counts[field.dataset.saved]++);
        chapter.querySelectorAll("[data-count]").forEach((field) => (field.textContent = counts[field.dataset.count]));
        status.textContent = "Saved";
      } catch (err) {
        select.value = previous;
        status.textContent = "Could not save understanding. " + err.message;
      } finally {
        controls.forEach((control) => (control.disabled = false));
      }
    });
  }

  function wireSettings() {
    document.querySelectorAll("form.setting-form").forEach((form) => {
      const status = form.querySelector(".save-status");
      const input = form.querySelector('[name="value"]');
      const value = () => input.type === "checkbox" ? (input.checked ? "1" : "0") : input.value;
      const original = value();
      form.addEventListener("input", () => {
        if (value() === original) editableDrafts.delete(input);
        else editableDrafts.add(input);
      });
      const lock = wireEditLock(form, {
        target: form.dataset.lockTarget, revision: () => form.dataset.lockRevision,
        draft: () => value() === original ? null : value(),
      });
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!lock.beginSave()) return;
        const submit = form.querySelector('[type="submit"]');
        submit.disabled = input.disabled = true;
        status.classList.remove("error");
        status.textContent = "Saving…";
        try {
          await postJSON(form.dataset.saveUrl, {
            key: form.dataset.key,
            value: value(),
            revision: Number(form.querySelector('[name="revision"]').value),
          });
          editableDrafts.delete(input);
          location.reload();
        } catch (err) {
          input.disabled = false;
          const lockShown = lock.finishSave(err);
          status.textContent = lockShown ? "" : "Not saved: " + err.message;
          status.classList.toggle("error", !lockShown);
        }
      });
    });
    const rb = document.getElementById("rebuild");
    if (rb) {
      rb.addEventListener("click", async () => {
        const st = document.getElementById("rebuild-status");
        st.textContent = "Working…";
        try {
          const out = await postJSON("/api/edit/rebuild", {});
          st.textContent = "Done: " + out.results + " results, " + out.proofs + " proofs.";
        } catch (err) {
          st.textContent = "Failed: " + err.message;
        }
      });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    const labels = document.getElementById("remark-status-labels");
    if (labels) remarkLabels = JSON.parse(labels.textContent);
    const panel = document.getElementById("ai-remarks");
    if (panel) remarksPanel = wireRemarks(panel);
    const overview = document.getElementById("remarks-overview");
    if (overview) wireRemarksOverview(overview);
    const readingRevisions = document.getElementById("reading-lock-revisions");
    if (readingRevisions) {
      const revisions = JSON.parse(readingRevisions.textContent);
      document.querySelectorAll(".whole-section .reading-block").forEach((block) => wireReadingBlock(block, revisions));
    }
    const form = document.getElementById("edit-form");
    if (form) wireEditForm(form);
    if (!nativeSourceSizing && (form || document.querySelector(".whole-section"))) {
      let width;
      new ResizeObserver(([entry]) => {
        if (width === entry.contentRect.width) return;
        width = entry.contentRect.width;
        document.querySelectorAll(".tex-source > textarea").forEach(fitSource);
      }).observe(document.body);
    }
    const dashboard = document.querySelector(".edit-toc");
    if (dashboard) wireUnderstanding(dashboard);
    wireCreateForms();
    wireSettings();
  });
  document.addEventListener("keydown", (event) => {
    if (!event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.defaultPrevented ||
      !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    const direction = event.key === "ArrowLeft" ? "prev" : "next";
    const link = document.querySelector('[data-edit-direction="' + direction + '"]');
    if (!link) return;
    event.preventDefault();
    if (!event.repeat) link.click();
  });
  window.addEventListener("beforeunload", (e) => {
    if (dirty || [...editableDrafts].some((input) => input.isConnected)) {
      e.preventDefault();
      e.returnValue = "";
    }
  });
})();
