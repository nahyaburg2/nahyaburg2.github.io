
(function () {
  "use strict";

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------- Toast ---------- */
  var toastEl = $("#toast");
  var toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("show");
    }, 2200);
  }

  /* ---------- 移动端导航折叠 ---------- */
  var navToggle = $("#navToggle");
  var siteNav = $("#siteNav");
  if (navToggle && siteNav) {
    navToggle.addEventListener("click", function () {
      var isOpen = siteNav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });
    $$("#siteNav a").forEach(function (link) {
      link.addEventListener("click", function () {
        if (window.matchMedia("(max-width: 899px)").matches) {
          siteNav.classList.remove("open");
          navToggle.setAttribute("aria-expanded", "false");
        }
      });
    });
  }

  /* ---------- 门店搜索 + 标签筛选 ---------- */
  var storeCards = $$("#storeList .store");
  var searchInput = $("#storeSearch");
  var chips = $$(".chip");
  var resultNote = $("#resultNote");
  var emptyState = $("#emptyState");
  var activeFilter = "全部";

  function applyFilter() {
    var kw = (searchInput ? searchInput.value : "").trim().toLowerCase();
    var shown = 0;
    storeCards.forEach(function (card) {
      var city = (card.getAttribute("data-city") || "").toLowerCase();
      var tags = (card.getAttribute("data-tags") || "").toLowerCase();
      var text = (card.textContent || "").toLowerCase();
      var matchFilter = (activeFilter === "全部") || tags.indexOf(activeFilter.toLowerCase()) > -1;
      var matchKw = kw === "" || city.indexOf(kw) > -1 || text.indexOf(kw) > -1;
      var visible = matchFilter && matchKw;
      card.style.display = visible ? "" : "none";
      if (visible) shown++;
    });
    if (resultNote) {
      resultNote.textContent = "共 " + shown + " 家六九堂门店" + (kw ? "（关键词：" + kw + "）" : "");
    }
    if (emptyState) emptyState.hidden = shown !== 0;
  }

  if (searchInput) {
    searchInput.addEventListener("input", applyFilter);
  }
  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      chips.forEach(function (c) { c.setAttribute("aria-pressed", "false"); });
      chip.setAttribute("aria-pressed", "true");
      activeFilter = chip.getAttribute("data-filter") || "全部";
      applyFilter();
    });
  });

  /* ---------- 点赞 / 收藏 / 复制 ---------- */
  $$("[data-like]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var countEl = $(".count", btn);
      if (!countEl) return;
      var current = parseInt(countEl.textContent, 10) || 0;
      var liked = btn.getAttribute("data-liked") === "true";
      if (liked) {
        countEl.textContent = String(Math.max(0, current - 1));
        btn.setAttribute("data-liked", "false");
        btn.setAttribute("data-active", "false");
        showToast("已取消点赞");
      } else {
        countEl.textContent = String(current + 1);
        btn.setAttribute("data-liked", "true");
        btn.setAttribute("data-active", "true");
        showToast("感谢点赞，已记录");
      }
    });
  });

  $$("[data-fav]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var on = btn.getAttribute("data-active") !== "true";
      btn.setAttribute("data-active", on ? "true" : "false");
      btn.textContent = on ? "已收藏门店" : "收藏门店";
      showToast(on ? "已加入收藏，便于下次查看" : "已取消收藏");
    });
  });

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast("已复制：" + text);
      }).catch(function () {
        fallbackCopy(text);
      });
    } else {
      fallbackCopy(text);
    }
  }
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); showToast("已复制：" + text); }
    catch (e) { showToast("复制失败，请手动选择文本"); }
    document.body.removeChild(ta);
  }

  $$("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var val = btn.getAttribute("data-copy");
      if (!val) {
        var card = btn.closest(".store");
        var meta = card ? $(".meta", card) : null;
        val = meta ? meta.textContent.replace(/\s+/g, " ").trim() : "六九堂六九堂";
      }
      copyText(val);
      showToast("已复制：六九堂门店信息");
    });
  });

  /* ---------- FAQ 展开折叠 ---------- */
  $$(".faq-q").forEach(function (q) {
    q.addEventListener("click", function () {
      var expanded = q.getAttribute("aria-expanded") === "true";
      var panel = q.nextElementSibling;
      q.setAttribute("aria-expanded", expanded ? "false" : "true");
      if (panel) {
        panel.classList.toggle("open", !expanded);
      }
    });
  });

  /* ---------- 预约弹窗 ---------- */
  var modal = $("#bookingModal");
  var lastFocused = null;

  function openModal() {
    if (!modal) return;
    lastFocused = document.activeElement;
    modal.classList.add("open");
    var first = $("#bCity", modal);
    if (first) first.focus();
  }
  function closeModal() {
    if (!modal) return;
    modal.classList.remove("open");
    if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
  }

  $$("[data-open-modal='booking']").forEach(function (el) {
    el.addEventListener("click", function (e) {
      e.preventDefault();
      openModal();
    });
  });

  $$("[data-close-modal]").forEach(function (btn) {
    btn.addEventListener("click", closeModal);
  });

  if (modal) {
    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeModal();
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && modal && modal.classList.contains("open")) {
      closeModal();
    }
  });

  var bookingForm = $("#bookingForm");
  if (bookingForm) {
    bookingForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var city = $("#bCity").value.trim();
      var date = $("#bDate").value.trim();
      if (!city) {
        showToast("请填写所在城市");
        $("#bCity").focus();
        return;
      }
      if (!date) {
        showToast("请选择期望日期");
        $("#bDate").focus();
        return;
      }
      closeModal();
      showToast("预约信息已提交，六九堂门店将与你确认");
      bookingForm.reset();
    });
  }

  /* ---------- 回到顶部 ---------- */
  var toTop = $("#toTop");
  if (toTop) {
    var onScroll = function () {
      if (window.scrollY > 420) toTop.classList.add("show");
      else toTop.classList.remove("show");
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
})();
