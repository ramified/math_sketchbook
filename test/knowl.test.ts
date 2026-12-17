import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";

// Model the ancestor and sibling relationships used by the click handler.
class TestElement {
  parentElement: TestElement | null = null;
  children: TestElement[] = [];
  dataset: { tag?: string } = {};
  className = "";
  classList = { add() {} };
  textContent = "Reference";
  readonly selector: string;
  readonly display: string;

  constructor(selector: string, display = "inline") {
    this.selector = selector;
    this.display = display;
  }

  matches(selectors: string) {
    return selectors.split(", ").some(selector => selector === this.selector || selector === `.${this.className}`);
  }

  closest(selectors: string): TestElement | null {
    return this.matches(selectors) ? this : this.parentElement?.closest(selectors) ?? null;
  }

  appendChild(child: TestElement) {
    child.parentElement = this;
    this.children.push(child);
    return child;
  }

  after(sibling: TestElement) {
    const parent = this.parentElement;
    assert.ok(parent);
    sibling.parentElement = parent;
    parent.children.splice(parent.children.indexOf(this) + 1, 0, sibling);
  }

  querySelector() { return { addEventListener() {}, innerHTML: "" }; }
  setAttribute() {}
}

test("knowls open after a whole display and use the surrounding text block for inline math", () => {
  const body = new TestElement("body", "block");
  type Click = { target: TestElement; button: number; preventDefault(): void };
  let onClick: ((event: Click) => void) | undefined;
  runInNewContext(readFileSync(new URL("../public/static/knowl.js", import.meta.url), "utf8"), {
    Element: TestElement,
    document: {
      body,
      addEventListener(type: string, callback: (event: Click) => void) {
        if (type === "click") onClick = callback;
      },
      createElement: (tag: string) => new TestElement(tag),
    },
    MutationObserver: class { observe() {} },
    getComputedStyle: (element: TestElement) => ({ display: element.display }),
    fetch: async () => ({ ok: true, text: async () => "<p>Statement</p>" }),
  });

  const add = (parent: TestElement, selector: string, display?: string) =>
    parent.appendChild(new TestElement(selector, display));
  const mathBox = (parent: TestElement) => add(add(parent, ".katex"), ".vlist-t", "inline-table");
  const clickReference = (parent: TestElement, tag: string) => {
    const link = add(parent, "a.ref[data-tag]");
    link.dataset.tag = tag;
    assert.ok(onClick);
    onClick({ target: link, button: 0, preventDefault() {} });
  };

  const item = add(body, "li", "list-item");
  const display = add(item, ".math-display", "block");
  const aligned = mathBox(add(display, ".katex-display", "block"));
  const following = add(item, "p", "block");
  clickReference(aligned, "ABCD");
  clickReference(aligned, "EFGH");
  assert.equal(item.children.length, 4);
  assert.equal(item.children[0], display);
  assert.deepEqual(item.children.slice(1, 3).map(box => box.dataset.tag).sort(), ["ABCD", "EFGH"]);
  assert.equal(item.children[3], following);

  const outerBox = add(body, ".knowl-box", "block");
  const katexDisplay = add(outerBox, ".katex-display", "block");
  clickReference(mathBox(katexDisplay), "HJKM");
  assert.equal(outerBox.children[1]?.dataset.tag, "HJKM");

  const diagramDisplay = add(body, ".math-display", "block");
  const line = add(diagramDisplay, ".tikzcd-line", "flex");
  const canvas = add(add(line, ".tikzcd", "inline-block"), ".tikzcd-canvas", "block");
  const label = add(canvas, ".tikzcd-label", "block");
  clickReference(mathBox(label), "IJKL");
  assert.equal(body.children.at(-2), diagramDisplay);
  assert.equal(body.children.at(-1)?.dataset.tag, "IJKL");

  const paragraph = add(body, "p", "block");
  clickReference(mathBox(paragraph), "MNOP");
  clickReference(add(paragraph, "em"), "QRST");
  assert.equal(body.children.at(-3), paragraph);
  assert.deepEqual(body.children.slice(-2).map(box => box.dataset.tag).sort(), ["MNOP", "QRST"]);

  for (const [selector, display] of [["li", "list-item"], ["td", "table-cell"], ["th", "table-cell"]]) {
    const container = add(body, selector, display);
    const inline = mathBox(container);
    clickReference(inline, "UVWX");
    assert.equal(container.children.length, 2);
    assert.equal(container.children[1].dataset.tag, "UVWX");
  }
});
