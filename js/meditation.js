/* ============================================================
   meditation.js — 禅修引导模式
   三种念诵：顺念(forward) / 逆念(reverse) / 分组念(group)
   挂载到 window.K32.meditation.render(container)
   ============================================================ */
(function (global) {
  "use strict";

  var K = global.K32;
  var PARTS = K.PARTS;
  var GROUPS = K.GROUPS;
  var diagram = K.diagram;
  var store = K.store;

  function el(tag, attrs, children) {
    var n = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (k === "class") n.className = attrs[k];
      else if (k === "html") n.innerHTML = attrs[k];
      else if (k === "text") n.textContent = attrs[k];
      else if (k.slice(0, 2) === "on" && typeof attrs[k] === "function") n.addEventListener(k.slice(2), attrs[k]);
      else n.setAttribute(k, attrs[k]);
    }
    if (children) {
      if (!Array.isArray(children)) children = [children];
      children.forEach(function (c) {
        if (c == null) return;
        n.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
      });
    }
    return n;
  }

  /* 根据模式生成念诵序列（PARTS 引用的数组） */
  function buildSequence(mode) {
    if (mode === "reverse") {
      return PARTS.slice().reverse();
    }
    if (mode === "group") {
      // 分组顺逆：每组先顺后逆，连缀
      var seq = [];
      GROUPS.forEach(function (g) {
        var ps = K.partsByGroup(g.id);
        ps.forEach(function (p) { seq.push(p); });
        ps.slice().reverse().forEach(function (p) { seq.push(p); });
      });
      return seq;
    }
    // forward
    return PARTS.slice();
  }

  var MODE_META = {
    forward: { icon: "↓", title: "顺念诵", desc: "发→毛→爪……→尿，依次作意" },
    reverse: { icon: "↑", title: "逆念诵", desc: "皮→齿→爪→毛→发……逆向背诵" },
    group:   { icon: "∞", title: "分组念诵", desc: "皮五种·肾五种·肺五种，各顺逆" }
  };

  var HINTS = [
    "以次第，不跳跃，如登阶梯。",
    "不过急，否则业处不明了。",
    "不过缓，则能到达终点。",
    "除去散乱，如行崖边之道。",
    "安住于所缘，了了分明。"
  ];

  function render(container) {
    container.innerHTML = "";
    var saved = store.getMeditate();
    var mode = saved.mode || "forward";
    var pace = saved.pace || 8;
    var started = false;
    var paused = false;

    var seq = buildSequence(mode);
    var index = Math.min(saved.index || 0, seq.length - 1);

    var timer = null;
    var startTs = 0;
    var rafId = null;

    /* ---------- 设置界面 ---------- */
    function showSetup() {
      var modesRow = el("div", { class: "med-modes" });
      Object.keys(MODE_META).forEach(function (m) {
        var meta = MODE_META[m];
        modesRow.appendChild(el("div", {
          class: "med-mode" + (mode === m ? " selected" : ""),
          onclick: function () { mode = m; store.setMeditate({ mode: m }); index = 0; seq = buildSequence(mode); showSetup(); }
        }, [
          el("div", { class: "mm-icon", text: meta.icon }),
          el("div", { class: "mm-title", text: meta.title }),
          el("div", { class: "mm-desc", text: meta.desc })
        ]));
      });

      var paceRow = el("div", { class: "pace-control" }, [
        el("label", { text: "每分停留" }),
        (function () {
          var input = el("input", { type: "range", min: "4", max: "16", step: "1", value: String(pace) });
          input.addEventListener("input", function () {
            pace = parseInt(input.value, 10);
            store.setMeditate({ pace: pace });
            pv.textContent = pace + " 秒";
          });
          return input;
        })(),
        pv = el("span", { class: "pace-value", text: pace + " 秒" })
      ]);

      var startBtn = el("button", { class: "btn btn-primary", style: "font-size:1.05rem;padding:10px 28px;" }, [
        el("span", { text: "开始禅修 →" })
      ]);
      startBtn.addEventListener("click", function () {
        started = true;
        showRunning();
        startTimer();
      });

      var view = el("div", { class: "med-setup view" }, [
        el("h1", { text: "禅 修 引 导" }),
        el("p", { class: "muted", text: "选择念诵方式与节奏，跟随引导依次作意三十二身分。" }),
        el("div", { class: "subtitle pali", text: "Kāyagatāsati Bhāvanā" }),
        modesRow,
        paceRow,
        startBtn,
        el("p", { class: "med-hint", text: "建议于安静处端坐，闭目随念，亦可观图助忆。" })
      ]);
      container.innerHTML = "";
      container.appendChild(view);
    }

    /* ---------- 运行界面 ---------- */
    var pv; // pace value span
    var nameEl, paliEl, ctEl, counterEl, hintEl, progressCircle, partSvgWrap;

    function showRunning() {
      var ringR = 54;                  // 小环 ~120px
      var circ = 2 * Math.PI * ringR;
      var svgNS = "http://www.w3.org/2000/svg";

      var ring = document.createElementNS(svgNS, "svg");
      ring.setAttribute("class", "med-ring");
      ring.setAttribute("viewBox", "0 0 120 120");
      var track = document.createElementNS(svgNS, "circle");
      track.setAttribute("cx", "60"); track.setAttribute("cy", "60"); track.setAttribute("r", String(ringR));
      track.setAttribute("class", "track");
      var prog = document.createElementNS(svgNS, "circle");
      prog.setAttribute("cx", "60"); prog.setAttribute("cy", "60"); prog.setAttribute("r", String(ringR));
      prog.setAttribute("class", "progress");
      prog.setAttribute("stroke-dasharray", String(circ));
      prog.setAttribute("stroke-dashoffset", String(circ));
      ring.appendChild(track); ring.appendChild(prog);
      progressCircle = prog;

      // 左侧：大幅全身图
      partSvgWrap = el("div", { class: "med-diagram-panel" });

      nameEl = el("div", { class: "med-name" });
      paliEl = el("div", { class: "med-pali" });
      ctEl = el("div", { class: "med-contemplation" });
      counterEl = el("div", { class: "med-counter" });
      hintEl = el("div", { class: "med-hint" });

      var pauseBtn = el("button", { class: "btn", text: paused ? "继续" : "暂停" });
      pauseBtn.addEventListener("click", function () {
        paused = !paused;
        pauseBtn.textContent = paused ? "继续" : "暂停";
        if (paused) stopTimer(); else startTimer();
      });
      var prevBtn = el("button", { class: "btn btn-ghost", text: "◀ 上一项" });
      prevBtn.addEventListener("click", function () { goTo(index - 1); });
      var nextBtn = el("button", { class: "btn btn-ghost", text: "下一项 ▶" });
      nextBtn.addEventListener("click", function () { goTo(index + 1); });
      var exitBtn = el("button", { class: "btn btn-ghost", text: "结束" });
      exitBtn.addEventListener("click", function () {
        stopTimer();
        store.setMeditate({ index: index, lastRun: Date.now() });
        started = false;
        showSetup();
      });

      var view = el("div", { class: "med-running view" }, [
        partSvgWrap,
        el("div", { class: "med-playback-panel" }, [
          el("div", { class: "med-ring-wrap" }, [ring]),
          counterEl,
          nameEl, paliEl, ctEl,
          el("div", { class: "med-controls" }, [prevBtn, pauseBtn, nextBtn, exitBtn]),
          hintEl
        ])
      ]);
      container.innerHTML = "";
      container.appendChild(view);
      renderCurrent();
    }

    /* ---------- 渲染当前项 ---------- */
    function renderCurrent() {
      var part = seq[index];
      if (!part) return;
      counterEl.textContent = (index + 1) + " / " + seq.length;
      nameEl.textContent = part.name;
      paliEl.textContent = part.pali;
      ctEl.textContent = part.contemplation;
      hintEl.textContent = HINTS[index % HINTS.length];

      // 部位示意：全身图 + 高亮当前身分
      partSvgWrap.innerHTML = "";
      var fsvg = diagram.buildSVG();
      fsvg.style.maxWidth = "420px";
      diagram.applyHighlight(fsvg, part.id, null);
      partSvgWrap.appendChild(fsvg);
    }

    /* ---------- 计时 ---------- */
    function startTimer() {
      stopTimer();
      startTs = performance.now();
      var circ = 2 * Math.PI * 54;
      var totalMs = pace * 1000;

      function tick(now) {
        if (paused) return;
        var elapsed = now - startTs;
        var ratio = Math.min(elapsed / totalMs, 1);
        if (progressCircle) {
          progressCircle.setAttribute("stroke-dashoffset", String(circ * (1 - ratio)));
        }
        if (ratio >= 1) {
          goTo(index + 1);
          return;
        }
        rafId = requestAnimationFrame(tick);
      }
      rafId = requestAnimationFrame(tick);
    }

    function stopTimer() {
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    }

    function goTo(i) {
      if (i < 0) i = seq.length - 1;        // 循环
      if (i >= seq.length) {
        // 完成
        stopTimer();
        store.setMeditate({ index: 0, lastRun: Date.now() });
        container.innerHTML = "";
        container.appendChild(el("div", { class: "med-setup view" }, [
          el("h1", { text: "随喜功德" }),
          el("p", { class: "muted", text: "一轮念诵已圆满。可继续下一轮，或返回总览。" }),
          el("div", { style: "display:flex;gap:12px;justify-content:center;margin-top:20px;" }, [
            (function () {
              var b = el("button", { class: "btn btn-primary", text: "再修一轮" });
              b.addEventListener("click", function () { index = 0; showRunning(); startTimer(); });
              return b;
            })(),
            el("a", { class: "btn", href: "#/", text: "返回总览" })
          ])
        ]));
        return;
      }
      index = i;
      store.setMeditate({ index: index });
      renderCurrent();
      startTimer();
    }

    // 清理：当离开禅修视图时由 app 调用
    render.destroy = function () { stopTimer(); };

    showSetup();
  }

  global.K32.meditation = { render: render };
})(window);
