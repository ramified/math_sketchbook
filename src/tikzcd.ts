type Cell = [row: number, column: number];

type Label = {
  tex: string;
  pos: number;
  swap: boolean;
  center: boolean;
  description: boolean;
  color?: string;
};
type PendingLabel = Omit<Label, "pos"> & { pos?: number };

type PathPoint = {
  node: "start" | "target";
  anchor?: "east" | "west" | "north" | "south" | "center";
  x: number;
  y: number;
};

type PathSegment = { kind: "--" | "|-" | "-|"; point: PathPoint };
type ToPath = { segments: PathSegment[]; labelSegment?: number; labelPos?: number };

type ArrowStyle = {
  labels: Label[];
  head: "to" | "two" | "none" | "implies";
  tail: "none" | "hook" | "hook'" | "tail" | "bar";
  double: boolean;
  dash?: "dashed" | "dotted";
  hidden: boolean;
  crossing: boolean;
  shift: number;
  curve?: { height: number; pos: number } | { angle: number };
  roundedCorners?: number;
  toPath?: ToPath;
  color?: string;
  labelColor?: string;
  swap: boolean;
};

type Arrow = ArrowStyle & { from: Cell; to: Cell };
type PendingArrow = {
  style: ArrowStyle;
  from: Cell;
  to?: Cell;
  direction?: Cell;
  source: string;
};

const separations = new Map([
  ["tiny", [0.45, 0.6]],
  ["scriptsize", [0.67, 0.9]],
  ["small", [0.9, 1.2]],
  ["normal", [1.8, 2.4]],
  ["large", [2.7, 3.6]],
  ["huge", [3.6, 4.8]],
]);

const colors = new Set((
  "aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown " +
  "burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan " +
  "darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred " +
  "darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue " +
  "dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray " +
  "green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lightblue lightcoral lightcyan " +
  "lavenderblush lawngreen lemonchiffon lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon " +
  "lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta " +
  "maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen " +
  "mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive " +
  "olivegreen olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip " +
  "peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown " +
  "seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal " +
  "thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen"
).split(/\s+/));

const texColors = new Map([
  ["brown", "#bf8040"], ["darkgray", "#404040"], ["green", "#00ff00"], ["lightgray", "#bfbfbf"],
  ["lime", "#bfff00"], ["olivegreen", "#3c8031"], ["orange", "#ff8000"], ["pink", "#ffbfbf"],
  ["purple", "#bf0040"], ["violet", "#800080"],
]);

function color(value: string) {
  const name = value.toLowerCase();
  return colors.has(name) ? texColors.get(name) ?? name : undefined;
}

const numeric = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/;

