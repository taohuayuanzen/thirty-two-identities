/* ============================================================
   store.js — 极简状态管理 + localStorage 持久化
   管理学习进度、禅修进度
   挂载到 window.K32.store
   ============================================================ */
(function (global) {
  "use strict";

  var KEY = "k32_state_v1";
  var listeners = [];
  var state = load();

  function defaultState() {
    return {
      learned: {},        // { partId: true } 已学习/已掌握
      meditate: {
        mode: "forward",  // forward | reverse | group
        pace: 8,          // 每个身分停留秒数
        index: 0,         // 上次练习到序列第几项
        lastRun: null     // 时间戳
      }
    };
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return defaultState();
      var parsed = JSON.parse(raw);
      var base = defaultState();
      return {
        learned: parsed.learned || base.learned,
        meditate: Object.assign(base.meditate, parsed.meditate || {})
      };
    } catch (e) {
      return defaultState();
    }
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) { /* 隐私模式可能失败，忽略 */ }
    notify();
  }

  function notify() {
    for (var i = 0; i < listeners.length; i++) {
      try { listeners[i](state); } catch (e) {}
    }
  }

  var store = {
    get: function () { return state; },

    subscribe: function (fn) {
      listeners.push(fn);
      return function () {
        var i = listeners.indexOf(fn);
        if (i >= 0) listeners.splice(i, 1);
      };
    },

    /* —— 学习进度 —— */
    isLearned: function (id) { return !!state.learned[id]; },
    toggleLearned: function (id) {
      if (state.learned[id]) delete state.learned[id];
      else state.learned[id] = true;
      save();
    },
    markLearned: function (id, val) {
      if (val) state.learned[id] = true;
      else delete state.learned[id];
      save();
    },
    learnedCount: function () { return Object.keys(state.learned).length; },

    /* —— 禅修进度 —— */
    getMeditate: function () { return state.meditate; },
    setMeditate: function (patch) {
      state.meditate = Object.assign({}, state.meditate, patch);
      save();
    },

    reset: function () {
      state = defaultState();
      save();
    }
  };

  global.K32 = global.K32 || {};
  global.K32.store = store;
})(window);
