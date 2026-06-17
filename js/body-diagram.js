/* ============================================================
   body-diagram.js — 全身示意图 SVG 生成 + 分层高亮交互
   viewBox 0 0 300 760，简化几何人体正视图
   挂载到 window.K32.diagram
   ============================================================ */
(function (global) {
  "use strict";

  var PARTS = global.K32.PARTS;

  /* ---------- 人体轮廓 path（正视图，简约禅意线描） ----------
   * 中线 x=150；头部、躯干、四肢用闭合 path
   */
  var OUTLINE = {
    head:    "M150,40 a32,36 0 1 0 0.1,0 Z",
    neck:    "M134,108 L166,108 L168,128 L132,128 Z",
    torso:   "M120,128 C96,132 92,150 96,180 L100,260 C100,300 104,330 112,360 L188,360 C196,330 200,300 200,260 L204,180 C208,150 204,132 180,128 Z",
    armL:    "M96,150 C84,156 76,176 74,210 L72,290 C72,320 70,345 70,378 L84,378 C86,345 88,320 90,290 L94,210 C96,184 98,168 104,156 Z",
    armR:    "M204,150 C216,156 224,176 226,210 L228,290 C228,320 230,345 230,378 L216,378 C214,345 212,320 210,290 L206,210 C204,184 202,168 196,156 Z",
    handL:   "M68,378 L86,378 C88,395 86,415 80,432 L74,432 C68,415 66,395 68,378 Z",
    handR:   "M214,378 L232,378 C234,395 232,415 226,432 L220,432 C214,415 212,395 214,378 Z",
    hip:     "M112,360 L188,360 C196,388 198,410 196,440 L104,440 C102,410 104,388 112,360 Z",
    legL:    "M104,440 L150,440 C150,440 148,470 146,500 L142,580 C140,620 138,650 134,685 L116,685 C112,650 110,620 108,580 L106,500 C106,478 104,458 104,440 Z",
    legR:    "M150,440 L196,440 C196,440 194,470 192,500 L194,580 C196,620 198,650 202,685 L184,685 C188,650 190,620 192,580 L188,500 C188,478 190,458 196,440 Z",
    footL:   "M116,685 L134,685 C140,700 142,715 138,728 L112,728 C108,715 110,700 116,685 Z",
    footR:   "M184,685 L202,685 C208,700 210,715 206,728 L180,728 C176,715 178,700 184,685 Z"
  };

  /* ---------- 各身分部位图层 path ----------
   * key = regionId（与 data.js 一致）
   * 每项: { d: path数据, type: 'fill'|'stroke'|'dot', r?: 圆点半径 }
   */
  var REGIONS = {
    // 第一组 皮肤及附属物
    "hair":            { type: "fill", d: "M150,8 C128,8 112,24 110,46 C120,34 134,28 150,28 C166,28 180,34 190,46 C188,24 172,8 150,8 Z" },
    "body-hair":       { type: "dot", dots: [[110,180],[195,185],[120,260],[185,265],[120,440],[182,440],[120,540],[182,540]], r: 1.4 },
    "nails":           { type: "dot", dots: [[70,426],[74,430],[78,432],[82,430],[86,426], [214,426],[218,430],[222,432],[226,430],[230,426]], r: 2.2 },
    "teeth":           { type: "fill", d: "M138,86 L162,86 L160,100 L140,100 Z" },
    "skin":            { type: "fill", d: "M150,6 C100,6 78,40 80,90 L74,210 L68,378 L82,432 L104,440 L108,500 L116,685 L138,728 L162,728 L184,685 L192,500 L196,440 L218,432 L232,378 L226,210 L220,90 C222,40 200,6 150,6 Z" },

    // 第二组 肌肉结缔
    "muscle":          { type: "fill", d: "M120,140 L180,140 L182,260 C182,300 178,330 172,355 L128,355 C122,330 118,300 118,260 Z" },
    "tendons":         { type: "stroke", d: "M150,140 L150,355 M150,360 L150,440 M150,440 L150,685 M74,210 L72,378 M226,210 L228,378" },
    "bones":           { type: "stroke", d: "M150,40 L150,360 M150,360 L120,440 M150,360 L180,440 M150,140 L100,200 L74,378 M150,140 L200,200 L226,378 M120,440 L130,685 M180,440 L170,685" },
    "marrow":          { type: "dot", dots: [[150,250],[150,500],[128,600],[172,600]], r: 2.6 },
    "kidneys":         { type: "fill", d: "M122,300 C112,300 108,312 112,324 C116,332 124,332 128,324 C130,314 128,304 122,300 Z M178,300 C188,300 192,312 188,324 C184,332 176,332 172,324 C170,314 172,304 178,300 Z" },

    // 第三组 内脏
    "heart":           { type: "fill", d: "M138,178 C128,178 122,190 126,206 C130,220 144,228 150,236 C156,228 170,220 174,206 C178,190 172,178 162,178 C156,178 153,184 150,190 C147,184 144,178 138,178 Z" },
    "liver":           { type: "fill", d: "M150,250 C150,250 175,248 188,256 C196,262 196,278 188,284 C176,290 158,286 150,280 C142,286 124,290 112,284 C104,278 104,262 112,256 C125,248 150,250 150,250 Z" },
    "pleura":          { type: "stroke", d: "M118,160 C108,170 104,200 110,240 M182,160 C192,170 196,200 190,240" },
    "spleen":          { type: "fill", d: "M104,252 C96,256 96,272 104,278 C114,282 122,276 120,266 C118,256 112,250 104,252 Z" },
    "lungs":           { type: "fill", d: "M118,158 C106,166 102,196 110,236 C116,242 124,240 126,232 C122,200 124,176 130,166 C126,160 122,158 118,158 Z M182,158 C194,166 198,196 190,236 C184,242 176,240 174,232 C178,200 176,176 170,166 C174,160 178,158 182,158 Z" },

    // 第四组 消化排泄
    "intestine":       { type: "stroke", d: "M120,400 C160,400 180,395 180,420 C180,440 140,440 130,425 C124,415 140,408 160,415" },
    "mesentery":       { type: "stroke", d: "M150,392 L120,420 M150,392 L180,420 M150,392 L140,430 M150,392 L160,430" },
    "stomach-content": { type: "fill", d: "M138,296 C130,300 128,316 138,322 C150,326 162,322 168,316 C172,308 166,298 156,296 C150,295 144,295 138,296 Z" },
    "feces":           { type: "fill", d: "M134,425 C128,428 128,438 136,440 C146,442 152,432 148,425 C144,420 138,422 134,425 Z" },
    "brain":           { type: "fill", d: "M132,52 C126,58 126,72 134,80 C140,84 160,84 166,80 C174,72 174,58 168,52 C160,48 140,48 132,52 Z" },

    // 第五组 体液（一）
    "bile":            { type: "dot", dots: [[178,268],[176,276],[182,274]], r: 2.4 },
    "phlegm":          { type: "dot", dots: [[142,118],[158,118],[150,124]], r: 2.2 },
    "pus":             { type: "dot", dots: [[100,200],[200,200],[110,300],[190,300]], r: 2.0 },
    "blood":           { type: "stroke", d: "M150,40 L150,360 M150,360 L130,685 M150,360 L170,685 M150,140 L74,378 M150,140 L226,378" },
    "sweat":           { type: "dot", dots: [[92,200],[208,200],[86,300],[214,300],[100,440],[200,440]], r: 1.6 },

    // 第六组 体液（二）
    "fat":             { type: "fill", d: "M104,180 C100,210 100,250 104,290 L196,290 C200,250 200,210 196,180 Z", opacity: 0.35 },
    "tears":           { type: "dot", dots: [[136,56],[164,56]], r: 2.0 },
    "lymph":           { type: "dot", dots: [[108,250],[192,250],[110,330],[190,330]], r: 1.8 },
    "saliva":          { type: "dot", dots: [[146,104],[154,104]], r: 2.0 },
    "mucus":           { type: "dot", dots: [[150,60]], r: 2.4 },

    // 第七组 关节排泄
    "synovia":         { type: "dot", dots: [[150,360],[74,378],[226,378],[120,440],[180,440],[150,500],[150,685]], r: 2.4 },
    "urine":           { type: "fill", d: "M138,420 C132,424 134,440 146,442 C158,440 160,424 154,420 C150,416 142,416 138,420 Z" }
  };

  /* ---------- 工具 ---------- */
  function el(tag, attrs, children) {
    var node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    if (attrs) for (var k in attrs) node.setAttribute(k, attrs[k]);
    if (children) children.forEach(function (c) { node.appendChild(c); });
    return node;
  }
  function svgEl(tag) {
    return function (attrs, children) { return el(tag, attrs, children); };
  }
  var G = svgEl("g"), PATH = svgEl("path"), CIRCLE = svgEl("circle");

  /* 构造一个部位的图形节点 */
  function buildRegion(part) {
    var reg = REGIONS[part.regionId];
    if (!reg) return null;
    var g = G({
      "data-part-id": part.id,
      "data-region": part.regionId,
      "class": "part-region group-" + part.group,
      "data-group": part.group
    });
    var fill = "var(--g" + part.group + ")";
    var commonStroke = { stroke: fill, "stroke-width": 3.2, fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" };

    if (reg.type === "fill") {
      g.appendChild(PATH(Object.assign({ fill: fill }, commonStroke, {
        d: reg.d, "stroke-width": 1.2, opacity: reg.opacity || 1
      })));
    } else if (reg.type === "stroke") {
      g.appendChild(PATH(Object.assign(commonStroke, { d: reg.d, "stroke-width": 3 })));
    } else if (reg.type === "dot") {
      var r = reg.r || 2.5;
      reg.dots.forEach(function (p) {
        g.appendChild(CIRCLE({ cx: p[0], cy: p[1], r: r, fill: fill }));
      });
    }
    return g;
  }

  /* ---------- 生成完整 SVG 字符串/节点 ---------- */
  function buildSVG(opts) {
    opts = opts || {};
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 300 740");
    svg.setAttribute("class", "body-diagram" + (opts.bare ? " bare" : ""));
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "人体三十二身分示意图");

    // 渐变（必须用 SVG 命名空间构造，innerHTML 会落到 HTML 命名空间）
    var defs = el("defs");
    var grad = el("radialGradient", { id: "bodyGlow", cx: "50%", cy: "40%", r: "65%" });
    grad.appendChild(el("stop", { offset: "0%", "stop-color": "#fbf8f0" }));
    grad.appendChild(el("stop", { offset: "100%", "stop-color": "#efe9da" }));
    defs.appendChild(grad);
    svg.appendChild(defs);

    // 背板
    svg.appendChild(PATH({
      d: "M150,6 C100,6 78,40 80,90 L74,210 L68,378 L82,432 L104,440 L108,500 L116,685 L138,728 L162,728 L184,685 L192,500 L196,440 L218,432 L232,378 L226,210 L220,90 C222,40 200,6 150,6 Z",
      fill: "url(#bodyGlow)", stroke: "var(--line)", "stroke-width": 1, class: "body-base"
    }));

    // 轮廓参考线（淡）
    var outlineG = G({ class: "outline-ref", opacity: 0.18 });
    for (var k in OUTLINE) {
      outlineG.appendChild(PATH({ d: OUTLINE[k], fill: "none", stroke: "var(--ink-3)", "stroke-width": 1 }));
    }
    svg.appendChild(outlineG);

    // 中心线（禅意装饰）
    svg.appendChild(PATH({ d: "M150,40 L150,360", fill: "none", stroke: "var(--line)", "stroke-width": 1, "stroke-dasharray": "3 5", opacity: 0.5 }));
    // 脐线（方位分界，上方/下方）
    svg.appendChild(PATH({ d: "M96,380 L204,380", fill: "none", stroke: "var(--gold)", "stroke-width": 1, "stroke-dasharray": "4 4", opacity: 0.45 }));
    var label = el("text", { x: 210, y: 384, fill: "var(--ink-3)", "font-size": 9 });
    label.textContent = "脐";
    svg.appendChild(label);

    // 全部部位图层
    var regionsG = G({ class: "regions-layer" });
    PARTS.forEach(function (part) {
      var node = buildRegion(part);
      if (node) regionsG.appendChild(node);
    });
    svg.appendChild(regionsG);

    return svg;
  }

  /* ---------- 高亮控制 ----------
   * state: 选中的 partId / null；activeGroup: 仅显示某组 / null(全部)
   */
  function applyHighlight(svg, partId, activeGroup) {
    var regions = svg.querySelectorAll(".part-region");
    regions.forEach(function (g) {
      var id = parseInt(g.getAttribute("data-part-id"), 10);
      var grp = parseInt(g.getAttribute("data-group"), 10);
      g.classList.remove("active", "dim", "hidden");

      if (activeGroup && grp !== activeGroup) {
        g.classList.add("hidden");
        return;
      }
      if (partId != null) {
        if (id === partId) g.classList.add("active");
        else g.classList.add("dim");
      }
    });
  }

  /* ---------- 绑定交互（点击部位回调） ---------- */
  function bindInteractions(svg, onSelect) {
    var regions = svg.querySelectorAll(".part-region");
    regions.forEach(function (g) {
      g.style.cursor = "pointer";
      g.setAttribute("tabindex", "0");
      g.setAttribute("role", "button");
      var id = parseInt(g.getAttribute("data-part-id"), 10);
      var part = global.K32.partById(id);
      g.setAttribute("aria-label", part ? part.name : "");
      var handler = function (e) {
        e.stopPropagation();
        if (onSelect) onSelect(id);
      };
      g.addEventListener("click", handler);
      g.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); handler(e); }
      });
    });
  }

  /* 单独提取某部位的放大示意 SVG（详情页用） */
  function buildPartSVG(part) {
    var reg = REGIONS[part.regionId];
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 300 200");
    svg.setAttribute("class", "body-diagram part-only");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", part.name + " 示意图");
    var fill = "var(--g" + part.group + ")";

    // 定位到 viewBox 中心的大致区域
    var placeholder = el("rect", { x: 0, y: 0, width: 300, height: 200, fill: "var(--surface)" });
    svg.appendChild(placeholder);

    var label = el("text", { x: 150, y: 30, "text-anchor": "middle", fill: "var(--ink-3)", "font-size": 12 });
    label.textContent = "示意（非解剖精度）";
    svg.appendChild(label);

    var g = buildRegion(part);
    if (!g) return svg;

    // 用 transform 居中放大
    var reg2 = REGIONS[part.regionId];
    var cx = 150, cy = 100, scale = 2.2, tx = 0, ty = 0;
    // 简单估算中心：取第一个点
    if (reg2.type === "dot" && reg2.dots && reg2.dots.length) {
      cx = reg2.dots[0][0]; cy = reg2.dots[0][1];
      tx = (150 - cx * scale); ty = (100 - cy * scale);
    } else {
      cx = 150; cy = 300;
      tx = (150 - cx * scale); ty = (110 - cy * scale);
    }
    g.setAttribute("transform", "translate(" + tx + "," + ty + ") scale(" + scale + ")");
    g.removeAttribute("data-part-id");
    svg.appendChild(g);

    var name = el("text", { x: 150, y: 180, "text-anchor": "middle", fill: "var(--ink)", "font-size": 18, "font-family": "var(--font-serif)" });
    name.textContent = part.name;
    svg.appendChild(name);

    return svg;
  }

  global.K32.diagram = {
    buildSVG: buildSVG,
    buildPartSVG: buildPartSVG,
    applyHighlight: applyHighlight,
    bindInteractions: bindInteractions,
    REGIONS: REGIONS
  };
})(window);