function finiteNumber(value: string) {
  if (!numeric.test(value)) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

// TeX dimensions in points, with 1em taken as 10pt in the diagram.
const pointsPerUnit = new Map([
  ["em", 10], ["ex", 4.31], ["pt", 1], ["bp", 72.27 / 72], ["sp", 1 / 65536],
  ["pc", 12], ["in", 72.27], ["cm", 72.27 / 2.54], ["mm", 72.27 / 25.4],
  ["dd", 1238 / 1157], ["cc", 12 * 1238 / 1157],
]);

function length(value: string) {
  const match = /^([+-]?(?:\d+(?:\.\d*)?|\.\d+))\s*([a-z]+)?$/.exec(value);
  if (!match) return undefined;
  const amount = finiteNumber(match[1]);
  const unit = pointsPerUnit.get(match[2]);
  if (amount === 0 && !match[2]) return 0;
  if (amount === undefined || unit === undefined) return undefined;
  const result = amount * unit / 10;
  return Number.isFinite(result) ? result : undefined;
}

// Braces protect delimiters and quotes. Quoted labels can themselves contain groups.
function* outsideGroups(src: string, start = 0, protectQuotes = true) {
  let braces = 0;
  let quoted = false;
  for (let i = start; i < src.length; i++) {
    const ch = src[i];
    if (braces === 0 && !quoted && ch !== "{" && (ch !== '"' || !protectQuotes)) yield i;
    if (ch === "\\") i++;
    else if (ch === "{") braces++;
    else if (ch === "}" && braces > 0) braces--;
    else if (protectQuotes && ch === '"' && braces === 0) quoted = !quoted;
  }
}

function groupEnd(src: string, start: number) {
  let depth = 1;
  if (src[start] === "{") {
    for (let i = start + 1; i < src.length; i++) {
      if (src[i] === "\\") i++;
      else if (src[i] === "{") depth++;
      else if (src[i] === "}" && --depth === 0) return i;
    }
  } else {
    for (const i of outsideGroups(src, start + 1)) {
      if (src[i] === "[") depth++;
      else if (src[i] === "]" && --depth === 0) return i;
    }
  }
  return -1;
}

function splitOptions(src: string) {
  const parts: string[] = [];
  let start = 0;
  let brackets = 0;
  for (const i of outsideGroups(src)) {
    if (src[i] === "[") brackets++;
    else if (src[i] === "]" && brackets > 0) brackets--;
    else if (src[i] === "," && brackets === 0) {
      parts.push(src.slice(start, i).trim());
      start = i + 1;
    }
  }
  parts.push(src.slice(start).trim());
  return parts.filter(Boolean);
}

function unbrace(src: string) {
  return src.startsWith("{") && groupEnd(src, 0) === src.length - 1
    ? src.slice(1, -1).trim()
    : src;
}

function option(src: string) {
  const equal = src.indexOf("=");
  const key = equal === -1 ? src : src.slice(0, equal);
  const value = equal === -1 ? "" : unbrace(src.slice(equal + 1).trim());
  return [key.trim().replace(/\s+/g, " "), value, equal === -1] as const;
}

function readLabel(raw: string, unsupported: string[]): PendingLabel | undefined {
  let end = -1;
  for (const i of outsideGroups(raw, 1, false)) {
    if (raw[i] === '"') {
      end = i;
      break;
    }
  }
  if (end === -1) return undefined;
  const label: PendingLabel = {
    tex: raw.slice(1, end), swap: false, center: false, description: false,
  };
  let suffix = raw.slice(end + 1).trim();
  if (suffix.startsWith("'")) {
    label.swap = true;
    suffix = suffix.slice(1).trim();
  }
  for (const part of splitOptions(unbrace(suffix))) {
    const [key, value, bare] = option(part);
    const pos = finiteNumber(value);
    const namedColor = color(key === "color" || key === "text" ? value : part);
    if (key === "description" && bare) {
      label.description = true;
      label.center = true;
    } else if (key === "swap" && bare) label.swap = !label.swap;
    else if (key === "pos" && pos !== undefined) label.pos = pos;
    else if (key === "near start" && bare) label.pos = 0.25;
    else if (key === "near end" && bare) label.pos = 0.75;
    else if (key === "anchor" && value === "center") label.center = true;
    else if (namedColor) label.color = namedColor;
    else unsupported.push(part);
  }
  return label;
}

function readCurve(value: string, unsupported: string[]) {
  let height = 0;
  let pos = 0.35;
  for (const part of splitOptions(value)) {
    const [key, setting] = option(part);
    const parsedHeight = length(setting);
    const parsedPos = finiteNumber(setting);
    if (key === "height" && parsedHeight !== undefined) height = parsedHeight;
    else if (key === "pos" && parsedPos !== undefined) pos = parsedPos;
    else unsupported.push(part);
  }
  return { height, pos };
}

function pathLength(value: string) {
  const unit = value.slice(-2);
  if (unit !== "pt" && unit !== "em" && unit !== "ex") return undefined;
  const amount = finiteNumber(value.slice(0, -2).trim());
  if (amount === undefined) return undefined;
  return unit === "pt" ? amount / 10 : unit === "ex" ? amount * 0.4306 : amount;
}

function readToPath(raw: string): ToPath | undefined {
  const value = raw.slice(raw.indexOf("=") + 1).trim();
  if (!value.startsWith("{") || groupEnd(value, 0) !== value.length - 1) return undefined;
  const source = unbrace(value);
  const segment = /\s*(--|\|-|-\|)\s*\(\s*(?:\[([^\]]*)\]\s*)?\\tikzto(start|target)\s*(?:\.\s*(east|west|north|south|center)\s*)?\)/y;
  const nodes = /\s*(?:\[([^\]]*)\]\s*)?\\tikztonodes(?![a-zA-Z])/y;
  const path: ToPath = { segments: [] };
  let index = 0;
  while (index < source.length) {
    segment.lastIndex = index;
    const match = segment.exec(source);
    if (!match) return undefined;
    const [, kind, shifts, node, anchor] = match;
    const point: PathPoint = { node: node as PathPoint["node"], anchor: anchor as PathPoint["anchor"], x: 0, y: 0 };
    if (shifts !== undefined) {
      const seen = new Set<string>();
      for (const shift of shifts.split(",")) {
        const dimension = /^\s*([xy])shift\s*=\s*([\s\S]*?)\s*$/.exec(shift);
        if (!dimension || seen.has(dimension[1])) return undefined;
        const distance = pathLength(dimension[2]);
        if (distance === undefined) return undefined;
        seen.add(dimension[1]);
        point[dimension[1] as "x" | "y"] = distance;
      }
    }
    path.segments.push({ kind: kind as PathSegment["kind"], point });
    index = segment.lastIndex;
    nodes.lastIndex = index;
    const marker = nodes.exec(source);
    if (!marker) continue;
    if (path.labelSegment !== undefined) return undefined;
    path.labelSegment = path.segments.length - 1;
    index = nodes.lastIndex;
    if (marker[1] !== undefined) {
      const placement = marker[1].trim().replace(/\s+/g, " ");
      const position = /^pos\s*=\s*(.+)$/.exec(placement);
      if (placement === "near start") path.labelPos = 0.25;
      else if (placement === "near end") path.labelPos = 0.75;
      else if (position) path.labelPos = finiteNumber(position[1]);
      if (path.labelPos === undefined) return undefined;
    }
  }
  return path.segments.length ? path : undefined;
}

