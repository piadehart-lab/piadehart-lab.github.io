  /* =========================================================
     بانک محتوای سایت (به‌سادگی می‌توانید آثار واقعی خود را جایگزین کنید)
     ========================================================= */
  const SITE_DATA = window.SITE_DATA;

  /* مدیریت علاقه‌مندی‌ها در LocalStorage */
  let savedIds = JSON.parse(localStorage.getItem("piadeh_saved") || "[]");
  let userWorks = JSON.parse(localStorage.getItem("piadeh_user_works") || "[]");
  if(userWorks.length){ SITE_DATA.poems = [...userWorks, ...SITE_DATA.poems]; }

  let currentFilter = "all";
  let currentReaderText = "";
  let readerFontSize = 21;

  document.getElementById("yearNow").textContent = new Date().getFullYear();

  /* رندر دفتر شعر */
  function renderPoetry(){
    const grid = document.getElementById("poetryGrid");
    const list = SITE_DATA.poems.filter(item => {
      if(currentFilter === "all") return true;
      if(currentFilter === "saved") return savedIds.includes(item.id);
      return item.category === currentFilter;
    });

    if(!list.length){
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:var(--muted);padding:34px;border:1px dashed var(--line-soft);border-radius:14px">موردی در این بخش یافت نشد. می‌توانید روی دکمه «+ ثبت شعر یا دل‌نوشته» کلیک کنید.</div>`;
      return;
    }

    grid.innerHTML = list.map(p => {
      const liked = savedIds.includes(p.id);
      return `
        <article class="lit-card">
          <div>
            <div class="lit-meta">
              <span class="badge">${p.category}</span>
              <span>${p.date}</span>
            </div>
            <h3>${p.title}</h3>
            <p class="lit-excerpt">${p.body}</p>
          </div>
          <div class="lit-foot">
            <button class="btn sm ghost" onclick="openReader('poem','${p.id}')">مطالعه کامل ←</button>
            <button class="like-btn ${liked ? 'liked' : ''}" onclick="toggleSave('${p.id}')" aria-label="نشان کردن">
              ${liked ? '★ نشان‌شده' : '☆ ذخیره'}
            </button>
          </div>
        </article>`;
    }).join("");
  }

  document.getElementById("poetryTabs").addEventListener("click", e => {
    const btn = e.target.closest(".tab");
    if(!btn) return;
    document.querySelectorAll("#poetryTabs .tab").forEach(t => t.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    renderPoetry();
  });

  function toggleSave(id){
    if(savedIds.includes(id)){
      savedIds = savedIds.filter(x => x !== id);
      showToast("از نشان‌شده‌ها حذف شد");
    } else {
      savedIds.push(id);
      showToast("در بخش نشان‌شده‌ها ذخیره شد ★");
    }
    localStorage.setItem("piadeh_saved", JSON.stringify(savedIds));
    renderPoetry();
  }

  /* رندر آثار صوتی */
  function renderWorks(){
    const grid = document.getElementById("worksGrid");
    grid.innerHTML = SITE_DATA.tracks.map(t => `
      <button class="work" id="work-${t.id}"
        style="${t.img ? `background-image:url('${t.img}'),linear-gradient(145deg,#2a1d10,#090705)` : ''}"
        onclick="playTrack('${t.id}')">
        <div class="play">▶</div>
        <div class="info"><h3>${t.title}</h3><small>${t.artist} · قطعهٔ صوتی</small></div>
      </button>
    `).join("");
  }

  /* رندر گالری هنر */
  function renderGallery(){
    const grid = document.getElementById("galleryGrid");
    grid.innerHTML = SITE_DATA.artworks.map(a => `
      <div class="art-item" onclick="openArt('${a.id}')">
        ${a.img ? `<img src="${a.img}" alt="${a.title}" loading="lazy" onerror="this.hidden=true">` : ""}
        <div class="art-cap"><h4>${a.title}</h4><span>${a.artist}</span></div>
      </div>
    `).join("");
  }

  /* رندر مقالات */
  function renderArticles(){
    const grid = document.getElementById("articlesGrid");
    grid.innerHTML = SITE_DATA.articles.map(ar => `
      <article class="article-card">
        <div>
          <div class="lit-meta"><span class="badge">مقاله ادبی</span><span>${ar.readTime}</span></div>
          <h3>${ar.title}</h3>
          <p>${ar.summary}</p>
        </div>
        <div><button class="btn sm ghost" onclick="openReader('article','${ar.id}')">خواندن مقاله ←</button></div>
      </article>
    `).join("");
  }

  /* پنجره مطالعه (Reader Modal) */
  function openReader(type, id){
    const item = type === "poem"
      ? SITE_DATA.poems.find(x => x.id === id)
      : SITE_DATA.articles.find(x => x.id === id);
    if(!item) return;

    document.getElementById("readerTitle").textContent = item.title;
    document.getElementById("readerSubtitle").textContent = type === "poem"
      ? `${item.category} · اثر ${item.author} (${item.date})`
      : `مقاله ادبی · ${item.readTime}`;
    const bodyEl = document.getElementById("readerBody");
    bodyEl.textContent = item.body;
    bodyEl.style.fontSize = readerFontSize + "px";
    currentReaderText = `${item.title}\n\n${item.body}\n\n— PiadehArt`;
    openModal("readerModal");
  }

  function changeFontSize(delta){
    readerFontSize = Math.min(30, Math.max(15, readerFontSize + delta));
    document.getElementById("readerBody").style.fontSize = readerFontSize + "px";
  }

  function copyCurrentText(){
    navigator.clipboard?.writeText(currentReaderText).then(() => showToast("متن در حافظه کپی شد"));
  }

  function shareCurrentText(){
    if(navigator.share){
      navigator.share({ title: document.getElementById("readerTitle").textContent, text: currentReaderText }).catch(()=>{});
    } else {
      copyCurrentText();
    }
  }

  /* گالری لایت‌باکس */
  function openArt(id){
    const art = SITE_DATA.artworks.find(x => x.id === id);
    if(!art) return;
    document.getElementById("artModalTitle").textContent = art.title;
    const image = document.getElementById("artModalImg");
    image.hidden = !art.img;
    if(art.img) image.src = art.img;
    document.getElementById("artModalDesc").textContent = art.desc;
    openModal("artModal");
  }

  /* پخش‌کننده صوتی */
  const audioEl = new Audio();
  let isPlaying = false;
  let activeTrackId = null;
  const seekBar = document.getElementById("seekBar");

  function formatTime(seconds){
    if(!Number.isFinite(seconds)) return "00:00";
    const minutes = String(Math.floor(seconds / 60)).padStart(2,"0");
    const remainder = String(Math.floor(seconds % 60)).padStart(2,"0");
    return `${minutes}:${remainder}`;
  }

  function updatePlayerProgress(){
    const duration = audioEl.duration;
    document.getElementById("currentTime").textContent = formatTime(audioEl.currentTime);
    if(Number.isFinite(duration)){
      document.getElementById("totalTime").textContent = formatTime(duration);
      seekBar.value = duration ? Math.round((audioEl.currentTime / duration) * 100) : 0;
    }
  }

  function updatePlaybackButtons(){
    document.getElementById("playerToggleBtn").textContent = isPlaying ? "❚❚" : "▶";
    document.querySelectorAll(".work").forEach(card => {
      const selected = card.id === "work-" + activeTrackId;
      card.classList.toggle("playing", selected);
      card.querySelector(".play").textContent = selected && isPlaying ? "❚❚" : "▶";
    });
  }

  audioEl.addEventListener("timeupdate", updatePlayerProgress);
  audioEl.addEventListener("loadedmetadata", updatePlayerProgress);
  audioEl.addEventListener("ended", () => {
    isPlaying = false;
    updatePlaybackButtons();
  });
  audioEl.addEventListener("error", () => {
    if(!activeTrackId) return;
    isPlaying = false;
    updatePlaybackButtons();
    const track = SITE_DATA.tracks.find(item => item.id === activeTrackId);
    showToast(`بارگذاری فایل صوتی «${track.title}» ناموفق بود؛ مسیر فایل را بررسی کنید.`);
  });
  seekBar.addEventListener("input", () => {
    if(Number.isFinite(audioEl.duration)){
      audioEl.currentTime = (Number(seekBar.value) / 100) * audioEl.duration;
    }
  });

  async function playTrack(id){
    const track = SITE_DATA.tracks.find(t => t.id === id);
    if(!track) return;

    if(activeTrackId === id){
      await togglePlayState();
      return;
    }
    if(!track.audio){
      showToast(`برای «${track.title}» هنوز فایل صوتی ثبت نشده است.`);
      return;
    }

    audioEl.pause();
    activeTrackId = id;
    document.getElementById("playerTitle").textContent = track.title;
    document.getElementById("playerMeta").textContent = track.artist;
    document.getElementById("totalTime").textContent = "00:00";
    document.getElementById("currentTime").textContent = "00:00";
    seekBar.value = 0;
    document.getElementById("playerBar").classList.add("show");
    audioEl.src = track.audio;
    audioEl.load();

    try{
      await audioEl.play();
      isPlaying = true;
    } catch(error){
      isPlaying = false;
      if(error.name !== "NotSupportedError"){
        showToast(`پخش «${track.title}» آغاز نشد؛ فایل صوتی را بررسی کنید.`);
      }
    }
    updatePlaybackButtons();
  }

  async function togglePlayState(){
    if(!activeTrackId) return;
    if(isPlaying){
      audioEl.pause();
      isPlaying = false;
      updatePlaybackButtons();
      return;
    }
    try{
      await audioEl.play();
      isPlaying = true;
    } catch(error){
      isPlaying = false;
      showToast("پخش ادامه پیدا نکرد؛ فایل صوتی یا دسترسی مرورگر را بررسی کنید.");
    }
    updatePlaybackButtons();
  }

  function closePlayer(){
    isPlaying = false;
    activeTrackId = null;
    audioEl.pause();
    audioEl.removeAttribute("src");
    audioEl.load();
    seekBar.value = 0;
    document.getElementById("currentTime").textContent = "00:00";
    document.getElementById("playerBar").classList.remove("show");
    updatePlaybackButtons();
  }

  /* جستجوی زنده */
  function openSearch(){
    openModal("searchModal");
    setTimeout(() => document.getElementById("liveSearchInput").focus(), 100);
    runSearch("");
  }

  function runSearch(q){
    const query = q.trim().toLowerCase();
    const results = [];
    SITE_DATA.poems.forEach(p => {
      if(!query || p.title.toLowerCase().includes(query) || p.body.toLowerCase().includes(query)){
        results.push({ label: p.title, type: p.category, action: () => { closeModal("searchModal"); openReader("poem", p.id); } });
      }
    });
    SITE_DATA.articles.forEach(a => {
      if(!query || a.title.toLowerCase().includes(query) || a.body.toLowerCase().includes(query)){
        results.push({ label: a.title, type: "مقاله", action: () => { closeModal("searchModal"); openReader("article", a.id); } });
      }
    });
    SITE_DATA.tracks.forEach(t => {
      if(!query || t.title.toLowerCase().includes(query)){
        results.push({ label: t.title, type: "موسیقی", action: () => { closeModal("searchModal"); playTrack(t.id); } });
      }
    });

    const box = document.getElementById("searchResults");
    if(!results.length){
      box.innerHTML = `<p style="color:var(--muted);text-align:center">نتیجه‌ای برای «${q}» پیدا نشد.</p>`;
      return;
    }
    box.innerHTML = results.map((r, i) => `
      <div class="search-result" data-idx="${i}">
        <span>${r.label}</span>
        <span class="badge">${r.type}</span>
      </div>
    `).join("");
    box.querySelectorAll(".search-result").forEach((el, idx) => {
      el.onclick = results[idx].action;
    });
  }
  document.getElementById("liveSearchInput").addEventListener("input", e => runSearch(e.target.value));

  /* گفتگوی پیاده‌یار */
  function openYarChat(){ openModal("yarModal"); }
  function sendQuickPrompt(text){
    document.getElementById("yarInput").value = text;
    document.getElementById("yarForm").dispatchEvent(new Event("submit"));
  }
  document.getElementById("yarForm").addEventListener("submit", e => {
    e.preventDefault();
    const input = document.getElementById("yarInput");
    const q = input.value.trim();
    if(!q) return;
    appendChat(q, "user");
    input.value = "";
    setTimeout(() => appendChat(generateYarReply(q), "bot"), 450);
  });

  function appendChat(text, role){
    const box = document.getElementById("yarChatBox");
    const div = document.createElement("div");
    div.className = `msg ${role}`;
    div.textContent = text;
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  }

  function generateYarReply(q){
    if(q.includes("قافیه") || q.includes("باران"))
      return "واژه‌های هم‌آهنگ برای «باران»: یاران، بهاران، خیابان، پنهان، طوفان، بیابان، سرگردان. می‌توانید با تصویرِ «جاده و کفش‌های خیس» شروع کنید.";
    if(q.includes("شب") || q.includes("تنهایی"))
      return "ایده شعر: «شب تنها زمانی تاریک است که واژه‌ای برای روشن کردنش نداشته باشی؛ از صدای ساعت دیواری یا بخار چایِ سردشده روی میز بنویس.»";
    if(q.includes("رهایی"))
      return "رهایی در شعر، از لحظه‌ای شروع می‌شود که از ترسِ قضاوت دست برداری و همان سطری را بنویسی که سال‌هاست در گلو نگه داشته‌ای.";
    return "واژه‌هایت را دنبال می‌کنم؛ اگر می‌خواهی روی وزن، تصویرسازی یا پایان‌بندی یک شعر کار کنیم، چند سطر از نوشته‌ات را اینجا بنویس تا با هم بررسی‌اش کنیم.";
  }

  /* ارسال اثر جدید توسط نویسنده */
  function openSubmitModal(){ openModal("submitModal"); }
  document.getElementById("submitWorkForm").addEventListener("submit", e => {
    e.preventDefault();
    const newPoem = {
      id: "u" + Date.now(),
      author: document.getElementById("subAuthor").value.trim(),
      category: document.getElementById("subCategory").value,
      title: document.getElementById("subTitle").value.trim(),
      body: document.getElementById("subBody").value.trim(),
      date: "ارسال‌شده اکنون"
    };
    SITE_DATA.poems.unshift(newPoem);
    userWorks.unshift(newPoem);
    localStorage.setItem("piadeh_user_works", JSON.stringify(userWorks));
    renderPoetry();
    e.target.reset();
    closeModal("submitModal");
    showToast("اثر شما با موفقیت در دفتر سایت ثبت شد ✍");
    document.getElementById("poetry").scrollIntoView({ behavior:"smooth" });
  });

  /* خبرنامه */
  document.getElementById("newsletterForm").addEventListener("submit", e => {
    e.preventDefault();
    const email = document.getElementById("newsletterEmail").value.trim();
    if(!email) return;
    localStorage.setItem("piadeh_newsletter", email);
    e.target.reset();
    showToast("عضویت شما در خبرنامه پیاده‌آرت ثبت شد ✓");
  });

  /* کنترل مودال‌ها، منوی کشویی و اعلان */
  function openDrawer(){
    document.getElementById("drawer").classList.add("open");
    document.body.classList.add("no-scroll");
  }
  function closeDrawer(){
    document.getElementById("drawer").classList.remove("open");
    document.body.classList.remove("no-scroll");
  }
  function openModal(id){
    document.getElementById(id).classList.add("open");
    document.body.classList.add("no-scroll");
  }
  function closeModal(id){
    document.getElementById(id).classList.remove("open");
    document.body.classList.remove("no-scroll");
  }
  document.addEventListener("keydown", e => {
    if(e.key === "Escape"){
      closeDrawer();
      document.querySelectorAll(".modal-backdrop.open").forEach(m => m.classList.remove("open"));
      document.body.classList.remove("no-scroll");
    }
  });

  let toastTimer;
  function showToast(msg){
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 3200);
  }

  /* اجرای اولیه */
  renderPoetry();
  renderWorks();
  renderGallery();
  renderArticles();
