/* Tab Viết thư: thiệp / thư với nét chữ viết tay, xuất ảnh và gửi bằng link. */
(function () {
  const cfg = (window.SITE_CONFIG || {}).letter || {};
  const FONTS = cfg.fonts || [{ id: "dancing", name: "Dancing Script", css: "'Dancing Script', cursive", scale: 1.35 }];
  const PAPERS = cfg.papers || [{ id: "parchment", name: "Giấy da cũ" }];
  const DRAFT_KEY = "hbc-letter-draft";
  const $ = (id) => document.getElementById(id);

  const L = {
    kind: "letter",
    to: "", from: "", question: "", body: "", place: "",
    font: FONTS[0].id, paper: PAPERS[0].id, lang: "vi", reply: 0,
  };

  /* ---------- Lưu nháp trong trình duyệt ---------- */
  function saveDraft() {
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(L)); } catch (e) { /* không sao */ }
  }
  function loadDraft() {
    try { Object.assign(L, JSON.parse(localStorage.getItem(DRAFT_KEY) || "{}")); } catch (e) { /* không sao */ }
  }

  /* ---------- Mã hóa thư vào đường link ---------- */
  function encode(obj) {
    const bytes = new TextEncoder().encode(JSON.stringify(obj));
    let bin = "";
    bytes.forEach((b) => (bin += String.fromCharCode(b)));
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function decode(str) {
    const b64 = str.replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(b64);
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  }
  const KEEP = ["kind", "to", "from", "question", "body", "place", "font", "paper", "lang", "reply"];
  function shareUrl(src) {
    const data = {};
    KEEP.forEach((k) => { if (src[k]) data[k] = src[k]; });
    return location.origin + location.pathname + "?thu=" + encode(data);
  }

  /* ---------- Vẽ tờ thư ---------- */
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  /* ---------- Trang trí: hoa văn góc, đường phân cách ---------- */
  // Vẽ bằng SVG có màu mực cụ thể (không dùng currentColor) để ảnh PNG xuất ra giữ đúng màu.
  const CORNER = (c) => `<svg viewBox="0 0 80 80" width="100%" height="100%" fill="none" stroke="${c}" stroke-linecap="round">
    <path d="M6 74 V30 Q6 6 30 6 H74" stroke-width="1.4"/>
    <path d="M12 74 V34 Q12 12 34 12 H74" stroke-width="0.7" opacity=".7"/>
    <path d="M22 40 Q22 22 40 22 Q50 22 50 32 Q50 40 42 40 Q36 40 36 34 Q36 30 40 30" stroke-width="1.2"/>
    <path d="M30 6 Q26 18 18 22 M6 30 Q18 26 22 18" stroke-width="1"/>
    <circle cx="6" cy="6" r="2.6" fill="${c}" stroke="none"/>
    <path d="M56 12 q6 -5 12 0 q-6 5 -12 0Z M12 56 q-5 6 0 12 q5 -6 0 -12Z" fill="${c}" stroke="none" opacity=".75"/>
  </svg>`;
  const DIVIDER = (c) => `<svg viewBox="0 0 240 24" width="100%" height="100%" fill="none" stroke="${c}" stroke-linecap="round">
    <path d="M4 12 H92 M148 12 H236" stroke-width="1"/>
    <path d="M92 12 q10 -9 20 0 q-10 9 -20 0Z M148 12 q-10 -9 -20 0 q10 9 20 0Z" fill="${c}" stroke="none" opacity=".55"/>
    <path d="M120 3 L128 12 L120 21 L112 12Z" stroke-width="1.2"/>
    <circle cx="120" cy="12" r="2.2" fill="${c}" stroke="none"/>
    <circle cx="70" cy="12" r="1.6" fill="${c}" stroke="none"/><circle cx="170" cy="12" r="1.6" fill="${c}" stroke="none"/>
  </svg>`;
  function deco(cls, html) {
    const e = el("div", "deco " + cls);
    e.setAttribute("aria-hidden", "true");
    e.innerHTML = html;
    return e;
  }

  function paint(target, d) {
    const font = FONTS.find((f) => f.id === d.font) || FONTS[0];
    const en = d.lang === "en";
    target.className = `paper paper-${d.paper} kind-${d.kind}`;
    target.style.setProperty("--hand", font.css);
    target.style.setProperty("--hand-scale", font.scale || 1);
    target.innerHTML = "";
    const ink = getComputedStyle(target).getPropertyValue("--ink").trim() || "#3a2a14";

    // Hoa văn ở ba góc (chừa góc có dấu sáp)
    ["tl", "tr", "bl"].forEach((pos) => target.appendChild(deco("l-corner " + pos, CORNER(ink))));

    const inner = el("div", "paper-inner");
    if (d.place) inner.appendChild(el("p", "l-place", d.place));
    inner.appendChild(el("p", "l-greet", d.to ? (en ? `Dear ${d.to},` : `Gửi ${d.to},`) : (en ? "Dear friend," : "Gửi cậu,")));
    if (d.question && d.reply) inner.appendChild(el("p", "l-q-label", en ? "In answer to" : "Trả lời câu hỏi"));
    if (d.question) inner.appendChild(el("blockquote", "l-q", `“${d.question}”`));
    if (d.question && d.body) inner.appendChild(deco("l-divider", DIVIDER(ink)));
    const body = el("div", "l-body");
    (d.body || "").split(/\n/).forEach((line, i) => {
      if (i) body.appendChild(document.createElement("br"));
      body.appendChild(document.createTextNode(line));
    });
    if (d.body) inner.appendChild(body);
    const sign = el("div", "l-sign");
    sign.appendChild(el("span", "l-sign-pre", en ? "Yours," : "Thân,"));
    sign.appendChild(el("span", "l-sign-name", d.from || (en ? "A fellow half-blood" : "Một á thần")));
    inner.appendChild(sign);
    target.appendChild(inner);

    const seal = el("div", "seal", ((d.from || "Ω").trim()[0] || "Ω").toUpperCase());
    seal.setAttribute("aria-hidden", "true");
    target.appendChild(seal);
    target._data = d;
    fitText(target, d);
  }

  // Viết dài thì chữ câu hỏi và câu trả lời nhỏ dần (thư tối thiểu 72%) để tờ thư không quá dài và thiệp không tràn.
  function fitText(target, d) {
    const len = (d.question || "").length + (d.body || "").length + (d.body || "").split(/\n/).length * 30;
    const limit = d.kind === "card" ? 140 : 320;
    let fit = len > limit ? Math.max(d.kind === "card" ? 0.55 : 0.72, Math.sqrt(limit / len)) : 1;
    target.style.setProperty("--fit", fit.toFixed(3));
    if (d.kind !== "card" || !target.offsetWidth) return;
    // Thiệp có khổ cố định: còn tràn thì thu nhỏ tiếp từng bước.
    const inner = target.querySelector(".paper-inner");
    inner.style.justifyContent = "flex-start"; // đo phần tràn khi chữ dồn từ trên xuống
    while (inner.scrollHeight > inner.clientHeight + 1 && fit > 0.35) {
      fit -= 0.03;
      target.style.setProperty("--fit", fit.toFixed(3));
    }
    inner.style.justifyContent = "";
  }

  function render() {
    paint($("letter-paper"), L);
    saveDraft();
  }

  /* ---------- Form ---------- */
  const fields = { "l-to": "to", "l-from": "from", "l-question": "question", "l-body": "body", "l-place": "place", "l-font": "font", "l-paper": "paper" };

  function fillForm() {
    Object.entries(fields).forEach(([id, key]) => ($(id).value = L[key] || ""));
    $("l-mode").value = L.reply ? "answer" : "ask";
    $("l-body-wrap").hidden = !L.reply;
    document.querySelectorAll("#letter-form .seg button").forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.kind === L.kind))
    );
  }

  function showTab(name) {
    const btn = document.querySelector(`.tab[data-tab="${name}"]`);
    if (btn) btn.click();
    else document.querySelectorAll(".tab-panel").forEach((p) => (p.hidden = p.id !== "tab-" + name));
    window.scrollTo({ top: $("tab-" + name).offsetTop - 80, behavior: "smooth" });
  }

  // Mở tab Viết thư với câu hỏi đang hiển thị ở tab Bốc câu hỏi.
  function fromCurrentQuestion() {
    const H = window.HBC;
    const r = H && H.state.current;
    if (!r) return;
    const lang = H.state.lang;
    L.lang = lang === "en" ? "en" : "vi";
    L.question = L.lang === "en" ? r.question.cau_hoi_en : r.question.cau_hoi_vi || r.question.cau_hoi_en;
    L.to = r.target || L.to;
    L.from = r.asker || L.from;
    L.place = r.location ? cap(L.lang === "en" ? r.location.cum_en : r.location.cum_vi) : "";
    L.body = "";
    L.reply = 0;
    fillForm();
    render();
    showTab("letter");
  }
  const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

  // Dòng trạng thái của trang đang mở (Viết thư hoặc Viết câu trả lời).
  let statusId = "l-status";
  function status(msg) {
    const box = $(statusId);
    box.textContent = msg;
    clearTimeout(status.t);
    status.t = setTimeout(() => (box.textContent = ""), 4000);
  }

  async function copy(text, okMsg) {
    try {
      await navigator.clipboard.writeText(text);
      status(okMsg);
    } catch (e) {
      status(t("st_copy_fail"));
    }
  }

  function plainText(d) {
    const en = d.lang === "en";
    const parts = [d.place, (en ? "Dear " : "Gửi ") + (d.to || (en ? "friend" : "cậu")) + ",",
      d.question && (d.reply ? (en ? "In answer to: " : "Trả lời câu hỏi: ") : "") + `“${d.question}”`,
      d.body, (en ? "Yours, " : "Thân, ") + (d.from || "")];
    return parts.filter(Boolean).join("\n\n");
  }

  /* ---------- Xuất ảnh PNG ---------- */
  let h2cLoading;
  function loadHtml2Canvas() {
    if (window.html2canvas) return Promise.resolve();
    h2cLoading = h2cLoading || new Promise((ok, fail) => {
      const s = document.createElement("script");
      s.src = "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js";
      s.onload = ok;
      s.onerror = () => fail(new Error("Không tải được thư viện xuất ảnh"));
      document.head.appendChild(s);
    });
    return h2cLoading;
  }

  async function downloadPng(paperId, d) {
    status(t("st_making"));
    try {
      await loadHtml2Canvas();
      await document.fonts.ready;
      const canvas = await window.html2canvas($(paperId), { scale: 2, backgroundColor: null, useCORS: true });
      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `${d.reply ? "tra-loi" : "thu"}-${(d.to || "a-than").toLowerCase().replace(/\s+/g, "-")}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      status(t("st_made"));
    } catch (e) {
      status(t("st_img_fail") + e.message);
    }
  }

  /* ---------- Chế độ đọc thư từ link ---------- */
  function readCode(param) {
    const code = new URLSearchParams(location.search).get(param);
    if (!code) return null;
    try {
      const data = Object.assign({ kind: "letter", lang: "vi" }, decode(code));
      if (!FONTS.some((f) => f.id === data.font)) data.font = FONTS[0].id;
      if (!PAPERS.some((p) => p.id === data.paper)) data.paper = PAPERS[0].id;
      return { code, data };
    } catch (e) { return null; }
  }

  function showOnly(panelId) {
    document.querySelectorAll(".tab-panel").forEach((p) => (p.hidden = p.id !== panelId));
    document.querySelectorAll(".tab").forEach((t) => { t.classList.remove("is-active"); t.setAttribute("aria-selected", "false"); });
  }

  // Người nhận mở link ?thu=… : chỉ đọc thư, bấm nút để sang trang viết câu trả lời.
  function openFromLink() {
    const got = readCode("thu");
    if (!got) return false;
    const { code, data } = got;
    showOnly("tab-read");
    paint($("read-paper"), data);
    const btn = $("read-reply");
    if (data.reply) { btn.dataset.i18n = "read_reply_again"; btn.textContent = t("read_reply_again"); }
    btn.addEventListener("click", () => { location.href = location.pathname + "?traloi=" + code; });
    $("read-home").addEventListener("click", () => {
      history.replaceState(null, "", location.pathname);
      showTab("generator");
    });
    return true;
  }

  /* ---------- Trang viết câu trả lời (?traloi=…) ---------- */
  function openReplyPage() {
    const got = readCode("traloi");
    if (!got) return false;
    const { code, data } = got;
    const key = "hbc-reply-" + code.slice(-48);
    const savedQ = data.question || "";
    const R = { reply: 1, kind: data.kind, lang: data.lang, font: data.font, paper: data.paper,
      to: data.from || "", from: data.to || "", question: data.question || "", body: "", place: "" };
    try { Object.assign(R, JSON.parse(localStorage.getItem(key) || "{}")); } catch (e) { /* không sao */ }
    if (!R.question) R.question = savedQ;

    const rf = { "r-to": "to", "r-from": "from", "r-question": "question", "r-body": "body", "r-font": "font", "r-paper": "paper" };
    const paintReply = () => {
      paint($("reply-paper"), R);
      try { localStorage.setItem(key, JSON.stringify(R)); } catch (e) { /* không sao */ }
    };
    const fillReplySelects = () => {
      fillSelects([["r-font", FONTS, R.font], ["r-paper", PAPERS, R.paper]]);
    };
    fillReplySelects();
    Object.entries(rf).forEach(([id, k]) => {
      $(id).value = R[k] || "";
      $(id).addEventListener("input", () => { R[k] = $(id).value; paintReply(); });
    });
    document.addEventListener("hbc:lang", (e) => { R.lang = e.detail === "en" ? "en" : "vi"; fillReplySelects(); paintReply(); });

    const needBody = () => { if (R.body.trim()) return true; status(t("st_reply_empty")); $("r-body").focus(); return false; };
    $("reply-form").addEventListener("submit", (e) => e.preventDefault());
    $("r-share").addEventListener("click", () => { if (needBody()) copy(shareUrl(R), t("st_reply_link")); });
    $("r-copytext").addEventListener("click", () => { if (needBody()) copy(plainText(R), t("st_text")); });
    $("r-png").addEventListener("click", () => downloadPng("reply-paper", R));
    $("r-back").addEventListener("click", () => { location.href = location.pathname + "?thu=" + code; });

    statusId = "r-status";
    showOnly("tab-reply");
    paintReply();
    return true;
  }

  function fillSelects(sets) {
    const en = window.uiLang && window.uiLang() === "en";
    (sets || [["l-font", FONTS, L.font], ["l-paper", PAPERS, L.paper]]).forEach(([id, list, val]) => {
      const sel = $(id);
      sel.innerHTML = "";
      list.forEach((x) => { const o = document.createElement("option"); o.value = x.id; o.textContent = (en && x.name_en) || x.name; sel.appendChild(o); });
      sel.value = val;
    });
  }

  /* ---------- Khởi động ---------- */
  function init() {
    fillSelects();
    // Đổi ngôn ngữ ở thanh trên cùng thì lời chào, chữ ký và tên font/giấy đổi theo.
    document.addEventListener("hbc:lang", (e) => { L.lang = e.detail; fillSelects(); render(); });
    loadDraft();
    if (!L.reply) L.body = ""; // Thư của người hỏi chỉ mang câu hỏi.
    if (!FONTS.some((f) => f.id === L.font)) L.font = FONTS[0].id;
    if (!PAPERS.some((p) => p.id === L.paper)) L.paper = PAPERS[0].id;
    fillForm();
    render();

    Object.entries(fields).forEach(([id, key]) =>
      $(id).addEventListener("input", () => { L[key] = $(id).value; render(); })
    );
    document.querySelectorAll("#letter-form .seg button").forEach((b) =>
      b.addEventListener("click", () => { L.kind = b.dataset.kind; fillForm(); render(); })
    );
    $("l-mode").addEventListener("change", () => {
      L.reply = $("l-mode").value === "answer" ? 1 : 0;
      if (!L.reply) L.body = "";
      // Đổi vai thì đảo tên người gửi và người nhận.
      [L.to, L.from] = [L.from, L.to];
      fillForm(); render();
    });
    $("letter-form").addEventListener("submit", (e) => e.preventDefault());
    $("to-letter").addEventListener("click", fromCurrentQuestion);
    $("l-share").addEventListener("click", () => copy(shareUrl(L), t(L.reply ? "st_link_answer" : "st_link")));
    $("l-copytext").addEventListener("click", () => copy(plainText(L), t("st_text")));
    $("l-png").addEventListener("click", () => downloadPng("letter-paper", L));

    openReplyPage() || openFromLink();

    // Thiệp chỉ đo được kích thước khi đang hiện: vẽ lại khi đổi tab, khi font tải xong, khi đổi cỡ cửa sổ.
    const repaintVisible = () => ["letter-paper", "reply-paper", "read-paper"].forEach((id) => {
      const p = $(id);
      if (p && p.offsetWidth && p.firstChild) fitText(p, id === "letter-paper" ? L : p._data || {});
    });
    document.querySelectorAll(".tab").forEach((b) => b.addEventListener("click", () => setTimeout(repaintVisible, 0)));
    if (document.fonts) document.fonts.ready.then(repaintVisible);
    let rz; window.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(repaintVisible, 150); });
  }

  init();
})();