function readCell(value: string): Cell | undefined {
  const match = /^([1-9]\d*)-([1-9]\d*)$/.exec(value);
  if (!match) return undefined;
  const row = Number(match[1]);
  const column = Number(match[2]);
  if (Number.isSafeInteger(row) && Number.isSafeInteger(column)) return [row - 1, column - 1];
  return undefined;
}

function readArrow(src: string, from: Cell, source: string, unsupported: string[]): PendingArrow {
  const style: ArrowStyle = {
    labels: [], head: "to", tail: "none", double: false, hidden: false, crossing: false, shift: 0, swap: false,
  };
  const labels: PendingLabel[] = [];
  const arrow: PendingArrow = { style, from, source };
  for (const part of splitOptions(src)) {
    if (part.startsWith('"')) {
      const label = readLabel(part, unsupported);
      if (label) labels.push(label);
      else unsupported.push(part);
      continue;
    }
    const [key, value, bare] = option(part);
    const count = bare ? 1 : finiteNumber(value);
    const namedColor = color(key === "color" || key === "draw" ? value : part);
    if (key === "from" || key === "to") {
      const cell = readCell(value);
      if (cell) arrow[key] = cell;
      else unsupported.push(part);
    } else if (/^[rlud]+$/.test(part)) {
      let row = 0;
      let column = 0;
      for (const direction of part) {
        if (direction === "r") column++;
        if (direction === "l") column--;
        if (direction === "u") row--;
        if (direction === "d") row++;
      }
      arrow.direction = [row, column];
    } else if (key === "hook" && bare) style.tail = "hook";
    else if (key === "hook'" && bare) style.tail = "hook'";
    else if (key === "tail" && bare) style.tail = "tail";
    else if ((key === "maps to" || key === "mapsto") && bare) style.tail = "bar";
    else if (key === "two heads" && bare) style.head = "two";
    else if (key === "no head" && bare) style.head = "none";
    else if ((key === "equals" || key === "equal" || key === "Rightarrow") && bare) {
      style.double = true;
      style.head = key === "Rightarrow" ? "implies" : "none";
      style.tail = "none";
    } else if ((key === "dashed" || key === "dotted") && bare) style.dash = key;
    else if (key === "draw" && value === "none") style.hidden = true;
    else if (key === "crossing over" && bare) style.crossing = true;
    else if (key === "swap" && bare) style.swap = !style.swap;
    else if ((key === "shift left" || key === "shift right") && count !== undefined) {
      style.shift += key === "shift left" ? count : -count;
    } else if (key === "rounded corners") {
      const radius = bare ? 0.4 : value.endsWith("pt") ? pathLength(value) : undefined;
      if (radius !== undefined && radius >= 0) style.roundedCorners = radius;
      else unsupported.push(part);
    } else if (key === "to path" && !bare) {
      const path = readToPath(part);
      if (path) style.toPath = path;
      else unsupported.push(part);
    } else if (key === "curve" && value) style.curve = readCurve(value, unsupported);
    else if (key === "bend left" || key === "bend right") {
      const angle = bare ? 30 : finiteNumber(value);
      if (angle !== undefined) style.curve = { angle: key === "bend left" ? -angle : angle };
      else unsupported.push(part);
    } else if (namedColor) {
      style.color = namedColor;
      if (key === "draw") style.hidden = false;
      else style.labelColor = namedColor;
    } else unsupported.push(part);
  }
  style.labels = labels.map(({ tex, pos, ...appearance }) => ({
    tex, pos: pos ?? style.toPath?.labelPos ?? 0.5, ...appearance,
  }));
  return arrow;
}

