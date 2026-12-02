(() => {
  "use strict";

  const namespace = "http://www.w3.org/2000/svg";
  const ex = 0.4306;
  const rule = 0.04;
  const doubleLane = 0.225 * ex;
  const diagramSelector = ".tikzcd[data-arrows]";
  let nextMask = 0;

  function svg(tag, attributes = {}) {
    const element = document.createElementNS(namespace, tag);
    for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
    return element;
  }

  const add = ([x, y], [u, v]) => [x + u, y + v];
  const subtract = ([x, y], [u, v]) => [x - u, y - v];
  const scale = ([x, y], factor) => [x * factor, y * factor];
  const dot = ([x, y], [u, v]) => x * u + y * v;
  const magnitude = ([x, y]) => Math.hypot(x, y);
  const unit = vector => scale(vector, 1 / (magnitude(vector) || 1));
  const right = ([x, y]) => [-y, x];
  const mix = (a, b, t) => add(a, scale(subtract(b, a), t));
  const rotate = (v, angle) => add(scale(v, Math.cos(angle)), scale(right(v), Math.sin(angle)));
  const coords = point => point.join(" ");

  function measureMath(element, fallback) {
    const bases = element.querySelectorAll(".katex-html > .katex-base");
    if (bases.length === 0) {
      return element.querySelector(".math-error")?.getBoundingClientRect() ?? fallback ?? element.getBoundingClientRect();
    }

    // Each KaTeX strut spans the TeX height and depth of its base, and the base supplies the width.
    let left = Infinity;
    let right = -Infinity;
    let top = Infinity;
    let bottom = -Infinity;
    for (const base of bases) {
      const horizontal = base.getBoundingClientRect();
      const vertical = base.querySelector(".katex-strut").getBoundingClientRect();
      left = Math.min(left, horizontal.left);
      right = Math.max(right, horizontal.right);
      top = Math.min(top, vertical.top);
      bottom = Math.max(bottom, vertical.bottom);
    }
    return { left, right, top, bottom, width: right - left, height: bottom - top };
  }

  function measureNode(cell, origin) {
    const marker = cell.querySelector(".tikzcd-axis").getBoundingClientRect();
    const node = cell.querySelector(".tikzcd-node");
    const box = measureMath(node);
    const empty = !node.hasChildNodes();
    const { paddingLeft, paddingRight, paddingTop, paddingBottom } = getComputedStyle(cell);
    return {
      anchor: [(box.left + box.right) / 2 - origin.left, marker.top - origin.top],
      left: box.left - origin.left - parseFloat(paddingLeft),
      right: box.right - origin.left + parseFloat(paddingRight),
      top: (empty ? marker.top : box.top) - origin.top - parseFloat(paddingTop),
      bottom: (empty ? marker.top : box.bottom) - origin.top + parseFloat(paddingBottom),
    };
  }

  function boundary(node, toward) {
    const [x, y] = node.anchor;
    const [dx, dy] = subtract(toward, node.anchor);
    const xTime = dx === 0 ? Infinity : ((dx > 0 ? node.right : node.left) - x) / dx;
    const yTime = dy === 0 ? Infinity : ((dy > 0 ? node.bottom : node.top) - y) / dy;
    return mix(node.anchor, toward, Math.min(xTime, yTime));
  }

  function arrowPath(from, to, arrow, em) {
    const a = from.anchor;
    const b = to.anchor;
    const delta = subtract(b, a);
    const distance = magnitude(delta);
    if (distance < 0.001) return null;
    const direction = unit(delta);
    const normal = right(direction);
    let points;
    if (arrow.curve) {
      let first;
      let second;
      if ("height" in arrow.curve) {
        const { height, pos } = arrow.curve;
        const offset = scale(normal, height * em);
        first = add(mix(a, b, pos), offset);
        second = add(mix(a, b, 1 - pos), offset);
      } else {
        const angle = arrow.curve.angle * Math.PI / 180;
        first = add(a, scale(rotate(direction, angle), 0.39 * distance));
        second = add(b, scale(rotate(direction, -angle), -0.39 * distance));
      }
      points = [
        boundary(from, magnitude(subtract(first, a)) > 0.001 ? first : b),
        first, second,
        boundary(to, magnitude(subtract(second, b)) > 0.001 ? second : a),
      ];
    } else {
      points = [boundary(from, b), boundary(to, a)];
      const gap = subtract(points[1], points[0]);
      if (gap[0] * direction[0] + gap[1] * direction[1] <= 0) return null;
    }
    // tikz-cd shifts the already clipped path. Shift left is opposite the screen normal.
    const offset = scale(normal, -arrow.shift * 0.56 * ex * em);
    return points.map(point => add(point, offset));
  }

  function customPath(from, to, arrow, em) {
    const samePoint = (a, b) => magnitude(subtract(a, b)) < 0.001;
    const vertices = [{ point: from.anchor, node: from }];
    function append(point, node) {
      if (!samePoint(vertices.at(-1).point, point)) vertices.push({ point, node });
      else if (node) vertices.at(-1).node = node;
      return vertices.length - 1;
    }

    let labelIndices;
    arrow.toPath.segments.forEach(({ kind, point }, index) => {
      const node = point.node === "start" ? from : to;
      const [x, y] = node.anchor;
      const anchor = {
        east: [node.right, y], west: [node.left, y],
        north: [x, node.top], south: [x, node.bottom],
      }[point.anchor] ?? node.anchor;
      const end = add(anchor, [point.x * em, -point.y * em]);
      const start = vertices.length - 1;
      const [sx, sy] = vertices[start].point;
      const middle = kind === "|-" ? append([sx, end[1]]) : kind === "-|" ? append([end[0], sy]) : undefined;
      const last = append(end, !point.anchor && !point.x && !point.y ? node : undefined);
      if (index === arrow.toPath.labelSegment) labelIndices = middle === undefined ? [start, last] : [start, middle, last];
    });
    if (vertices.length < 2) return null;

    const normal = right(unit(subtract(to.anchor, from.anchor)));
    const offset = scale(normal, -arrow.shift * 0.56 * ex * em);
    const clipped = vertices.map(({ point, node }, i) => {
      const neighbour = vertices[i === 0 ? 1 : i - 1].point;
      return add(node ? boundary(node, neighbour) : point, offset);
    });
    const points = clipped.filter((point, i) => i === 0 || !samePoint(point, clipped[i - 1]));
    if (points.length < 2) return null;
    return { points, labelSegment: labelIndices?.map(i => clipped[i]) };
  }

  function pointAt(points, t) {
    if (points.length === 2) return mix(points[0], points[1], t);
    const a = mix(points[0], points[1], t);
    const b = mix(points[1], points[2], t);
    const c = mix(points[2], points[3], t);
    return mix(mix(a, b, t), mix(b, c, t), t);
  }

  function tangentAt(points, t) {
    const differences = points.slice(1).map((point, i) => subtract(point, points[i]));
    if (differences.length === 1) return unit(differences[0]);
    const [a, b, c] = differences;
    const tangent = mix(mix(a, b, t), mix(b, c, t), t);
    return unit(magnitude(tangent) > 0.001 ? tangent : subtract(points.at(-1), points[0]));
  }

  function pathData(points) {
    const [start, ...rest] = points;
    return `M ${coords(start)} ${rest.length === 1 ? "L" : "C"} ${rest.map(coords).join(" ")}`;
  }

  function labelPlacement(points, label, polyline, labelSegment) {
    const pos = Math.max(0, Math.min(1, label.pos));
    if (!polyline) return [pointAt(points, pos), tangentAt(points, pos)];
    const [start, endOrCorner, end] = labelSegment;
    let a = start;
    let b = endOrCorner;
    let t = pos;
    if (end) {
      // TikZ puts the elbow at .5, even when the legs have different lengths.
      if (pos >= 0.5) [a, b] = [endOrCorner, end];
      t = 2 * pos - (pos >= 0.5 ? 1 : 0);
    }
    let direction = subtract(b, a);
    if (magnitude(direction) < 0.001 && end) direction = subtract(end, start);
    return [mix(a, b, t), unit(direction)];
  }

  function drawLabel(element, label, [position, tangent], arrow, em) {
    const [x, y] = position;
    const wrapper = element.getBoundingClientRect();
    const box = measureMath(element, wrapper);
    const { width, height } = box;
    const gap = 0.5 * ex * em; // tikz measures this ex in the node font, not in script style.
    let left = x - width / 2;
    let top = y - height / 2;
    if (!label.center) {
      const side = label.swap !== arrow.swap ? 1 : -1;
      const [nx, ny] = scale(right(tangent), side);
      // On an axis use the midpoint of the near edge, otherwise use the near corner.
      if (Math.abs(nx) > 0.05) left += Math.sign(nx) * (width / 2 + gap);
      if (Math.abs(ny) > 0.05) top += Math.sign(ny) * (height / 2 + gap);
    }
    Object.assign(element.style, {
      left: `${left - (box.left - wrapper.left)}px`,
      top: `${top - (box.top - wrapper.top)}px`,
      color: label.color || arrow.labelColor || "",
    });
    const bounds = { x: left, y: top, width, height };
    const cutout = label.description ? {
      x: left - gap, y: top - gap, width: width + 2 * gap, height: height + 2 * gap,
    } : null;
    return { bounds, cutout };
  }

  // PGF's cm to, cm double to, cm right hook, and Implies, in node em.
  const cmHeadLength = 6.2 * rule;
  const headBack = cmHeadLength - rule;
  const headHalfHeight = (2.096774 * cmHeadLength - rule) / 2;
  const headSeparation = cmHeadLength - 2.6 * rule;
  const headPath = `M ${-headBack} ${-headHalfHeight}
    C ${-0.81731 * headBack} ${-0.4 * headHalfHeight} ${-0.41019 * headBack} ${-headHalfHeight * 7 / 60} 0 0
    C ${-0.41019 * headBack} ${headHalfHeight * 7 / 60} ${-0.81731 * headBack} ${0.4 * headHalfHeight}
    ${-headBack} ${headHalfHeight}`;
  const hookLength = 3.6 * rule;
  const hookRadius = (10.8 * rule - rule) / 4;
  const hookPath = `M 0 ${-2 * hookRadius} A ${hookLength - rule / 2} ${hookRadius} 0 0 0 0 0`;
  const barHalfHeight = 8.2 * rule / 2;
  const barPath = `M 0 ${-barHalfHeight} V ${barHalfHeight}`;
  const impliesInset = 2.06 * doubleLane + rule / 2;
  const impliesPath = `M ${-3.4 * doubleLane} ${-2.65 * doubleLane}
    C ${-2.75 * doubleLane} ${-1.25 * doubleLane} ${-doubleLane} ${-0.05 * doubleLane} 0 0
    C ${-doubleLane} ${0.05 * doubleLane} ${-2.75 * doubleLane} ${1.25 * doubleLane}
    ${-3.4 * doubleLane} ${2.65 * doubleLane}`;

  function polylineDirections(points) {
    return points.slice(1).map((point, i) => unit(subtract(point, points[i])));
  }

  function roundedPathData(points, radius, startClearance, endClearance) {
    let d = `M ${coords(points[0])}`;
    for (let i = 1; i < points.length - 1; i++) {
      const point = points[i];
      const before = subtract(points[i - 1], point);
      const after = subtract(points[i + 1], point);
      const beforeLength = magnitude(before);
      const afterLength = magnitude(after);
      const incoming = unit(before);
      const outgoing = unit(after);
      const cosine = dot(incoming, outgoing);
      const limitBefore = i === 1 ? beforeLength - startClearance : beforeLength / 2;
      const limitAfter = i === points.length - 2 ? afterLength - endClearance : afterLength / 2;
      if (radius <= 0 || limitBefore <= 0 || limitAfter <= 0 || Math.abs(cosine) > 0.999999) {
        d += ` L ${coords(point)}`;
      } else {
        // A circular fillet trims each leg by its radius times the tangent of half the turn.
        const halfTurn = Math.sqrt((1 + cosine) / (1 - cosine));
        const trim = Math.min(radius * halfTurn, limitBefore, limitAfter);
        const arcRadius = trim / halfTurn;
        const entry = add(point, scale(incoming, trim));
        const exit = add(point, scale(outgoing, trim));
        const sweep = dot(right(incoming), outgoing) < 0 ? 1 : 0;
        d += ` L ${coords(entry)} A ${arcRadius} ${arcRadius} 0 0 ${sweep} ${coords(exit)}`;
      }
    }
    return d + ` L ${coords(points.at(-1))}`;
  }

  function offsetPolyline(points, directions, lane) {
    return points.map((point, i) => {
      const before = directions[i - 1] ?? directions[i];
      const after = directions[i] ?? before;
      const miter = 1 + dot(before, after);
      const normal = miter > 0.01 ? scale(right(add(before, after)), 1 / miter) : right(after);
      return add(point, scale(normal, lane));
    });
  }

  function shaftInsets(arrow, em) {
    const startInset = { bar: 0.75 * rule, tail: headBack, hook: hookLength, "hook'": hookLength, none: 0 }[arrow.tail] * em;
    const endInset = (arrow.head === "implies" ? impliesInset : arrow.head === "none" ? 0 : rule) * em;
    const headClearance = (arrow.head === "implies" ? 3.4 * doubleLane + rule :
      arrow.head === "none" ? 0 : headBack + rule + (arrow.head === "two" ? headSeparation : 0)) * em;
    return { startInset, endInset, headClearance };
  }

  function drawShaft(group, points, arrow, em, directions, insets) {
    const { startInset, endInset, headClearance } = insets;
    if (points.length === 2 && magnitude(subtract(points[1], points[0])) <= startInset + endInset) return;

    const dash = arrow.dash === "dashed" ? `${7 * rule * em} ${4 * rule * em}` :
      arrow.dash === "dotted" ? `${rule * em} ${0.2 * em}` : null;
    const lanes = arrow.double ? [-doubleLane, doubleLane] : [0];
    const radius = (arrow.roundedCorners ?? 0) * em;
    for (const lane of lanes) {
      const shaft = directions && lane ? offsetPolyline(points, directions, lane * em) : points.map((point, i) => {
        if (!lane) return point;
        const offset = scale(right(tangentAt(points, i / (points.length - 1))), lane * em);
        return add(point, offset);
      });
      // PGF shortens the shaft along the end tangents before applying its dash pattern.
      const start = directions ? Math.min(startInset, magnitude(subtract(shaft[1], shaft[0]))) : startInset;
      const end = directions ? Math.min(endInset, magnitude(subtract(shaft.at(-1), shaft.at(-2)))) : endInset;
      shaft[0] = add(shaft[0], scale(directions?.[0] ?? tangentAt(points, 0), start));
      shaft[shaft.length - 1] = add(shaft.at(-1), scale(directions?.at(-1) ?? tangentAt(points, 1), -end));
      const d = directions ? roundedPathData(shaft, radius, 0, headClearance - end) : pathData(shaft);
      const path = svg("path", { d, "stroke-linecap": "butt" });
      if (dash) path.setAttribute("stroke-dasharray", dash);
      group.append(path);
    }
  }

  function drawTip(group, tip, direction, em, d, flip = false) {
    const angle = Math.atan2(direction[1], direction[0]) * 180 / Math.PI;
    group.append(svg("path", {
      d,
      transform: `translate(${coords(tip)}) rotate(${angle}) scale(${em} ${flip ? -em : em})`,
      "stroke-width": rule,
    }));
  }

  function drawTips(group, points, arrow, em, directions) {
    const end = points.at(-1);
    const tangent = directions?.at(-1) ?? tangentAt(points, 1);
    if (arrow.head !== "none") {
      const tip = add(end, scale(tangent, -rule / 2 * em));
      drawTip(group, tip, tangent, em, arrow.head === "implies" ? impliesPath : headPath);
      if (arrow.head === "two") {
        drawTip(group, add(tip, scale(tangent, -headSeparation * em)), tangent, em, headPath);
      }
    }
    const start = points[0];
    const startTangent = directions?.[0] ?? tangentAt(points, 0);
    if (arrow.tail === "bar") {
      drawTip(group, add(start, scale(startTangent, rule / 2 * em)), startTangent, em, barPath);
    } else if (arrow.tail === "tail") {
      drawTip(group, add(start, scale(startTangent, (headBack + rule / 2) * em)), startTangent, em, headPath);
    } else if (arrow.tail === "hook" || arrow.tail === "hook'") {
      drawTip(group, add(start, scale(startTangent, hookLength * em)), startTangent, em, hookPath, arrow.tail === "hook'");
    }
  }

  function expandBounds(bounds, { x, y, width, height }, pad = 0) {
    bounds.left = Math.min(bounds.left, x - pad);
    bounds.top = Math.min(bounds.top, y - pad);
    bounds.right = Math.max(bounds.right, x + width + pad);
    bounds.bottom = Math.max(bounds.bottom, y + height + pad);
  }

  function applyMasks(defs, paths, viewport, em) {
    paths.forEach(({ group, cutouts }, index) => {
      const crossings = paths.slice(index + 1).filter(path => path.crossing);
      if (cutouts.length === 0 && crossings.length === 0) return;
      const id = `tikzcd-mask-${++nextMask}`;
      const mask = svg("mask", { id, maskUnits: "userSpaceOnUse", ...viewport });
      mask.append(svg("rect", { ...viewport, fill: "white" }));
      for (const rect of cutouts) mask.append(svg("rect", { ...rect, fill: "black" }));
      for (const { d } of crossings) {
        mask.append(svg("path", {
          d, fill: "none", stroke: "black", "stroke-width": 1.5 * ex * em,
          "stroke-linecap": "round",
        }));
      }
      defs.append(mask);
      group.setAttribute("mask", `url(#${id})`);
    });
  }

  function drawDiagram(diagram) {
    const grid = diagram.querySelector(".tikzcd-grid");
    if (grid.getClientRects().length === 0 || grid.checkVisibility?.() === false) return;
    const layer = diagram.querySelector(".tikzcd-arrows");
    const labels = diagram.querySelectorAll(".tikzcd-label");
    const origin = grid.getBoundingClientRect();
    const gridStyle = getComputedStyle(grid);
    const em = parseFloat(gridStyle.fontSize);
    const columns = Number(gridStyle.getPropertyValue("--tikzcd-columns"));
    const nodes = Array.from(grid.children, cell => measureNode(cell, origin));
    const nodeAt = ([row, column]) => nodes[row * columns + column];
    const bounds = { left: 0, top: 0, right: origin.width, bottom: origin.height };
    const arrows = JSON.parse(diagram.dataset.arrows);
    const defs = svg("defs");
    const strokes = svg("g", {
      fill: "none", stroke: "currentColor", "stroke-width": rule * em,
      "stroke-linecap": "round", "stroke-linejoin": "round",
    });
    const paths = [];
    let labelIndex = 0;
    for (const arrow of arrows) {
      const from = nodeAt(arrow.from);
      const to = nodeAt(arrow.to);
      const polyline = arrow.toPath && customPath(from, to, arrow, em);
      const points = arrow.toPath ? polyline?.points : arrowPath(from, to, arrow, em);
      const showLabels = points && (!polyline || polyline.labelSegment);
      const cutouts = [];
      for (const label of arrow.labels) {
        const element = labels[labelIndex++];
        // Clear display before measuring a label hidden on an earlier draw.
        element.style.display = showLabels ? "" : "none";
        if (!showLabels) continue;
        const placement = labelPlacement(points, label, polyline, polyline?.labelSegment);
        const placed = drawLabel(element, label, placement, arrow, em);
        expandBounds(bounds, placed.bounds);
        if (placed.cutout) cutouts.push(placed.cutout);
      }
      if (!points || arrow.hidden) continue;
      const group = svg("g");
      if (arrow.color) group.style.color = arrow.color;
      const directions = polyline && polylineDirections(points);
      const insets = shaftInsets(arrow, em);
      drawShaft(group, points, arrow, em, directions, insets);
      drawTips(group, points, arrow, em, directions);
      strokes.append(group);
      const d = arrow.crossing ? (directions
        ? roundedPathData(points, (arrow.roundedCorners ?? 0) * em, insets.startInset, insets.headClearance)
        : pathData(points)) : null;
      paths.push({ group, d, cutouts, crossing: arrow.crossing });
    }
    layer.replaceChildren(defs, strokes);
    if (paths.length > 0) expandBounds(bounds, strokes.getBBox(), rule * em);
    const viewport = {
      x: bounds.left, y: bounds.top,
      width: Math.max(1, bounds.right - bounds.left),
      height: Math.max(1, bounds.bottom - bounds.top),
    };
    applyMasks(defs, paths, viewport, em);
    layer.setAttribute("viewBox", [viewport.x, viewport.y, viewport.width, viewport.height].join(" "));
    Object.assign(layer.style, {
      left: `${viewport.x}px`, top: `${viewport.y}px`, width: `${viewport.width}px`, height: `${viewport.height}px`,
    });
    Object.assign(diagram.style, {
      paddingLeft: `${-bounds.left}px`, paddingTop: `${-bounds.top}px`,
      paddingRight: `${bounds.right - origin.width}px`, paddingBottom: `${bounds.bottom - origin.height}px`,
    });
    diagram.dataset.tikzcdDrawn = "";
  }

  function drawTikzcd(root = document) {
    if (root.matches?.(diagramSelector)) drawDiagram(root);
    root.querySelectorAll(diagramSelector).forEach(drawDiagram);
  }

  const pending = new Set();
  let frame;
  function scheduleDraw(diagram) {
    pending.add(diagram);
    if (frame !== undefined) return;
    frame = requestAnimationFrame(() => {
      frame = undefined;
      for (const diagram of pending) {
        if (diagram.isConnected) drawDiagram(diagram);
      }
      pending.clear();
    });
  }

  const observedGrids = new Set();
  const resizeObserver = new ResizeObserver(entries => {
    for (const { target } of entries) {
      const diagram = target.closest(diagramSelector);
      if (diagram) scheduleDraw(diagram);
    }
  });

  function observeDiagrams() {
    for (const grid of observedGrids) {
      if (grid.isConnected) continue;
      resizeObserver.unobserve(grid);
      observedGrids.delete(grid);
    }
    for (const diagram of document.querySelectorAll(diagramSelector)) {
      const grid = diagram.querySelector(".tikzcd-grid");
      if (observedGrids.has(grid)) continue;
      // Pinboard copies include the old SVG and its mask IDs, even if the copy is hidden.
      if (diagram.hasAttribute("data-tikzcd-drawn")) {
        diagram.querySelector(".tikzcd-arrows").replaceChildren();
        delete diagram.dataset.tikzcdDrawn;
      }
      // The grid's size excludes the padding that drawing adds to the diagram.
      observedGrids.add(grid);
      resizeObserver.observe(grid);
      scheduleDraw(diagram);
    }
  }

  function hasGrid(node) {
    return node.matches?.(".tikzcd-grid") || node.querySelector?.(".tikzcd-grid");
  }

  const mutationObserver = new MutationObserver(records => {
    // Drawing only replaces SVG children and sets attributes outside the filter.
    if (records.some(record => record.type === "childList" &&
        [...record.addedNodes, ...record.removedNodes].some(hasGrid))) {
      observeDiagrams();
    }
    for (const record of records) {
      if (record.type === "attributes") record.target.querySelectorAll(diagramSelector).forEach(scheduleDraw);
    }
  });

  function scheduleAll() {
    document.querySelectorAll(diagramSelector).forEach(scheduleDraw);
  }

  window.drawTikzcd = drawTikzcd;
  window.addEventListener("resize", scheduleAll);
  window.addEventListener("beforeprint", () => {
    observeDiagrams();
    drawTikzcd();
  });
  mutationObserver.observe(document.documentElement, {
    childList: true, subtree: true, attributes: true, attributeFilter: ["hidden", "open"],
  });
  observeDiagrams();
  document.fonts?.ready.then(scheduleAll);
})();
