/* Chữ trên giao diện, tiếng Việt và tiếng Anh.
   Muốn sửa chữ nào trên trang thì sửa ở đây. Chế độ "Song ngữ" dùng giao diện tiếng Việt. */
(function () {
  const STRINGS = {
    vi: {
      tab_generator: "Bốc câu hỏi", tab_letter: "Viết thư", tab_library: "Tất cả câu hỏi",
      asker: "Người hỏi", target: "Người được hỏi", ph_annie: "vd. Annie", ph_leo: "vd. Leo",
      topics: "Chủ đề", topics_hint: "(không chọn = tất cả)",
      location: "Địa điểm", situation: "Hoàn cảnh", class: "Class của người được hỏi",
      draw: "Bốc câu hỏi", empty: "Chọn vài thiết lập rồi bấm <strong>Bốc câu hỏi</strong>.",
      reroll_q: "Đổi câu khác, giữ bối cảnh", reroll_all: "Bốc lại tất cả", copy: "Sao chép",
      copy_link: "Chép link câu hỏi", to_letter: "Viết thành thư ✎", recent: "Vừa bốc",
      all_classes: "Mọi class", random: "Ngẫu nhiên", none: "Không dùng", all_topics: "Mọi chủ đề",
      no_match: "Không có câu hỏi nào khớp với bộ lọc. Thử bỏ bớt chủ đề hoặc class.",
      copied: "Đã sao chép ✓", copy_failed: "Không sao chép được", link_copied: "Đã chép link ✓",
      click_to_view: "Bấm để xem lại", count: "{n} câu", ph_search: "Tìm trong câu hỏi…",
      kind_letter: "Thư", kind_card: "Thiệp", l_to: "Gửi", l_from: "Từ", l_question: "Câu hỏi",
      ph_question: "Bốc một câu ở tab Bốc câu hỏi, hoặc tự viết", l_body: "Lời nhắn / câu trả lời",
      ph_body: "Viết gì đó cho người nhận…", l_place: "Viết tại", optional: "(không bắt buộc)",
      ph_place: "vd. Bên đống lửa trại", l_font: "Nét chữ", l_paper: "Giấy",
      l_share: "Sao chép link gửi thư", l_png: "Tải ảnh PNG", l_copytext: "Sao chép chữ",
      read_reply: "Viết câu trả lời", l_mode: "Bạn viết với vai", mode_ask: "Người hỏi: gửi câu hỏi", mode_answer: "Người trả lời: viết câu trả lời", st_link_answer: "Đã sao chép link. Gửi link này lại cho người hỏi là họ đọc được câu trả lời.", read_reply_again: "Viết tiếp câu trả lời",
      reply_intro: "Viết câu trả lời cho câu hỏi bạn nhận được (có thể sửa lại câu hỏi). Xong thì gửi link lại cho người hỏi.",
      r_body: "Câu trả lời của bạn", ph_answer: "Viết câu trả lời…", r_share: "Sao chép link gửi câu trả lời",
      r_back: "Xem lại thư gốc", st_reply_link: "Đã sao chép link. Gửi link này lại cho người hỏi là họ đọc được câu trả lời.",
      st_reply_empty: "Hãy viết câu trả lời trước đã.", read_home: "Bốc câu hỏi của riêng mình",
      st_link: "Đã sao chép link. Gửi link này cho người nhận là họ đọc được thư.",
      st_text: "Đã sao chép nội dung thư.", st_making: "Đang tạo ảnh…",
      st_made: "Đã tạo ảnh. Nếu trình duyệt không tự tải về, hãy dùng nút Sao chép link.",
      st_img_fail: "Không tạo được ảnh: ", st_copy_fail: "Trình duyệt không cho sao chép. Hãy thử lại trên trang GitHub Pages.",
    },
    en: {
      tab_generator: "Draw a question", tab_letter: "Write a letter", tab_library: "All questions",
      asker: "Asker", target: "Asked", ph_annie: "e.g. Annie", ph_leo: "e.g. Leo",
      topics: "Topics", topics_hint: "(none = all)",
      location: "Place", situation: "Situation", class: "Class of the one being asked",
      draw: "Draw a question", empty: "Pick a few settings, then press <strong>Draw a question</strong>.",
      reroll_q: "New question, same scene", reroll_all: "Redraw everything", copy: "Copy",
      copy_link: "Copy question link", to_letter: "Turn into a letter ✎", recent: "Recently drawn",
      all_classes: "All classes", random: "Random", none: "None", all_topics: "All topics",
      no_match: "No question matches these filters. Try removing a topic or the class.",
      copied: "Copied ✓", copy_failed: "Couldn't copy", link_copied: "Link copied ✓",
      click_to_view: "Click to view again", count: "{n} questions", ph_search: "Search questions…",
      kind_letter: "Letter", kind_card: "Card", l_to: "To", l_from: "From", l_question: "Question",
      ph_question: "Draw one on the first tab, or write your own", l_body: "Message / answer",
      ph_body: "Write something to them…", l_place: "Written at", optional: "(optional)",
      ph_place: "e.g. By the campfire", l_font: "Handwriting", l_paper: "Paper",
      l_share: "Copy letter link", l_png: "Download PNG", l_copytext: "Copy text",
      read_reply: "Write your answer", l_mode: "You are writing as", mode_ask: "The asker: send a question", mode_answer: "The answerer: write your answer", st_link_answer: "Link copied. Send it back so they can read your answer.", read_reply_again: "Write back",
      reply_intro: "Write your answer to the question you received (you can edit the question too), then send the link back.",
      r_body: "Your answer", ph_answer: "Write your answer…", r_share: "Copy answer link",
      r_back: "See the original letter", st_reply_link: "Link copied. Send it back so they can read your answer.",
      st_reply_empty: "Write your answer first.", read_home: "Draw my own question",
      st_link: "Link copied. Send it to them and they can read your letter.",
      st_text: "Letter text copied.", st_making: "Creating image…",
      st_made: "Image created. If it didn't download, use the Copy link button instead.",
      st_img_fail: "Couldn't create the image: ", st_copy_fail: "Your browser blocked copying. Try again on the GitHub Pages site.",
    },
  };

  let ui = "vi";
  window.t = (key, vars) => {
    let s = (STRINGS[ui] && STRINGS[ui][key]) || STRINGS.vi[key] || key;
    if (vars) Object.entries(vars).forEach(([k, v]) => (s = s.replace(`{${k}}`, v)));
    return s;
  };
  window.uiLang = () => ui;

  // Gọi khi đổi ngôn ngữ: "en" dùng giao diện tiếng Anh, còn lại tiếng Việt.
  window.applyI18n = (lang) => {
    ui = lang === "en" ? "en" : "vi";
    document.documentElement.lang = ui;
    document.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
    document.querySelectorAll("[data-i18n-html]").forEach((el) => (el.innerHTML = t(el.dataset.i18nHtml)));
    document.querySelectorAll("[data-i18n-ph]").forEach((el) => (el.placeholder = t(el.dataset.i18nPh)));
    document.dispatchEvent(new CustomEvent("hbc:lang", { detail: ui }));
  };
})();
