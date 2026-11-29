// Editor page behaviour: live preview, proofs list, saving.
(() => {
  "use strict";
  let dirty = false;
  let remarksPanel;

  async function postJSON(url, data) {
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    let body = {};
    try {
      body = await r.json();
    } catch {
      /* ignore */
    }
    if (!r.ok) throw new Error(body.error || "HTTP " + r.status);
    return body;
  }

  function showWarnings(ul, warnings) {
    if (!ul) return;
    ul.innerHTML = "";
    for (const w of warnings || []) {
      const li = document.createElement("li");
      li.textContent = (w.line ? "line " + w.line + ": " : "") + w.message;
      ul.appendChild(li);
    }
  }

  const mathSource = 'annotation[encoding="application/x-tex"]';
  const remarkField = (textarea) => ({ statement_tex: "statement", body_tex: "proof", intro_tex: "intro" })[textarea.name];
  const proofId = (textarea) => Number(textarea.closest("fieldset.proof-edit")?.dataset.id) || null;

  function wireRemarks(panel) {
    const url = "/api/edit/remarks";
    const target_tag = panel.dataset.tag;
    const list = panel.querySelector(".remarks-list");
    const loadStatus = panel.querySelector(".remark-status");
    const general = panel.querySelector(".general-remark");
    let remarks = [];
    let request = 0;

    function highlight(textarea, preview) {
      const field = remarkField(textarea);
      const proof = proofId(textarea);
      const quotes = remarks.filter((r) => r.field === field && r.proof_id === proof && r.quote &&
        (r.status === "open" || r.status === "done") && textarea.value.includes(r.quote));
      const normal = (s) => s.replace(/\s+/g, " ").trim();
      // TeX source -> roughly the words a reader sees (math and commands dropped).
      const plain = (s) => normal(s.replace(/\$\$[\s\S]*?\$\$|\$[^$]*\$?|\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)/g, " ")
        .replace(/\\[a-zA-Z]+\*?/g, " ").replace(/[{}~]/g, " "));
      // Math pieces of a quote ($...$ or \(...\) contents), to match against KaTeX annotations.
      const mathParts = (s) => [...s.matchAll(/\$\$([\s\S]+?)\$\$|\$([^$]+)\$|\\\(([\s\S]+?)\\\)|\\\[([\s\S]+?)\\\]/g)]
        .map((m) => normal(m[1] || m[2] || m[3] || m[4])).filter((t) => t.length >= 2);
      const visibleText = (block) => {
        const copy = block.cloneNode(true);
        copy.querySelectorAll(".katex").forEach((k) => k.replaceWith(" "));
        return normal(copy.textContent);
      };
      for (const block of preview.querySelectorAll("p, li, .math-display")) {
        const previous = block.classList.contains("remark-highlight");
        if (!quotes.length && !previous) continue;
        const formulas = [...block.querySelectorAll(mathSource)].map((a) => normal(a.textContent));
        const text = visibleText(block);
        const notes = quotes.filter((r) => {
          const quote = normal(r.quote);
          if (!quote) return false;
          if (formulas.some((tex) => tex && (tex.includes(quote) ||
            (/^(\$|\\[[(]|\\begin\{)/.test(quote) && quote.includes(tex))))) return true;
          if (mathParts(quote).some((m) => formulas.some((tex) => tex.includes(m)))) return true;
          const words = plain(quote);
          return !block.matches(".math-display") && words.length >= 3 && text.includes(words);
        }).map((r) => r.note);
        block.classList.toggle("remark-highlight", notes.length > 0);
        if (notes.length) block.title = notes.join("\n\n");
        else if (previous) block.removeAttribute("title");
      }
    }

    async function load() {
      const mine = ++request;
      loadStatus.textContent = "Loading remarks…";
      try {
        const response = await fetch(url + "?tag=" + encodeURIComponent(target_tag));
        if (!response.ok) throw new Error("HTTP " + response.status);
        const data = await response.json();
        if (mine !== request) return;
        remarks = data;
        list.replaceChildren(...remarks.map(renderRow));
        loadStatus.textContent = remarks.length ? "" : "No remarks yet.";
        document.querySelectorAll("textarea[data-preview]").forEach((t) => highlight(t, t.closest(".tex-pair").querySelector(".preview")));
        const fragment = document.getElementById(location.hash.slice(1));
        if (mine === 1 && fragment?.matches(".remark-row")) fragment.scrollIntoView();
      } catch (e) {
        if (mine === request) loadStatus.textContent = "Could not load remarks. " + e.message;
      }
    }

    async function save(path, payload, container, onSave) {
      const status = container.querySelector(".remark-status") || loadStatus;
      const controls = [...container.querySelectorAll("button, textarea")].filter((control) => !control.disabled);
      controls.forEach((control) => (control.disabled = true));
      status.textContent = "Saving…";
      try {
        await postJSON(url + path, payload);
        status.textContent = "Saved.";
        onSave?.();
        await load();
      } catch (e) {
        status.textContent = e.message;
      } finally {
        controls.forEach((control) => (control.disabled = false));
      }
    }

    function composer(anchor, onCancel, remark) {
      const form = panel.querySelector(".remark-form-template").content.firstElementChild.cloneNode(true);
      const note = form.querySelector(".remark-note-input");
      const quoteField = form.querySelector(".remark-quote-field");
      const quote = quoteField.querySelector("textarea");
      const replyField = form.querySelector(".remark-reply-field");
      const reply = replyField.querySelector("textarea");
      note.value = remark?.note ?? "";
      quote.value = remark?.quote ?? "";
      reply.value = remark?.ai_reply ?? "";
      quoteField.hidden = !remark || remark.field === "general";
      replyField.hidden = !remark;
      if (anchor?.quote) {
        const excerpt = document.createElement("pre");
        excerpt.className = "remark-quote";
        excerpt.textContent = anchor.quote;
        form.prepend(excerpt);
        if (anchor.start_off === null) {
          const lost = document.createElement("p");
          lost.className = "remark-lost";
          lost.textContent = "位置已失效 / anchor lost";
          excerpt.after(lost);
        }
      }
      form.querySelector('[data-remark-action="wontfix"]').hidden = !remark || remark.status === "closed";
      async function submit(action) {
        if (!note.value.trim()) {
          form.querySelector(".remark-status").textContent = "Enter a remark.";
          note.focus();
          return;
        }
        const payload = { note: note.value };
        if (!remark) {
          await save("", { target_tag, ...anchor, ...payload }, form, onCancel);
          return;
        }
        if (quote.value !== remark.quote) payload.quote = quote.value;
        if (reply.value !== (remark.ai_reply ?? "")) payload.ai_reply = reply.value;
        if (action === "wontfix") {
          if (!reply.value.trim()) {
            form.querySelector(".remark-status").textContent = "Enter a reason in Reply / reason.";
            reply.focus();
            return;
          }
          payload.status = "wontfix";
        }
        await save("/" + remark.id, payload, form, onCancel);
      }
      form.querySelector('[data-remark-action="save"]').onclick = () => submit("save");
      form.querySelector('[data-remark-action="wontfix"]').onclick = () => submit("wontfix");
      form.querySelector('[data-remark-action="cancel"]').onclick = onCancel;
      return form;
    }

    function renderRow(remark) {
      const row = panel.querySelector(".remark-row-template").content.firstElementChild.cloneNode(true);
      row.id = "remark-" + remark.id;
      const find = (selector) => row.querySelector(selector);
      const badge = find(".remark-badge");
      find(".remark-field").textContent = remark.field + (remark.proof_id ? " #" + remark.proof_id : "");
      badge.textContent = remark.status;
      badge.dataset.status = remark.status;
      find(".remark-lost").hidden = remark.anchor_ok;
      find(".remark-quote").textContent = remark.quote;
      find(".remark-quote").hidden = !remark.quote;
      find(".remark-note").textContent = remark.note;
      find(".remark-reply").textContent = "Reply — " + (remark.ai_reply ?? "");
      find(".remark-reply").hidden = !remark.ai_reply;
      const actions = find(".remark-actions");
      find('[data-remark-action="closed"]').hidden = !["done", "wontfix"].includes(remark.status);
      find('[data-remark-action="open"]').hidden = remark.status === "open";
      actions.addEventListener("click", (event) => {
        const action = event.target.dataset.remarkAction;
        const path = "/" + remark.id;
        if (action === "edit") {
          const form = composer(null, () => { form.remove(); actions.hidden = false; }, remark);
          actions.hidden = true;
          row.append(form);
          form.querySelector(".remark-note-input").focus();
        } else if (action === "delete") {
          if (confirm("Delete this remark?")) save(path + "/delete", {}, row);
        } else if (action) {
          save(path, { status: action }, row);
        }
      });
      return row;
    }

    general.addEventListener("submit", (event) => {
      event.preventDefault();
      save("", { target_tag, field: "general", note: general.elements.note.value }, general, () => general.reset());
    });
    load();
    return { composer, highlight };
  }

  function wireRemarkSelection(textarea, preview) {
    const source = textarea.closest(".tex-source");
    const button = source.querySelector(".remark-selection");
    const field = remarkField(textarea);
    let anchor;
    let form;
    let selectedInPreview = false;
    const offer = (quote, start, end) => {
      anchor = quote ? { field, proof_id: proofId(textarea), quote, start_off: start, end_off: end } : null;
      button.hidden = !anchor || !!form;
    };
    function fromTextarea() {
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      offer(textarea.value.slice(start, end), start, end);
    }
    function fromPreview(quote) {
      if (!quote) return;
      const start = textarea.value.indexOf(quote);
      const end = start + quote.length;
      if (start >= 0) {
        textarea.focus({ preventScroll: true });
        textarea.setSelectionRange(start, end);
      }
      offer(quote, start < 0 ? null : start, start < 0 ? null : end);
    }
    textarea.addEventListener("select", fromTextarea);
    textarea.addEventListener("mouseup", fromTextarea);
    textarea.addEventListener("keyup", fromTextarea);
    textarea.addEventListener("input", fromTextarea);
    preview.addEventListener("mousedown", () => { selectedInPreview = false; });
    preview.addEventListener("mouseup", () => {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed || !selection.rangeCount) return;
      const range = selection.getRangeAt(0);
      if (!preview.contains(range.commonAncestorContainer)) return;
      const formulaAt = (node) => (node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement)?.closest(".katex");
      const formula = formulaAt(range.startContainer);
      const annotation = formula && formula === formulaAt(range.endContainer) ? formula.querySelector(mathSource) : null;
      selectedInPreview = true;
      fromPreview(annotation?.textContent || selection.toString().trim());
    });
    preview.addEventListener("click", (event) => {
      if (selectedInPreview) return;
      fromPreview(event.target.closest(".katex-display")?.querySelector(mathSource)?.textContent);
    });
    button.addEventListener("click", () => {
      if (!anchor || form) return;
      button.hidden = true;
      const dismiss = () => {
        form.remove();
        form = null;
        offer("", null, null);
      };
      if (field === "proof" && !anchor.proof_id) {
        form = document.createElement("p");
        form.className = "remark-form muted";
        form.textContent = "Save this proof before adding a remark.";
      } else {
        form = remarksPanel.composer(anchor, dismiss);
      }
      source.append(form);
      form.querySelector("textarea")?.focus();
    });
  }

  // ---- live preview
  function wirePreview(textarea) {
    const pair = textarea.closest(".tex-pair");
    const preview = pair.querySelector(".preview");
    const warn = pair.querySelector(".preview-warnings");
    let timer = null;
    let seq = 0;
    const run = async () => {
      const mine = ++seq;
      try {
        const out = await postJSON("/api/edit/preview", { tex: textarea.value });
        if (mine !== seq) return;
        preview.innerHTML = out.html || '<p class="muted">(empty)</p>';
        remarksPanel?.highlight(textarea, preview);
        showWarnings(warn, out.warnings);
      } catch (e) {
        if (mine === seq) showWarnings(warn, [{ message: "Preview failed: " + e.message }]);
      }
    };
    textarea.addEventListener("input", () => {
      dirty = true;
      clearTimeout(timer);
      timer = setTimeout(run, 350);
    });
    if (remarksPanel) wireRemarkSelection(textarea, preview);
    run();
  }

  // ---- result form helpers
  function sectionsData() {
    const el = document.getElementById("sections-data");
    return el ? JSON.parse(el.textContent) : [];
  }

  function fillPlaceAfter(form) {
    const sel = form.querySelector('select[name="place_after"]');
    const secSel = form.querySelector('select[name="section_id"]');
    if (!sel || !secSel) return;
    const self = Number(sel.dataset.self);
    const sec = sectionsData().find((s) => String(s.id) === secSel.value);
    const same = secSel.value === secSel.dataset.current;
    sel.innerHTML = "";
    const add = (value, label) => {
      const o = document.createElement("option");
      o.value = value;
      o.textContent = label;
      sel.appendChild(o);
    };
    add("keep", same ? "(keep current position)" : "(at the end of the section)");
    add("start", "At the beginning");
    for (const r of sec ? sec.results : []) if (r.id !== self) add(String(r.id), "After " + r.label);
  }

  function wireProof(fs) {
    fs.querySelectorAll("textarea[data-preview]").forEach(wirePreview);
    fs.querySelector("[data-remove]").addEventListener("click", () => {
      if (confirm("Remove this proof? (It stays in the history.)")) {
        fs.remove();
        dirty = true;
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
      }),
    );
  }

  function collect(form) {
    const val = (name) => {
      const el = form.querySelector('[name="' + name + '"]');
      return el ? el.value : undefined;
    };
    const place = val("place_after") ?? val("place_after_static");
    const data = { revision: Number(val("revision")), title: val("title") };
    data.place_after = place === "keep" || place === "start" || place === undefined ? place : Number(place);
    if (form.querySelector('[name="intro_tex"]')) {
      data.intro_tex = val("intro_tex");
      if (val("parent_id") !== undefined) data.parent_id = Number(val("parent_id"));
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
    form.querySelectorAll("textarea[data-preview]").forEach((t) => {
      if (!t.closest("fieldset.proof-edit")) wirePreview(t);
    });
    form.querySelectorAll("#proofs > fieldset.proof-edit").forEach(wireProof);
    const secSel = form.querySelector('select[name="section_id"]');
    if (secSel) {
      fillPlaceAfter(form);
      secSel.addEventListener("change", () => fillPlaceAfter(form));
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
      });
    }
    form.addEventListener("input", (e) => {
      if (!e.target.closest(".remark-form")) dirty = true;
    });

    let saving = false;
    const lock = (on) => {
      // While a save is in flight, block edits so nothing typed meanwhile is lost by the reload.
      form.querySelectorAll("input, textarea, select, button").forEach((el) => {
        if (on) {
          el.dataset.wasDisabled = el.disabled ? "1" : "";
          el.disabled = true;
        } else if (!el.dataset.wasDisabled) el.disabled = false;
      });
    };
    const save = async () => {
      if (saving) return;
      saving = true;
      status.textContent = "Saving…";
      status.className = "";
      const payload = collect(form);
      lock(true);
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
        status.textContent = "Not saved: " + e.message;
        status.className = "error";
        lock(false);
        saving = false;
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

  function wireCreateForms() {
    document.querySelectorAll("form[data-create]").forEach((form) => {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const data = {};
        new FormData(form).forEach((v, k) => (data[k] = /_id$/.test(k) ? Number(v) : v));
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
      const controls = chapter.querySelectorAll(".mark-understanding");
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
      form.addEventListener("input", () => (dirty = true));
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        status.textContent = "Saving…";
        try {
          const input = form.querySelector('[name="value"]');
          await postJSON(form.dataset.saveUrl, {
            key: form.dataset.key,
            value: input.type === "checkbox" ? (input.checked ? "1" : "0") : input.value,
            revision: Number(form.querySelector('[name="revision"]').value),
          });
          dirty = false;
          location.reload();
        } catch (err) {
          status.textContent = "Not saved: " + err.message;
          status.className = "save-status error";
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
    const panel = document.getElementById("ai-remarks");
    if (panel) remarksPanel = wireRemarks(panel);
    const form = document.getElementById("edit-form");
    if (form) wireEditForm(form);
    const dashboard = document.querySelector(".edit-toc");
    if (dashboard) wireUnderstanding(dashboard);
    wireCreateForms();
    wireSettings();
  });
  window.addEventListener("beforeunload", (e) => {
    if (dirty) {
      e.preventDefault();
      e.returnValue = "";
    }
  });
})();
