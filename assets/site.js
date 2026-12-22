// Myths-V-Souls website helpers: embers + snow in the hero, picture zoom, table search, scroll effects.
document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", function () {
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Live server status pill (fed from the server's WebExport every 15 minutes)
  fetch("data/status.json", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (d) {
    if (!d || d.online == null) return;
    var site = document.querySelector(".site-header");
    if (!site) return;
    // its own line under the menu, so it never sits on top of the menu links
    var header = document.createElement("div");
    header.className = "wrap";
    header.style.cssText = "display:flex;justify-content:flex-end;min-height:0;padding:0 0 8px";
    site.appendChild(header);
    var pill = document.createElement("a");
    pill.href = "hall.html";
    pill.style.cssText = "padding:.25rem .8rem;border-radius:99px;font-size:.8rem;border:1px solid rgba(255,255,255,.2);background:rgba(0,0,0,.35)";
    var dot = d.online > 0 ? "#6fe36f" : "#e36f6f";
    pill.innerHTML = '<span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:' + dot + ';margin-right:6px"></span>' +
      (d.online > 0 ? d.online + ' online' : 'Offline') + ' &middot; ' + (d.nextLordRoom || '');
    pill.title = 'Lucky hour: ' + (d.luckyHour || '') + ' | ' + (d.derby || '') + ' | ' + (d.hunt || '');
    header.appendChild(pill);
  }).catch(function () { });

  // Fade sections in as you scroll
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !still) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("shown"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -60px 0px" });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("shown"); });
  }

  // Numbers count up when they come into view
  var nums = document.querySelectorAll("[data-count]");
  if ("IntersectionObserver" in window && !still) {
    var no = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; no.unobserve(e.target);
        var el = e.target, end = +el.dataset.count, t0 = performance.now();
        (function tick(t) {
          var k = Math.min(1, (t - t0) / 1400), v = Math.round(end * (1 - Math.pow(1 - k, 3)));
          el.textContent = v.toLocaleString("en-GB"); if (k < 1) requestAnimationFrame(tick);
        })(t0);
      });
    }, { threshold: 0.4 });
    nums.forEach(function (el) { no.observe(el); });
  }

  // Boss voices: big play buttons instead of the small built-in players
  var playing = null;
  document.querySelectorAll(".voice audio").forEach(function (au) {
    au.removeAttribute("controls"); au.preload = "auto"; au.load();
    var row = document.createElement("div"); row.className = "vplay";
    row.innerHTML = '<button type="button" aria-label="Play this voice">&#9654;</button><div class="vbar"><span></span></div><em>0:00</em>';
    au.parentNode.insertBefore(row, au.nextSibling);
    var btn = row.querySelector("button"), fill = row.querySelector(".vbar span"), time = row.querySelector("em");
    function fmt(t) { t = Math.max(0, Math.round(t || 0)); return Math.floor(t / 60) + ":" + ("0" + t % 60).slice(-2); }
    au.addEventListener("loadedmetadata", function () { time.textContent = fmt(au.duration); });
    au.addEventListener("timeupdate", function () { fill.style.width = (au.duration ? au.currentTime / au.duration * 100 : 0) + "%"; });
    au.addEventListener("play", function () { row.classList.add("on"); btn.innerHTML = "&#10074;&#10074;"; });
    function stop() { row.classList.remove("on"); btn.innerHTML = "&#9654;"; }
    au.addEventListener("pause", stop);
    au.addEventListener("ended", function () { stop(); fill.style.width = "0%"; au.currentTime = 0; });
    au.addEventListener("error", function () { time.innerHTML = '<a href="' + au.getAttribute("src") + '" target="_blank" rel="noopener">open sound</a>'; });
    btn.addEventListener("click", function () {
      if (!au.paused) { au.pause(); return; }
      if (playing && playing !== au) playing.pause();
      playing = au; au.volume = 1;
      var p = au.play();
      if (p && p.catch) p.catch(function () { au.load(); au.play().catch(function () { time.innerHTML = '<a href="' + au.getAttribute("src") + '" target="_blank" rel="noopener">open sound</a>'; }); });
    });
  });

  // Back to top button
  var top = document.createElement("button");
  top.className = "to-top"; top.type = "button"; top.setAttribute("aria-label", "Back to top"); top.innerHTML = "&#8593;";
  top.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" }); });
  document.body.appendChild(top);
  window.addEventListener("scroll", function () { top.classList.toggle("show", window.scrollY > 600); }, { passive: true });

  // Picture zoom (gallery links and feature pictures)
  var box = document.createElement("div");
  box.className = "lightbox"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Picture");
  box.innerHTML = '<img alt=""><p></p>';
  document.body.appendChild(box);
  var bigImg = box.querySelector("img"), cap = box.querySelector("p");
  function openBox(src, text) { bigImg.src = src; bigImg.alt = text || ""; cap.textContent = text || ""; box.classList.add("open"); }
  function closeBox() { box.classList.remove("open"); bigImg.src = ""; }
  box.addEventListener("click", closeBox);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeBox(); });
  document.querySelectorAll(".gallery a").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      var fig = a.closest("figure"), c = fig && fig.querySelector("figcaption");
      openBox(a.getAttribute("href"), c ? c.textContent : "");
    });
  });
  document.querySelectorAll(".feature-pic img").forEach(function (img) {
    img.addEventListener("click", function () { openBox(img.currentSrc || img.src, img.alt); });
  });

  // Search box for tables
  document.querySelectorAll("input.filter[data-table]").forEach(function (input) {
    var rows = document.querySelectorAll("#" + input.dataset.table + " tbody tr");
    input.addEventListener("input", function () {
      var q = input.value.trim().toLowerCase();
      rows.forEach(function (r) { r.style.display = !q || r.textContent.toLowerCase().indexOf(q) >= 0 ? "" : "none"; });
    });
  });

  // Embers (left, fire) and snow (right, ice) in the hero
  var canvas = document.querySelector(".hero canvas");
  if (!canvas || still) return;
  var ctx = canvas.getContext("2d"), parts = [], w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
  function size() { w = canvas.clientWidth; h = canvas.clientHeight; canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function make(fresh) {
    var fire = Math.random() < 0.5;
    return {
      fire: fire,
      x: fire ? Math.random() * w * 0.55 : w * 0.45 + Math.random() * w * 0.55,
      y: fresh ? Math.random() * h : (fire ? h + 10 : -10),
      r: fire ? 1 + Math.random() * 2.2 : 1 + Math.random() * 2.6,
      vy: fire ? -(0.3 + Math.random() * 0.9) : 0.25 + Math.random() * 0.7,
      vx: (Math.random() - 0.5) * 0.4,
      a: 0.35 + Math.random() * 0.6,
      t: Math.random() * 6.28
    };
  }
  size();
  var count = Math.round(Math.min(110, w / 10));
  for (var i = 0; i < count; i++) parts.push(make(true));
  window.addEventListener("resize", size);
  var running = true;
  document.addEventListener("visibilitychange", function () { running = !document.hidden; if (running) requestAnimationFrame(step); });
  function step() {
    if (!running) return;
    ctx.clearRect(0, 0, w, h);
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      p.t += 0.02; p.x += p.vx + Math.sin(p.t) * 0.3; p.y += p.vy;
      if (p.y < -12 || p.y > h + 12) { parts[i] = make(false); continue; }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, 6.283);
      ctx.fillStyle = p.fire ? "rgba(255," + (120 + (p.r * 30 | 0)) + ",70," + p.a + ")" : "rgba(200,228,255," + p.a + ")";
      ctx.shadowColor = p.fire ? "rgba(255,110,50,0.9)" : "rgba(160,210,255,0.8)";
      ctx.shadowBlur = p.fire ? 8 : 5;
      ctx.fill();
    }
    requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
});