function skipSpace(src: string, start: number) {
  while (start < src.length && /\s/.test(src[start])) start++;
  return start;
}

export function parseTikzcd(src: string) {
  src = src.replace(/\\[\s\S]|%[^\r\n]*(?:\r\n?|\n|$)/g, token => token.startsWith("%") ? "" : token).trim();
  const unsupported: string[] = [];
  const options = { rowSep: 1.8, columnSep: 2.4, rowGaps: [] as number[] };
  const begin = /^\\begin\s*\{tikzcd\}/.exec(src);
  let start = 0;
  if (begin) {
    const end = /\\end\s*\{tikzcd\}$/.exec(src);
    if (end) src = src.slice(0, end.index);
    else unsupported.push(src);
    start = skipSpace(src, begin[0].length);
    if (src[start] === "[") {
      const end = groupEnd(src, start);
      if (end === -1) {
        unsupported.push(src.slice(start).trim());
        start = src.length;
      } else {
        for (const part of splitOptions(src.slice(start + 1, end))) {
          const [key, value] = option(part);
          const preset = separations.get(value);
          const explicit = length(value);
          const row = preset?.[0] ?? explicit;
          const column = preset?.[1] ?? explicit;
          if (row === undefined || column === undefined || row < 0 || column < 0 ||
              (key !== "row sep" && key !== "column sep" && key !== "sep")) {
            unsupported.push(part);
            continue;
          }
          if (key !== "column sep") options.rowSep = row;
          if (key !== "row sep") options.columnSep = column;
        }
        start = end + 1;
      }
    }
  }

  const rows: string[][] = [[]];
  const pending: PendingArrow[] = [];
  let row = 0;
  let cell = "";
  let braces = 0;
  for (let i = start; i < src.length;) {
    const ch = src[i];
    if (braces === 0 && src.startsWith("\\\\", i)) {
      rows[row].push(cell.trim());
      cell = "";
      i = skipSpace(src, i + 2);
      let extra = 0;
      if (src[i] === "[") {
        const end = groupEnd(src, i);
        if (end === -1) {
          unsupported.push(src.slice(i).trim());
          break;
        } else {
          const raw = src.slice(i + 1, end).trim();
          const parsed = length(raw);
          if (parsed === undefined) unsupported.push(raw);
          else extra = parsed;
          i = end + 1;
        }
      }
      options.rowGaps.push(extra);
      rows[++row] = [];
    } else if (braces === 0 && ch === "&") {
      rows[row].push(cell.trim());
      cell = "";
      i++;
    } else if (ch === "\\") {
      const command = /^\\(?:arrow|ar)(?![a-zA-Z])/.exec(src.slice(i));
      if (braces === 0 && command) {
        const bracket = skipSpace(src, i + command[0].length);
        if (src[bracket] === "[") {
          const end = groupEnd(src, bracket);
          if (end === -1) {
            unsupported.push(src.slice(i).trim());
            break;
          }
          pending.push(readArrow(src.slice(bracket + 1, end), [row, rows[row].length],
            src.slice(i, end + 1), unsupported));
          i = end + 1;
        } else {
          unsupported.push(command[0]);
          i += command[0].length;
        }
      } else {
        cell += src.slice(i, i + 2);
        i += 2;
      }
    } else {
      if (ch === "{") braces++;
      if (ch === "}" && braces > 0) braces--;
      cell += ch;
      i++;
    }
  }
  // An unclosed group can consume cell and row separators, making the grid ambiguous.
  if (braces > 0) unsupported.push(cell.trim());
  if (row > 0 && rows[row].length === 0 && !cell.trim() &&
      !pending.some(arrow => !arrow.to && arrow.from[0] === row)) {
    rows.pop();
    options.rowGaps.pop();
  } else rows[row].push(cell.trim());

  const valid = ([r, c]: Cell) => r >= 0 && r < rows.length && c >= 0 && c < rows[r].length;
  const arrows: Arrow[] = [];
  for (const { from, to, direction, style, source } of pending) {
    const target: Cell | undefined = to ?? (direction && [from[0] + direction[0], from[1] + direction[1]]);
    if (target && valid(from) && valid(target) && (from[0] !== target[0] || from[1] !== target[1])) {
      arrows.push({ from, to: target, ...style });
    } else unsupported.push(source);
  }
  return { rows, arrows, options, unsupported };
}

