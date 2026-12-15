// Statements with bold headings on labeled list items get an Overview, All, and a picker for individual parts.
// Proof parts start with \emph{(i)}, \emph{(ii)}, etc. in separate paragraphs. The pickers stay in sync within
// each result, and clicking a statement label jumps to its matching proof part. This also works inside knowls.
(() => {
  "use strict";
  const LABEL_RE = /^\((?:[ivxlc]+|[a-z]|\d+)\)$/;
  const RESULT = "article.result, .draft-result";
  const OVERVIEW = Symbol("overview");
  const statementPickers = new WeakMap();
  const proofPickers = new WeakMap();

  function content(container) {
    return container?.querySelector(":scope > .reading-block > .reading-view > .reading-rendered") ?? container;
  }

  function pickerFor(pickers, container) {
    const root = content(container);
    const picker = pickers.get(root);
    return picker && root.contains(picker.element) ? picker : null;
  }

  function statementOf(result) {
    return result?.querySelector(":scope > .statement");
  }

  function proofsOf(result) {
    return result?.querySelectorAll(":scope > * > .proof-body") ?? [];
  }

  function select(statement, proofs, part) {
    const statementPicker = pickerFor(statementPickers, statement);
    if (statementPicker?.buttons.has(part)) statementPicker.show(part);
    for (const body of proofs) {
      const proofPicker = pickerFor(proofPickers, body);
      if (proofPicker?.buttons.has(part)) proofPicker.show(part);
    }
  }

  function makePicker(kind, labels, onSelect, updateParts) {
    const element = document.createElement("div");
    element.className = "part-picker";
    if (kind === "statement") element.classList.add("statement-part-picker");
    element.setAttribute("role", "group");
    element.setAttribute("aria-label", "Show part of the " + kind);
    const buttons = new Map();
    for (const part of labels) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = part === OVERVIEW ? "Overview" : part ?? "All";
      if (typeof part === "string") button.dataset.part = part;
      button.addEventListener("click", () => onSelect(part));
      element.append(button);
      buttons.set(part, button);
    }
    return {
      element,
      buttons,
      show(part) {
        updateParts(part);
        for (const [label, button] of buttons) button.setAttribute("aria-pressed", String(label === part));
      },
    };
  }

  function nextContent(node) {
    while (node?.nodeType === Node.TEXT_NODE && !node.textContent.trim()) node = node.nextSibling;
    return node;
  }

  function bindControl(element, activate) {
    element.addEventListener("click", activate);
    element.addEventListener("keydown", (event) => {
      if (event.target !== element || (event.key !== "Enter" && event.key !== " ")) return;
      event.preventDefault();
      activate(event);
    });
  }

  function statementItems(list) {
    const items = [];
    for (const item of list.querySelectorAll(":scope > li.labeled")) {
      const link = item.querySelector(":scope > span.item-label");
      const start = nextContent(link?.nextSibling);
      const paragraph = start?.nodeName === "P" ? start : null;
      const heading = paragraph ? nextContent(paragraph.firstChild) : start;
      const label = link?.textContent.trim();
      if (!label || heading?.nodeName !== "STRONG") return [];
      items.push({ link, label, heading, paragraph });
    }
    return items;
  }

  function wrapFollowing(node, wrapper) {
    while (node.nextSibling) wrapper.append(node.nextSibling);
    node.after(wrapper);
    return wrapper;
  }

  function enhanceStatement(statement) {
    if (statement.dataset.statementParts && pickerFor(statementPickers, statement)) return;
    const root = content(statement);
    const parent = statement.parentElement;
    const result = parent?.matches(RESULT) ? parent : null;
    const knowl = statement.closest(".knowl-box");
    for (const list of root.querySelectorAll("ul, ol")) {
      if (root.contains(list.closest("li")) || list.closest(".statement") !== statement ||
          list.closest(".knowl-box") !== knowl) continue;
      const items = statementItems(list);
      const labels = items.map(({ label }) => label);
      if (labels.length < 2 || new Set(labels).size !== labels.length) continue;

      let selected;
      const choose = (part) => select(statement, proofsOf(result), part);
      for (const item of items) {
        const { heading, label, paragraph } = item;
        const body = document.createElement("span");
        body.className = "item-body";
        item.bodies = [wrapFollowing(heading, body)];
        if (paragraph) {
          paragraph.classList.add("item-heading-paragraph");
          if (nextContent(paragraph.nextSibling)) {
            const blocks = document.createElement("div");
            blocks.className = "item-body item-body-block";
            item.bodies.push(wrapFollowing(paragraph, blocks));
          }
        }
        const more = document.createElement("span");
        more.className = "item-more";
        more.setAttribute("aria-hidden", "true");
        more.textContent = "…";
        heading.after(more);
        heading.classList.add("part-link");
        heading.setAttribute("role", "button");
        heading.tabIndex = 0;
        bindControl(heading, (event) => {
          if (event.repeat) return;
          const interactive = event.target.closest("a, button, .knowl-box");
          if (interactive && heading.contains(interactive)) return;
          choose(selected === label ? OVERVIEW : label);
        });
        item.more = more;
      }

      const picker = makePicker("statement", [OVERVIEW, null, ...labels], choose, (part) => {
        selected = part;
        for (const { label, heading, bodies, more } of items) {
          const expanded = part === null || part === label;
          for (const body of bodies) body.hidden = !expanded;
          more.hidden = expanded;
          heading.setAttribute("aria-expanded", String(expanded));
        }
      });
      picker.links = new Set(items.map(({ link }) => link));
      statement.dataset.statementParts = "1";
      statementPickers.set(root, picker);
      list.before(picker.element);
      picker.show(statement.closest(".whole-section") && !knowl ? null : OVERVIEW);
      return;
    }
    delete statement.dataset.statementParts;
  }

  function partLabel(el) {
    if (el.tagName !== "P") return null;
    const first = nextContent(el.firstChild);
    if (first?.nodeName !== "EM") return null;
    const label = first.textContent.trim();
    return LABEL_RE.test(label) ? label : null;
  }

  function enhanceProof(body) {
    const root = content(body);
    const parent = body.parentElement?.parentElement;
    const result = parent?.matches(RESULT) ? parent : null;
    const existing = pickerFor(proofPickers, body);
    // The editor wraps editable proofs. Keep their existing layout unless the statement has a picker.
    if (root !== body && !pickerFor(statementPickers, statementOf(result))) {
      if (existing) {
        existing.element.remove();
        root.querySelectorAll(":scope > .proof-part").forEach((group) => group.replaceWith(...group.childNodes));
        proofPickers.delete(root);
      }
      return;
    }
    if (existing) return;
    const kids = [...root.children];
    const marks = kids.map(partLabel);
    const labels = marks.filter(Boolean);
    if (labels.length < 2 || new Set(labels).size !== labels.length) return;

    const groups = new Map();
    let group;
    for (const [index, el] of kids.entries()) {
      if (el.classList.contains("qed")) continue;
      const label = marks[index];
      if (label) {
        group = document.createElement("div");
        group.className = "proof-part";
        group.dataset.part = label;
        groups.set(label, group);
        el.before(group);
      }
      if (group) group.append(el);
    }

    const picker = makePicker("proof", [null, ...labels], (part) => select(statementOf(result), [body], part), (part) => {
      for (const [label, group] of groups) group.hidden = part !== null && label !== part;
    });
    root.prepend(picker.element);
    proofPickers.set(root, picker);
    picker.show(null);
  }

  function wireLabels(statement) {
    const parent = statement.parentElement;
    const result = parent?.matches(RESULT) ? parent : null;
    const findProof = (label) => [...proofsOf(result)].find((body) => pickerFor(proofPickers, body)?.buttons.has(label));
    const statementPicker = pickerFor(statementPickers, statement);
    const knowl = statement.closest(".knowl-box");
    for (const link of statement.querySelectorAll("li.labeled > .item-label")) {
      if (link.closest(".statement") !== statement || link.closest(".knowl-box") !== knowl) continue;
      const label = link.textContent.trim();
      const proof = findProof(label);
      const selectable = statementPicker?.links.has(link);
      if (!proof && !selectable) {
        if (link.dataset.partLink) {
          link.classList.remove("part-link");
          for (const attr of ["role", "tabindex", "title"]) link.removeAttribute(attr);
        }
        continue;
      }
      link.classList.add("part-link");
      link.setAttribute("role", "button");
      link.tabIndex = 0;
      link.title = proof ? "Show the proof of " + label : "Show statement part " + label;
      if (link.dataset.partLink) continue;
      link.dataset.partLink = "1";
      bindControl(link, () => {
        if (!link.classList.contains("part-link")) return;
        const part = link.textContent.trim();
        const proof = findProof(part);
        const selectable = pickerFor(statementPickers, statement)?.links.has(link);
        select(selectable ? statement : null, selectable ? proofsOf(result) : proof ? [proof] : [], part);
        if (proof) {
          const details = proof.closest("details");
          if (details) details.open = true;
          proof.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      });
    }
  }

  const scan = () => {
    const statements = document.querySelectorAll(".statement");
    statements.forEach(enhanceStatement);
    document.querySelectorAll(".proof-body").forEach(enhanceProof);
    statements.forEach(wireLabels);
  };

  function openEquationHash() {
    const hash = location.hash;
    if (!/^#eq-[A-Za-z0-9][A-Za-z0-9:._-]{0,63}$/.test(hash)) return;
    // Redirects to the private login page inherit the fragment, but the form submission needs it in next.
    const next = document.querySelector('.login-form input[name="next"]');
    if (next && !next.value.includes("#")) next.value += hash;
    const id = hash.slice(1);
    const target = document.querySelector('[id="' + id + '"]:not(.knowl-box *)');
    if (!target) return;
    for (let parent = target.parentElement; parent; parent = parent.parentElement) {
      if (parent.matches("details")) parent.open = true;
      if (parent.hidden && parent.matches(".item-body")) {
        pickerFor(statementPickers, parent.closest(".statement"))?.show(null);
      }
      if (parent.hidden && parent.matches(".proof-part")) {
        pickerFor(proofPickers, parent.closest(".proof-body"))?.show(null);
      }
    }
    requestAnimationFrame(() => target.scrollIntoView({ block: "nearest", inline: "nearest" }));
  }

  document.addEventListener("DOMContentLoaded", () => {
    scan();
    openEquationHash();
  });
  window.addEventListener("hashchange", openEquationHash);
  let queued = false;
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      scan();
    });
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
