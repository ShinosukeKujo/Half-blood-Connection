/* Đọc các file CSV trong thư mục data/. Không cần sửa file này. */
(function () {
  // Bộ đọc CSV nhỏ: hỗ trợ dấu ngoặc kép, dấu phẩy và xuống dòng trong ô.
  function parseCSV(text) {
    text = text.replace(/^\uFEFF/, "");
    const rows = [];
    let row = [], field = "", inQuotes = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (inQuotes) {
        if (c === '"') {
          if (text[i + 1] === '"') { field += '"'; i++; }
          else inQuotes = false;
        } else field += c;
      } else if (c === '"') inQuotes = true;
      else if (c === ",") { row.push(field); field = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(field); rows.push(row); row = []; field = "";
      } else field += c;
    }
    if (field !== "" || row.length) { row.push(field); rows.push(row); }
    const header = (rows.shift() || []).map((h) => h.trim());
    return rows
      .filter((r) => r.some((v) => v.trim() !== ""))
      .map((r) => Object.fromEntries(header.map((h, i) => [h, (r[i] || "").trim()])));
  }

  const splitList = (s) => (s || "").split("|").map((x) => x.trim()).filter(Boolean);

  async function loadCSV(path) {
    const res = await fetch(path, { cache: "no-cache" });
    if (!res.ok) throw new Error(`Không đọc được ${path} (${res.status})`);
    return parseCSV(await res.text());
  }

  window.loadData = async function () {
    const [questions, categories, locations, situations] = await Promise.all([
      loadCSV("data/questions.csv"),
      loadCSV("data/categories.csv"),
      loadCSV("data/locations.csv"),
      loadCSV("data/situations.csv"),
    ]);
    questions.forEach((q) => (q.categories = splitList(q.categories)));
    // Chỉ dùng câu Connection (câu hỏi giữa hai nhân vật). Câu Background vẫn giữ trong CSV.
    const connection = questions.filter((q) => q.loai === "connection");
    situations.forEach((s) => (s.goi_y_categories = splitList(s.goi_y_categories)));
    return { questions: connection, categories, locations, situations };
  };
})();