function escapeAttribute(value: string) {
  return value.replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[ch]!);
}

export function renderTikzcd(src: string, renderMath: (tex: string) => string): { html: string; unsupported: string[] } {
  const { rows, arrows, options, unsupported } = parseTikzcd(src);
  if (unsupported.length) return { html: "", unsupported };
  const columns = rows.reduce((width, cells) => Math.max(width, cells.length), 0);
  const cells = rows.flatMap((row, i) => Array.from({ length: columns }, (_, j) => {
    const tex = row[j];
    const gap = options.rowGaps[i];
    const style = gap ? ` style="margin-bottom:${gap}em"` : "";
    return `<span class="tikzcd-cell${tex ? " tikzcd-occupied" : ""}"${style}>` +
      `<span class="tikzcd-node">${tex ? renderMath(tex) : ""}</span><span class="tikzcd-axis" aria-hidden="true"></span></span>`;
  })).join("");
  const labels = arrows.flatMap(arrow => arrow.labels.map(label =>
    `<span class="tikzcd-label">${renderMath("\\scriptstyle " + label.tex)}</span>`
  )).join("");
  const data = escapeAttribute(JSON.stringify(arrows));
  const gridStyle = `--tikzcd-columns:${columns};row-gap:${options.rowSep}em;column-gap:${options.columnSep}em`;
  return {
    html: `<div class="tikzcd" role="img" aria-label="Commutative diagram: ${escapeAttribute(src)}" data-arrows="${data}">` +
      `<div class="tikzcd-canvas">` +
      `<div class="tikzcd-grid" style="${gridStyle}">${cells}</div>` +
      `<svg class="tikzcd-arrows" aria-hidden="true"></svg>${labels}</div></div>`,
    unsupported,
  };
}
