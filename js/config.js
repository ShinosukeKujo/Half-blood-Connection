/* =============================================================
   CẤU HÌNH CỦA CHỦ SỞ HỮU
   Chỉ sửa file này để đổi tên trang, banner, hình nền, màu.
   Người dùng web không thể thay đổi những thứ này.
   ============================================================= */
window.SITE_CONFIG = {
  // Tên hiển thị trên đầu trang
  title: "Half-Blood Connection",
  subtitle: "Công cụ viết câu hỏi Connections · Daggerheart × Percy Jackson",

  // Ảnh banner đầu trang. Bỏ ảnh vào thư mục assets/ rồi ghi đường dẫn,
  // ví dụ "assets/banner.jpg". Để "" thì dùng nền màu mặc định.
  bannerImage: "assets/banner.jpg",

  // Ảnh nền toàn trang, ví dụ "assets/background.jpg". Để "" thì dùng màu nền.
  backgroundImage: "",

  // Màu chủ đạo (mã màu CSS)
  colors: {
    accent: "#c9973f",      // vàng đồng, màu nút và điểm nhấn
    background: "#10273f",  // màu nền trang khi không có ảnh nền (xanh biển Aegean)
    card: "#fbf8f0",        // màu thẻ câu hỏi (trắng đá cẩm thạch)
    text: "#1d2733"        // màu chữ trong khung sáng
  },

  // Ngôn ngữ mặc định khi mở trang: "vi", "en" hoặc "both"
  defaultLanguage: "both",

  // Tab Viết thư: các nét chữ viết tay và loại giấy.
  // Muốn thêm font: thêm vào link Google Fonts trong index.html rồi thêm một dòng ở đây.
  letter: {
    fonts: [
      { id: "dancing", name: "Bay bướm", name_en: "Flowing", css: "'Dancing Script', cursive", scale: 1.35 },
      { id: "charm", name: "Thư pháp", name_en: "Calligraphy", css: "'Charm', cursive", scale: 1.25 },
      { id: "patrick", name: "Học trò", name_en: "Schoolkid", css: "'Patrick Hand', cursive", scale: 1.2 },
      { id: "mali", name: "Tròn xinh", name_en: "Rounded", css: "'Mali', cursive", scale: 1.0 },
      { id: "pacifico", name: "Cọ đậm", name_en: "Bold brush", css: "'Pacifico', cursive", scale: 1.05 },
      { id: "allura", name: "Thư pháp cổ điển", name_en: "Copperplate", css: "'Allura', cursive", scale: 1.5 },
      { id: "sriracha", name: "Bút dạ", name_en: "Marker", css: "'Sriracha', cursive", scale: 1.1 },
      { id: "playpen", name: "Bút bi", name_en: "Ballpoint", css: "'Playpen Sans', cursive", scale: 0.95 },
      { id: "ooohbaby", name: "Nét mảnh", name_en: "Fine pen", css: "'Oooh Baby', cursive", scale: 1.35 },
      { id: "mynerve", name: "Nắn nót", name_en: "Careful hand", css: "'Mynerve', cursive", scale: 1.1 },
      { id: "badscript", name: "Viết vội", name_en: "Quick scribble", css: "'Bad Script', cursive", scale: 1.2 },
      { id: "squarepeg", name: "Bút chì", name_en: "Pencil", css: "'Square Peg', cursive", scale: 1.75 },
      { id: "pangolin", name: "Ngộ nghĩnh", name_en: "Playful", css: "'Pangolin', cursive", scale: 1.05 }
    ],
    // Mọi font ở trên đều có bộ chữ tiếng Việt trên Google Fonts. Thêm font mới thì kiểm tra điều đó trước.
    papers: [
      { id: "parchment", name: "Giấy da cũ", name_en: "Old parchment" },
      { id: "marble", name: "Cẩm thạch", name_en: "Marble" },
      { id: "night", name: "Đêm sao", name_en: "Starry night" },
      { id: "rose", name: "Hồng phấn", name_en: "Blush pink" },
      { id: "kraft", name: "Giấy kraft nâu", name_en: "Brown kraft" },
      { id: "papyrus", name: "Giấy cói Ai Cập", name_en: "Papyrus" },
      { id: "sea", name: "Biển Aegean", name_en: "Aegean sea" },
      { id: "forest", name: "Rừng ô liu", name_en: "Olive grove" },
      { id: "ember", name: "Giấy cháy mép", name_en: "Burnt edges" }
    ]
  }
};
