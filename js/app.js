/* ============================================================
   app.js — 入口、hash 路由、导航高亮、初始化
   ============================================================ */
(function () {
  "use strict";

  var app = document.getElementById("app");
  var K = window.K32;
  var currentDestroy = null;   // 当前视图的清理函数

  /* ---------- 路由解析 ---------- */
  function parseHash() {
    var h = location.hash.replace(/^#\/?/, ""); // e.g. "part/3" "method" "meditate" ""
    var parts = h.split("/").filter(Boolean);
    return { path: parts[0] || "", args: parts.slice(1) };
  }

  /* ---------- 导航高亮 ---------- */
  function updateNav(path) {
    var links = document.querySelectorAll(".main-nav a");
    var target = path === "" ? "home" : path;
    links.forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("data-nav") === target);
    });
  }

  /* ---------- 渲染分发 ---------- */
  function route() {
    // 清理上一视图
    if (currentDestroy) { try { currentDestroy(); } catch (e) {} currentDestroy = null; }

    var r = parseHash();
    updateNav(r.path);
    app.innerHTML = "";

    try {
      switch (r.path) {
        case "":
          K.views.overview(app);
          break;
        case "part":
          var id = parseInt(r.args[0], 10);
          if (id) K.views.part(app, id);
          else { K.views.overview(app); }
          break;
        case "method":
          K.views.method(app);
          break;
        case "meditate":
          K.meditation.render(app);
          currentDestroy = K.meditation.render.destroy;
          break;
        default:
          app.appendChild(notFound());
      }
    } catch (e) {
      console.error("路由渲染出错:", e);
      app.innerHTML = '<p class="loading">渲染出错：' + (e && e.message ? e.message : e) + "</p>";
    }
  }

  function notFound() {
    var p = document.createElement("div");
    p.className = "view";
    p.innerHTML = '<p>页面未找到。</p><a class="btn" href="#/">返回总览</a>';
    return p;
  }

  /* ---------- 启动 ---------- */
  window.addEventListener("hashchange", route);

  // 键盘：左右切换（详情页）
  document.addEventListener("keydown", function (e) {
    if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    var r = parseHash();
    if (r.path !== "part") return;
    var id = parseInt(r.args[0], 10);
    if (e.key === "ArrowLeft" && id > 1) { location.hash = "#/part/" + (id - 1); }
    else if (e.key === "ArrowRight" && id < 32) { location.hash = "#/part/" + (id + 1); }
  });

  // 初始化
  if (!location.hash) location.hash = "#/";
  else route();
})();
