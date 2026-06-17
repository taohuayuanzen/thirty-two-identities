/* ============================================================
   views.js — 总览 / 详情 / 方法 三个视图的渲染
   挂载到 window.K32.views，每个函数返回 DOM 节点或注入容器
   禅修视图由 meditation.js 处理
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
    if (children) appendAll(n, children);
    return n;
  }
  function appendAll(parent, list) {
    if (list == null) return;
    if (!Array.isArray(list)) list = [list];
    list.forEach(function (c) {
      if (c == null) return;
      parent.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    });
  }
  function groupColorVar(gid) { return "var(--g" + gid + ")"; }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ============================ 总览视图 ============================ */
  function renderOverview(container) {
    container.innerHTML = "";
    var learned = store.learnedCount();

    /* 打字机效果：逐字显示经文 */
    var suttaEl = el("p", { class: "sutta" });
    var suttaText = K.SUTTA_TEXT;
    var charIdx = 0;
    var typeTimer = null;

    function typeNext() {
      if (charIdx < suttaText.length) {
        suttaEl.textContent += suttaText.charAt(charIdx);
        charIdx++;
        typeTimer = setTimeout(typeNext, 40 + Math.random() * 30);
      }
    }
    // 页面可见时才打字
    if (document.hidden) {
      suttaEl.textContent = suttaText; // 不可见时直接填充
    } else {
      typeTimer = setTimeout(typeNext, 600); // 稍等片刻再开始
    }

    var hero = el("section", { class: "hero view" }, [
      el("h1", { text: "三 十 二 身 分" }),
      el("div", { class: "hero-sub", text: "KĀYAGATĀSATI · 身 至 念" }),
      suttaEl,
      el("div", { class: "progress-bar-wrap" }, [
        el("div", { class: "progress-bar" }, [
          el("span", { style: "width:" + (learned / 32 * 100) + "%" })
        ]),
        el("div", { class: "progress-label", text: "已学习 " + learned + " / 32 身分" })
      ])
    ]);

    var layout = el("div", { class: "overview-layout view" });
    var activeGroup = null;   // null = 全部
    var activePart = null;

    // 左侧：图
    var diagramWrap = el("div", { class: "diagram-wrap" });
    var svg = diagram.buildSVG();
    var filters = el("div", { class: "group-filters" });

    function rebuildFilters() {
      filters.innerHTML = "";
      var allBtn = el("button", {
        class: "group-filter" + (activeGroup === null ? " active" : ""),
        onclick: function () { activeGroup = null; refresh(); }
      }, [el("span", { class: "swatch", style: "background:var(--ink-2)" }), "全部"]);
      filters.appendChild(allBtn);
      GROUPS.forEach(function (g) {
        filters.appendChild(el("button", {
          class: "group-filter" + (activeGroup === g.id ? " active" : ""),
          style: "--swatch:" + groupColorVar(g.id),
          onclick: function () { activeGroup = g.id; refresh(); }
        }, [
          el("span", { class: "swatch" }),
          g.name
        ]));
      });
    }

    diagramWrap.appendChild(el("div", { class: "diagram-title", text: "点击部位查看详情" }));
    diagramWrap.appendChild(svg);
    diagramWrap.appendChild(filters);
    diagramWrap.appendChild(el("div", { class: "diagram-hint", text: "虚线为脐之分界，上方/下方" }));

    diagram.bindInteractions(svg, function (id) {
      location.hash = "#/part/" + id;
    });
    // SVG 区域 hover 时反向高亮列表卡片
    svg.querySelectorAll(".part-region").forEach(function (rg) {
      rg.addEventListener("mouseenter", function () {
        activePart = parseInt(rg.getAttribute("data-part-id"), 10);
        syncHighlight();
      });
    });

    // 右侧：列表
    var listWrap = el("div", { class: "parts-list" });

    // 轻量更新：仅同步 SVG 高亮 + 卡片 active 状态（不重建 DOM）
    function syncHighlight() {
      diagram.applyHighlight(svg, activePart, activeGroup);
      var cards = listWrap.querySelectorAll(".part-card");
      cards.forEach(function (c) {
        c.classList.toggle("active", parseInt(c.getAttribute("data-id"), 10) === activePart);
      });
    }

    function refresh() {
      rebuildFilters();
      diagram.applyHighlight(svg, activePart, activeGroup);
      listWrap.innerHTML = "";
      var groupsToShow = activeGroup ? [K.groupById(activeGroup)] : GROUPS;
      groupsToShow.forEach(function (g) {
        var parts = K.partsByGroup(g.id);
        var grid = el("div", { class: "parts-grid" });
        parts.forEach(function (p) {
          var card = el("div", {
            class: "part-card",
            "data-id": p.id,
            style: "--gline:" + groupColorVar(p.group),
            onclick: function () { location.hash = "#/part/" + p.id; },
            onmouseenter: function () { activePart = p.id; syncHighlight(); }
          }, [
            el("span", { class: "pnum", text: String(p.id).padStart(2, "0") }),
            el("div", { class: "pname", text: p.name }),
            el("div", { class: "ppali", text: p.pali }),
            store.isLearned(p.id) ? el("span", { class: "learned-mark", text: "✓" }) : null
          ]);
          grid.appendChild(card);
        });

        // 组标题 + 折叠控制
        var groupBlock = el("div", { class: "group-block" });
        var header = el("div", {
          class: "group-header collapsible",
          style: "--gline:" + groupColorVar(g.id),
          role: "button",
          tabindex: "0",
          "aria-expanded": "true"
        }, [
          el("span", { class: "g-toggle", text: "▾" }),
          el("span", { class: "gnum", text: "第" + ["一", "二", "三", "四", "五", "六", "七"][g.id - 1] + "组" }),
          el("span", { class: "gname", text: g.name }),
          el("span", { class: "grange", text: g.range })
        ]);
        // 点击折叠/展开
        var toggleCollapse = function () {
          var collapsed = grid.style.display === "none";
          grid.style.display = collapsed ? "" : "none";
          header.setAttribute("aria-expanded", String(!collapsed));
          header.querySelector(".g-toggle").textContent = collapsed ? "▾" : "▸";
        };
        header.onclick = toggleCollapse;
        header.onkeydown = function (e) {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleCollapse(); }
        };

        groupBlock.appendChild(header);
        groupBlock.appendChild(grid);
        listWrap.appendChild(groupBlock);
      });
    }

    layout.appendChild(diagramWrap);
    layout.appendChild(listWrap);

    container.appendChild(hero);
    container.appendChild(layout);
    refresh();
  }

  /* ============================ 详情视图 ============================ */
  function renderPart(container, id) {
    container.innerHTML = "";
    var part = K.partById(id);
    if (!part) {
      container.appendChild(el("div", { class: "view" }, [
        el("p", { text: "未找到该身分。" }),
        el("a", { href: "#/", class: "btn", text: "返回总览" })
      ]));
      return;
    }
    var group = K.groupById(part.group);
    var gvar = groupColorVar(part.group);

    // 滚动到顶
    window.scrollTo({ top: 0, behavior: "smooth" });

    var aside = el("div", { class: "part-detail-aside" });
    var asideWrap = el("div", { class: "diagram-wrap" });
    asideWrap.appendChild(el("div", { class: "diagram-title", text: part.name + " · " + part.pali }));
    var fullSvg = diagram.buildSVG();
    diagram.applyHighlight(fullSvg, part.id, part.group);
    asideWrap.appendChild(fullSvg);
    aside.appendChild(asideWrap);

    // 字段表
    var fields = [
      ["颜色", part.color], ["形状", part.shape],
      ["方位", part.direction], ["处所", part.location], ["界限", part.boundary]
    ];
    var fieldRows = fields.map(function (f) {
      return el("tr", {}, [el("th", { text: f[0] }), el("td", { text: f[1] })]);
    });

    // 上下导航
    var idx = PARTS.findIndex(function (p) { return p.id === part.id; });
    var prev = idx > 0 ? PARTS[idx - 1] : null;
    var next = idx < PARTS.length - 1 ? PARTS[idx + 1] : null;

    var detail = el("div", { class: "part-detail-content" }, [
      el("div", { class: "detail-header", style: "--gline:" + gvar }, [
        el("span", { class: "big-name", text: part.name }),
        el("span", { class: "big-pali", text: part.pali }),
        el("span", { class: "group-tag", text: "第" + part.id + "项 · " + group.name })
      ]),
      el("table", { class: "field-table" }, [el("tbody", {}, fieldRows)]),
      el("div", { class: "contemplation-box", style: "--gline:" + gvar }, [
        el("div", { class: "ctitle", text: "观 修 要 点" }),
        el("div", { class: "ctext", text: part.contemplation })
      ]),
      el("div", { class: "detail-actions" }, [
        el("button", {
          class: "btn " + (store.isLearned(part.id) ? "btn-primary" : ""),
          onclick: function () {
            store.toggleLearned(part.id);
            renderPart(container, id);
          }
        }, store.isLearned(part.id) ? "✓ 已掌握（取消）" : "标记为已掌握"),
        el("a", { class: "btn btn-ghost", href: "#/meditate", text: "进入禅修" })
      ]),
      el("div", { class: "pager" }, [
        prev ? el("a", { class: "prev", href: "#/part/" + prev.id }, [
          el("span", { class: "plabel", text: "上一项（以次第）" }),
          el("span", { class: "pname", text: prev.name + " · " + prev.pali })
        ]) : el("span", {}),
        next ? el("a", { class: "next", href: "#/part/" + next.id }, [
          el("span", { class: "plabel", text: "下一项（以次第）" }),
          el("span", { class: "pname", text: next.name + " · " + next.pali })
        ]) : el("span", {})
      ])
    ]);

    var grid = el("div", { class: "part-detail-grid view" }, [aside, detail]);
    container.appendChild(el("a", { href: "#/", class: "back-link btn btn-ghost", text: "← 返回总览" }));
    container.appendChild(grid);
  }

  /* ============================ 方法视图 ============================ */
  function renderMethod(container) {
    container.innerHTML = "";
    window.scrollTo({ top: 0, behavior: "smooth" });
    var M = K.METHOD;

    var stepsHtml = M.steps.map(function (s, i) {
      var items = s.items.map(function (it) {
        var parts = it.k.split(" ");
        var zh = parts[0];
        var pali = parts.length > 1 ? parts.slice(1).join(" ") : "";
        return el("li", {}, [
          el("span", { class: "skill-k", html: esc(zh) + (pali ? ' <span class="pali-tag">' + esc(pali) + "</span>" : "") }),
          el("span", { text: " — " + it.v })
        ]);
      });
      var headerChildren = [
        el("span", { class: "step-num", text: String(i + 1).padStart(2, "0") }),
        el("span", { text: s.title.replace(/^第[一二三四]步 · /, "") })
      ];
      if (s.subtitle) headerChildren.push(el("span", { class: "subtitle", text: s.subtitle }));
      return el("section", { class: "method-section" }, [
        el("h2", {}, headerChildren),
        s.desc ? el("p", { class: "section-intro", text: s.desc }) : null,
        el("ul", { class: "skill-list" }, items)
      ]);
    });

    var goalsItems = M.goals.map(function (g) {
      return el("div", { class: "kv-item" }, [
        el("div", { class: "kv-k", text: g.k }),
        el("div", { text: g.v })
      ]);
    });
    var cautionItems = M.cautions.map(function (c) {
      return el("div", { class: "kv-item", style: "border-left-color:var(--vermilion)" }, [
        el("div", { class: "kv-k", style: "color:var(--vermilion)", text: c.k }),
        el("div", { text: c.v })
      ]);
    });
    var stageItems = M.stages.map(function (s) {
      return el("div", { class: "stage-item" }, [
        el("div", { class: "sname", text: s.name }),
        el("div", { class: "muted", text: s.desc })
      ]);
    });

    var view = el("div", { class: "method-view view" }, [
      el("div", { class: "page-title-row" }, [
        el("div", {}, [
          el("h1", { text: "修习方法" }),
          el("div", { class: "subtitle", text: "依《清净道论》整理" })
        ])
      ]),
      el("div", { class: "quote", text: M.overview })
    ]);

    stepsHtml.forEach(function (s) { view.appendChild(s); });

    // 取相似相
    view.appendChild(el("section", { class: "method-section" }, [
      el("h2", {}, [el("span", { class: "step-num", text: "04" }), el("span", { text: "取相与似相" })]),
      el("div", { class: "nimitta-grid" }, [
        el("div", { class: "nimitta-card" }, [
          el("div", { class: "nname", text: M.nimitta.uggaha.name }),
          el("div", { text: M.nimitta.uggaha.desc })
        ]),
        el("div", { class: "nimitta-card" }, [
          el("div", { class: "nname", text: M.nimitta.patibhaga.name }),
          el("div", { text: M.nimitta.patibhaga.desc })
        ])
      ])
    ]));

    // 三阶段
    view.appendChild(el("section", { class: "method-section" }, [
      el("h2", {}, [el("span", { class: "step-num", text: "05" }), el("span", { text: "三修习阶段" })]),
      el("div", { class: "stages-timeline" }, stageItems)
    ]));

    // 目标
    view.appendChild(el("section", { class: "method-section" }, [
      el("h2", {}, [el("span", { class: "step-num", text: "06" }), el("span", { text: "修习目标与功德" })]),
      el("div", { class: "kv-list" }, goalsItems)
    ]));

    // 注意事项
    view.appendChild(el("section", { class: "method-section" }, [
      el("h2", { style: "border-bottom-color:var(--vermilion)" }, [
        el("span", { class: "step-num", style: "color:var(--vermilion)", text: "07" }),
        el("span", { text: "注意事项" })
      ]),
      el("div", { class: "kv-list" }, cautionItems)
    ]));

    container.appendChild(view);
  }

  global.K32.views = {
    overview: renderOverview,
    part: renderPart,
    method: renderMethod
  };
})(window);
