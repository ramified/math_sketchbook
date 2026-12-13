import assert from "node:assert/strict";
import { test } from "node:test";
import { bookSections, fillRefs, labelRefs, loadBook, typeName } from "../src/book.ts";
import { renderTex } from "../src/latex.ts";
import { RESULT_TYPES } from "../src/types.ts";

test("Motivation is a result type with a display name", () => {
  assert.ok(RESULT_TYPES.includes("motivation"));
  assert.equal(typeName("motivation"), "Motivation");
});

test("appendices are numbered independently and follow ordinary chapters", async () => {
  const sections = [
    { id: 1, tag: "CH01", kind: "chapter", parent_id: null, position: 1, appendix: 0 },
    { id: 2, tag: "APXA", kind: "chapter", parent_id: null, position: 2, appendix: 1 },
    { id: 3, tag: "CH02", kind: "chapter", parent_id: null, position: 3, appendix: 0 },
    { id: 4, tag: "SEC1", kind: "section", parent_id: 1, position: 1, appendix: 0 },
    { id: 5, tag: "APXS", kind: "section", parent_id: 2, position: 1, appendix: 0 },
    { id: 6, tag: "SEC2", kind: "section", parent_id: 3, position: 1, appendix: 0 },
  ].map((row) => ({ ...row, title: "" }));
  const results = [
    { id: 1, tag: "DRFT", position: 1, visibility: "draft" },
    { id: 2, tag: "LEM1", position: 2, visibility: "published" },
  ].map((row) => ({ ...row, section_id: 5, type: "lemma", title: "", state: "active", listed: 1, understanding: "partial" }));
  const db = {
    prepare(sql: string) {
      const resultsForQuery = sql.includes("FROM sections") ? sections : sql.includes("FROM results") ? results : [];
      return { results: [...resultsForQuery].sort((a, b) => a.position - b.position || a.id - b.id) };
    },
    async batch(statements: unknown[]) {
      return statements;
    },
  } as unknown as D1Database;

  const book = await loadBook(db, true);
  assert.deepEqual(book.chapters.map(({ number }) => number), ["1", "2", "A"]);
  assert.equal(book.byTag.get("APXA")?.label, "Appendix A");
  assert.deepEqual(book.chapters.flatMap(({ id }) => book.sectionsOf.get(id)!.map(({ number }) => number)), ["1.1", "2.1", "A.1"]);
  assert.equal(book.byTag.get("LEM1")?.number, "A.1.1");
  assert.equal(book.byTag.get("LEM1")?.understanding, "partial");
  assert.equal(book.byTag.get("APXS")?.understanding, undefined);
  assert.equal(book.byTag.get("DRFT")?.number, "A.1.?");
});

async function twoBooks() {
  const parts = [
    { id: 1, tag: "BK22", title: "First book", short_title: "First & Co", description: "", position: 2 },
    { id: 2, tag: "BK33", title: "Second book", short_title: "", description: "", position: 1 },
  ];
  const groups = [
    { partId: 1, tags: ["CH22", "CH23", "AP22"], section: "SE22", result: "LE22" },
    { partId: 2, tags: ["CH33", "CH34", "AP33"], section: "SE33", result: "LE33" },
    { partId: null, tags: ["CH44", "CH45", "AP44"], section: "SE44", result: "LE44" },
  ];
  const sections = groups.flatMap((group, i) => [
    ...group.tags.map((tag, j) => ({
      id: 10 * i + j + 1, tag, title: tag, kind: "chapter", position: 3 - j,
      part_id: group.partId, parent_id: null, appendix: j === 2 ? 1 : 0,
    })),
    {
      id: 10 * i + 4, tag: group.section, title: "", kind: "section", position: 1,
      part_id: null, parent_id: 10 * i + 2, appendix: 0,
    },
  ]);
  const results = groups.map((group, i) => ({
    id: i + 1, tag: group.result, title: "", type: "lemma", section_id: 10 * i + 4,
    position: 1, visibility: "published", state: "active", listed: 1, understanding: "clear",
  }));
  const db = {
    prepare(sql: string) {
      const rows = sql.includes("FROM parts") ? parts : sql.includes("FROM sections") ? sections : results;
      return { results: [...rows].sort((a, b) => a.position - b.position || a.id - b.id) };
    },
    batch: async (statements: unknown[]) => statements,
  } as unknown as D1Database;
  return loadBook(db, false);
}

test("chapter and appendix numbering restart for each book and the unassigned group", async () => {
  const book = await twoBooks();
  assert.deepEqual(book.parts.map((p) => p.tag), ["BK33", "BK22"]);
  const part = book.byTag.get("BK22");
  assert.deepEqual([part?.kind, part?.label, part?.number], ["part", "First book", ""]);
  assert.deepEqual(book.chapters.map(({ tag, number }) => [tag, number]), [
    ["CH34", "1"], ["CH33", "2"], ["AP33", "A"],
    ["CH23", "1"], ["CH22", "2"], ["AP22", "A"],
    ["CH45", "1"], ["CH44", "2"], ["AP44", "A"],
  ]);
  assert.deepEqual(book.chaptersOf.get(null)?.map((ch) => ch.tag), ["CH45", "CH44", "AP44"]);
  assert.deepEqual(["LE22", "LE33", "LE44"].map((tag) => book.byTag.get(tag)?.number), ["1.1.1", "1.1.1", "1.1.1"]);
  assert.equal(book.byTag.get("LE22")?.partId, 1);
  assert.equal(book.byTag.get("SE33")?.partId, 2);
  assert.equal(book.byTag.get("LE44")?.partId, null);
});

test("reference labels add the destination book for plain cross-book references", async () => {
  const book = await twoBooks();
  const cached = renderTex(String.raw`\ref{LE22}; \ref{LE33}; \ref{LE44}; \hyperref[LE33]{its custom name}`, {}).html;
  const ref = (tag: string, label: string) => `<a class="ref" href="/tag/${tag}" data-tag="${tag}">${label}</a>`;
  const lemma = "Lemma 1.1.1";
  assert.equal(fillRefs(cached, book, 1), `<p>${ref("LE22", lemma)}; ${ref("LE33", lemma + " [Second book]")}; ${ref("LE44", lemma)}; ${ref("LE33", "its custom name")}</p>`);
  assert.ok(fillRefs(cached, book, 2).includes(ref("LE22", lemma + " [First &amp; Co]")));
  for (const source of [undefined, null]) {
    const labels = `${lemma} [First &amp; Co]; ${lemma} [Second book]; ${lemma}; its custom name`;
    assert.equal(labelRefs(cached, book, source), `<p>${labels}</p>`);
    assert.ok(fillRefs(cached, book, source).includes(ref("LE22", lemma + " [First &amp; Co]")));
  }
});

test("bookSections scopes navigation to the selected book, including the unassigned group", async () => {
  const book = await twoBooks();
  assert.deepEqual(bookSections(book, 1).map((s) => s.tag), ["SE22"]);
  assert.deepEqual(bookSections(book, 2).map((s) => s.tag), ["SE33"]);
  assert.deepEqual(bookSections(book, null).map((s) => s.tag), ["SE44"]);
  assert.deepEqual(bookSections(book).map((s) => s.tag), ["SE33", "SE22", "SE44"]);
});
