/* Logic chính của trang. */
(function () {
  const cfg = window.SITE_CONFIG || {};
  const $ = (id) => document.getElementById(id);
  const state = {
    data: null,
    lang: cfg.defaultLanguage || "both",
    selectedCats: new Set(),
    current: null, // { question, location, situation, asker, target }
    history: [],
  };

  /* ---------- Cấu hình giao diện của chủ sở hữu ---------- */
  function applyConfig() {
    document.title = cfg.title || document.title;
    $("site-title").textContent = cfg.title || "";
    $("site-subtitle").textContent = cfg.subtitle || "";
    const root = document.documentElement.style;
    const c = cfg.colors || {};
    if (c.accent) root.setProperty("--accent", c.accent);
    if (c.background) root.setProperty("--bg", c.background);
    if (c.card) root.setProperty("--card", c.card);
    if (c.text) root.setProperty("--text", c.text);
    if (cfg.bannerImage) $("banner").style.backgroundImage = `url("${cfg.bannerImage}")`;
    if (cfg.backgroundImage) document.body.style.backgroundImage = `url("${cfg.backgroundImage}")`;
  }

  /* ---------- Tiện ích ---------- */
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const isEn = () => state.lang === "en";
  const catLabel = (c) => (isEn() && c.ten_en) || c.ten;
  const catName = (id) => { const c = state.data.categories.find((x) => x.id === id); return c ? catLabel(c) : id; };
  const upperFirst = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const lowerFirst = (s) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : s);
  const titleCase = (s) => s.charAt(0) + s.slice(1).toLowerCase();

  function option(value, label) {
    const o = document.createElement("option");
    o.value = value; o.textContent = label;
    return o;
  }

  /* ---------- Dựng form ---------- */
  function buildForm() {
    const { categories, questions } = state.data;

    const chips = $("category-chips");
    categories.forEach((c) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "chip"; b.dataset.id = c.id; b.title = c.mo_ta || "";
      b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", () => {
        if (state.selectedCats.has(c.id)) state.selectedCats.delete(c.id);
        else state.selectedCats.add(c.id);
        b.setAttribute("aria-pressed", String(state.selectedCats.has(c.id)));
      });
      chips.appendChild(b);
    });

    const cls = $("class-filter");
    cls.appendChild(option("", t("all_classes")));
    [...new Set(questions.map((q) => q.class))].sort().forEach((c) => cls.appendChild(option(c, titleCase(c))));

    relabel();
  }

  // Ghi lại nhãn chủ đề, địa điểm, hoàn cảnh theo ngôn ngữ đang chọn.
  function relabel() {
    if (!state.data) return;
    const { categories, locations, situations } = state.data;
    const en = isEn();
    document.querySelectorAll("#category-chips .chip").forEach((b) => {
      const c = categories.find((x) => x.id === b.dataset.id);
      if (c) b.textContent = catLabel(c);
    });

    const loc = $("location"), locVal = loc.value || "random";
    loc.innerHTML = "";
    loc.append(option("random", t("random")), option("none", t("none")));
    const groups = {};
    locations.forEach((l) => {
      const g = en ? l.khu_vuc_en : l.khu_vuc_vi;
      (groups[g] = groups[g] || []).push(l);
    });
    Object.entries(groups).forEach(([g, items]) => {
      const og = document.createElement("optgroup"); og.label = g;
      items.forEach((l) => og.appendChild(option(l.id, en ? l.ten_en : l.ten_vi)));
      loc.appendChild(og);
    });
    loc.value = locVal;

    const sit = $("situation"), sitVal = sit.value || "random";
    sit.innerHTML = "";
    sit.append(option("random", t("random")), option("none", t("none")));
    situations.forEach((x) => sit.appendChild(option(x.id, upperFirst(en ? x.hoan_canh_en : x.hoan_canh_vi))));
    sit.value = sitVal;

    const libCat = $("lib-category"), libVal = libCat.value;
    libCat.innerHTML = "";
    libCat.appendChild(option("", t("all_topics")));
    const allCls = $("class-filter").querySelector('option[value=""]');
    if (allCls) allCls.textContent = t("all_classes");
    categories.forEach((c) => libCat.appendChild(option(c.id, catLabel(c))));
    libCat.value = libVal;
    syncScenePickers();
  }

  // Khi đã chọn cố định địa điểm, làm mờ những hoàn cảnh không hợp (và ngược lại).
  function syncScenePickers() {
    const { locations, situations } = state.data;
    const loc = locations.find((l) => l.id === $("location").value);
    const sit = situations.find((x) => x.id === $("situation").value);
    $("situation").querySelectorAll("option").forEach((o) => {
      const x = situations.find((y) => y.id === o.value);
      o.disabled = !!x && !fits(loc, x);
    });
    $("location").querySelectorAll("option").forEach((o) => {
      const l = locations.find((y) => y.id === o.value);
      o.disabled = !!l && !fits(l, sit);
    });
  }

  /* ---------- Bốc câu hỏi ---------- */
  function questionPool(situation) {
    const cls = $("class-filter").value;
    let pool = state.data.questions.filter((q) => !cls || q.class === cls);
    if (state.selectedCats.size) {
      pool = pool.filter((q) => q.categories.some((c) => state.selectedCats.has(c)));
    } else if (situation && situation.goi_y_categories.length && Math.random() < 0.7) {
      // Ưu tiên câu hợp với hoàn cảnh, nhưng vẫn chừa chỗ cho bất ngờ.
      const fit = pool.filter((q) => q.categories.some((c) => situation.goi_y_categories.includes(c)));
      if (fit.length) pool = fit;
    }
    // Tránh lặp lại câu vừa bốc gần đây nếu còn lựa chọn khác.
    const recent = new Set(state.history.slice(0, 10).map((h) => h.question.id));
    const fresh = pool.filter((q) => !recent.has(q.id));
    return fresh.length ? fresh : pool;
  }

  function resolve(selectId, list) {
    const v = $(selectId).value;
    if (v === "none") return null;
    if (v === "random") return pick(list);
    return list.find((x) => x.id === v) || null;
  }

  // Hoàn cảnh chỉ ghép với địa điểm cùng phạm vi:
  // pham_vi = "trai" (trong trại), "ngoai" (ngoài trại) hoặc "ca-hai".
  const fits = (loc, sit) => !loc || !sit || sit.pham_vi === "ca-hai" || sit.pham_vi === loc.pham_vi;

  function pickScene() {
    const { locations, situations } = state.data;
    const lv = $("location").value, sv = $("situation").value;
    let location = lv === "random" ? null : resolve("location", locations);
    let situation = sv === "random" ? null : resolve("situation", situations);
    if (lv === "random" && sv === "random") {
      location = pick(locations);
      situation = pick(situations.filter((s) => fits(location, s)));
    } else if (lv === "random") {
      const ok = locations.filter((l) => fits(l, situation));
      location = pick(ok.length ? ok : locations);
    } else if (sv === "random") {
      const ok = situations.filter((s) => fits(location, s));
      situation = pick(ok.length ? ok : situations);
    }
    return { location, situation };
  }

  function draw(keepScene) {
    const prev = state.current;
    let location, situation;
    if (keepScene && prev) ({ location, situation } = prev);
    else ({ location, situation } = pickScene());
    const pool = questionPool(situation);
    if (!pool.length) {
      renderEmpty(t("no_match"));
      return;
    }
    state.current = {
      question: pick(pool),
      location, situation,
      asker: $("asker").value.trim(),
      target: $("target").value.trim(),
    };
    state.history.unshift(state.current);
    state.history = state.history.slice(0, 20);
    render();
  }

  /* ---------- Hiển thị ---------- */
  // Câu dẫn bối cảnh, ví dụ:
  //   vi: "Bên đống lửa trại, đêm trước ngày lên đường làm nhiệm vụ, Annie hỏi Leo:"
  //   en: "By the campfire, the night before setting out on a quest, Annie asks Leo:"
  function sceneText(r, lang) {
    const en = lang === "en";
    const parts = [];
    if (r.location) parts.push(en ? r.location.cum_en : r.location.cum_vi);
    if (r.situation) parts.push(en ? r.situation.hoan_canh_en : r.situation.hoan_canh_vi);
    if (r.asker || r.target) {
      parts.push(en
        ? `${r.asker || "Someone"} asks ${r.target || "a friend"}`
        : `${r.asker || "Ai đó"} hỏi ${r.target || "đồng đội"}`);
    }
    if (!parts.length) return "";
    return upperFirst(parts.join(", ")) + ":";
  }

  // Văn bản thuần để sao chép (sau này dùng lại cho tính năng thiệp/thư).
  function shareText(r) {
    const lines = [];
    if (state.lang !== "en") {
      const s = sceneText(r, "vi");
      if (s) lines.push(s);
      lines.push(`“${r.question.cau_hoi_vi || r.question.cau_hoi_en}”`);
    }
    if (state.lang !== "vi") {
      if (lines.length) lines.push("");
      const s = sceneText(r, "en");
      if (s) lines.push(s);
      lines.push(`“${r.question.cau_hoi_en}”`);
    }
    return lines.join("\n");
  }

  function renderEmpty(msg) {
    const card = $("result");
    card.className = "card is-empty";
    card.innerHTML = `<p class="empty-text">${esc(msg)}</p>`;
    $("result-actions").hidden = true;
  }

  function render() {
    const r = state.current;
    if (!r) return;
    const q = r.question;
    const card = $("result");
    card.className = "card";
    const lang = state.lang;
    const sceneVi = sceneText(r, "vi"), sceneEn = sceneText(r, "en");
    const note = r.location ? (lang === "en" ? r.location.mo_ta_en : r.location.mo_ta_vi) : "";
    const vi = q.cau_hoi_vi || q.cau_hoi_en;
    card.innerHTML = `
      ${note ? `<p class="scene-note">${esc(note)}</p>` : ""}
      ${lang !== "en" && sceneVi ? `<p class="scene">${esc(sceneVi)}</p>` : ""}
      ${lang === "en" && sceneEn ? `<p class="scene" lang="en">${esc(sceneEn)}</p>` : ""}
      ${state.lang !== "en" ? `<p class="q q-vi">${esc(vi)}</p>` : ""}
      ${lang === "both" && sceneEn ? `<p class="scene scene-en" lang="en">${esc(sceneEn)}</p>` : ""}
      ${state.lang !== "vi" ? `<p class="q q-en${state.lang === "both" ? " is-secondary" : ""}" lang="en">${esc(q.cau_hoi_en)}</p>` : ""}
      <p class="meta">
        <span class="tag">${esc(titleCase(q.class))}</span>
        ${q.categories.map((c) => `<span class="tag tag-cat">${esc(catName(c))}</span>`).join("")}
      </p>`;
    $("result-actions").hidden = false;
    renderHistory();
  }

  function renderHistory() {
    const list = $("history");
    list.innerHTML = "";
    state.history.slice(1, 6).forEach((h) => {
      const li = document.createElement("li");
      li.textContent = state.lang === "en" ? h.question.cau_hoi_en : h.question.cau_hoi_vi || h.question.cau_hoi_en;
      li.title = t("click_to_view");
      li.addEventListener("click", () => { state.current = h; render(); });
      list.appendChild(li);
    });
    $("history-box").hidden = list.children.length === 0;
  }

  function setLang(lang) {
    state.lang = lang;
    window.applyI18n(lang);
    document.querySelectorAll(".lang-switch button").forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.lang === lang))
    );
    relabel();
    render();
    renderLibrary();
  }

  /* ---------- Thư viện câu hỏi ---------- */
  function renderLibrary() {
    if (!state.data) return;
    const term = $("lib-search").value.trim().toLowerCase();
    const cat = $("lib-category").value;
    const items = state.data.questions.filter(
      (q) =>
        (!cat || q.categories.includes(cat)) &&
        (!term || (q.cau_hoi_vi + " " + q.cau_hoi_en + " " + q.class).toLowerCase().includes(term))
    );
    $("lib-count").textContent = t("count", { n: items.length });
    $("lib-list").innerHTML = items
      .map(
        (q) => `<li>
          ${state.lang !== "en" ? `<p class="q-vi">${esc(q.cau_hoi_vi || q.cau_hoi_en)}</p>` : ""}
          ${state.lang !== "vi" ? `<p class="q-en${state.lang === "both" ? " is-secondary" : ""}" lang="en">${esc(q.cau_hoi_en)}</p>` : ""}
          <p class="meta"><span class="tag">${esc(titleCase(q.class))}</span>${q.categories
            .map((c) => `<span class="tag tag-cat">${esc(catName(c))}</span>`)
            .join("")}</p>
        </li>`
      )
      .join("");
  }

  /* ---------- Link câu hỏi ---------- */
  // Ví dụ: index.html?cau=bard-c2&dd=dong-lua-trai&hc=canh-gac&a=Annie&b=Leo&ng=vi
  function questionUrl(r) {
    const p = new URLSearchParams({ cau: r.question.id });
    if (r.location) p.set("dd", r.location.id);
    if (r.situation) p.set("hc", r.situation.id);
    if (r.asker) p.set("a", r.asker);
    if (r.target) p.set("b", r.target);
    p.set("ng", state.lang);
    return location.origin + location.pathname + "?" + p.toString();
  }

  // Mở trang từ link câu hỏi: hiện đúng câu, bối cảnh và tên trong link.
  function openQuestionLink() {
    const p = new URLSearchParams(location.search);
    const q = state.data.questions.find((x) => x.id === p.get("cau"));
    if (!q) return;
    if (["vi", "en", "both"].includes(p.get("ng"))) setLang(p.get("ng"));
    state.current = {
      question: q,
      location: state.data.locations.find((x) => x.id === p.get("dd")) || null,
      situation: state.data.situations.find((x) => x.id === p.get("hc")) || null,
      asker: (p.get("a") || "").slice(0, 40),
      target: (p.get("b") || "").slice(0, 40),
    };
    state.history.unshift(state.current);
    render();
  }

  /* ---------- Sự kiện ---------- */
  function bindEvents() {
    $("setup").addEventListener("submit", (e) => { e.preventDefault(); draw(false); });
    $("reroll-all").addEventListener("click", () => draw(false));
    $("reroll-question").addEventListener("click", () => draw(true));
    $("copy").addEventListener("click", async () => {
      if (!state.current) return;
      const btn = $("copy");
      try {
        await navigator.clipboard.writeText(shareText(state.current));
        btn.textContent = t("copied");
      } catch {
        btn.textContent = t("copy_failed");
      }
      setTimeout(() => (btn.textContent = t("copy")), 1500);
    });
    $("copy-link").addEventListener("click", async () => {
      if (!state.current) return;
      const btn = $("copy-link");
      try {
        await navigator.clipboard.writeText(questionUrl(state.current));
        btn.textContent = t("link_copied");
      } catch {
        btn.textContent = t("copy_failed");
      }
      setTimeout(() => (btn.textContent = t("copy_link")), 1500);
    });
    document.querySelectorAll(".lang-switch button").forEach((b) =>
      b.addEventListener("click", () => setLang(b.dataset.lang))
    );
    document.querySelectorAll(".tab").forEach((t) =>
      t.addEventListener("click", () => {
        document.querySelectorAll(".tab-panel").forEach((p) => (p.hidden = true));
        document.querySelectorAll(".tab").forEach((x) => {
          const on = x === t;
          x.classList.toggle("is-active", on);
          x.setAttribute("aria-selected", String(on));
          $("tab-" + x.dataset.tab).hidden = !on;
        });
      })
    );
    ["location", "situation"].forEach((id) => $(id).addEventListener("change", syncScenePickers));
    ["lib-search", "lib-category"].forEach((id) => $(id).addEventListener("input", renderLibrary));
  }

  /* ---------- Khởi động ---------- */
  async function init() {
    applyConfig();
    bindEvents();
    setLang(state.lang);
    try {
      state.data = await window.loadData();
    } catch (err) {
      const box = $("load-error");
      box.hidden = false;
      box.innerHTML =
        location.protocol === "file:"
          ? "Trình duyệt không cho đọc file dữ liệu khi mở trực tiếp <code>index.html</code>. Hãy xem bằng GitHub Pages hoặc chạy máy chủ cục bộ (xem README.md)."
          : "Không tải được dữ liệu: " + esc(err.message);
      $("setup").querySelector("button[type=submit]").disabled = true;
      return;
    }
    buildForm();
    renderLibrary();
    // Nhớ tên người hỏi / người được hỏi cho lần sau (chỉ lưu trong trình duyệt này).
    ["asker", "target"].forEach((id) => {
      try { $(id).value = localStorage.getItem("hbc-" + id) || ""; } catch (e) { /* không sao */ }
      $(id).addEventListener("input", () => { try { localStorage.setItem("hbc-" + id, $(id).value); } catch (e) { /* không sao */ } });
    });
    openQuestionLink();
  }

  // Cho các tính năng sau này (thiệp, thư) dùng lại.
  window.HBC = { state, shareText, sceneText };

  init();
})();
