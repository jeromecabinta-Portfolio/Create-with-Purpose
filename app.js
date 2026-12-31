/* ==========================================================================
   JEROME CABINTA PORTFOLIO — INTERACTIVE ENGINE
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  if (typeof lucide !== "undefined") {
    lucide.createIcons();
  }

  /* ------------------------------------------------------------------------
     1. Toast Notification Helper
     ------------------------------------------------------------------------ */
  const toastContainer = document.getElementById("toast-container");
  function showToast(message) {
    if (!toastContainer) return;
    const toast = document.createElement("div");
    toast.className = "toast-item";
    toast.style.cssText =
      "background:#18181e;color:#f5f5f7;border:1px solid rgba(212,255,63,0.45);padding:12px 16px;border-radius:8px;font-family:'Space Grotesk',monospace;font-size:0.8rem;box-shadow:0 10px 30px rgba(0,0,0,0.6);margin-top:8px;";
    toast.textContent = message;
    toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transition = "opacity 0.25s ease";
      setTimeout(() => toast.remove(), 260);
    }, 3200);
  }

  /* ------------------------------------------------------------------------
     2. Top Announcement Bar & Sticky Header State
     ------------------------------------------------------------------------ */
  const announcementBar = document.getElementById("announcement-bar");
  const closeAnnouncementBtn = document.getElementById("close-announcement-btn");
  if (closeAnnouncementBtn && announcementBar) {
    closeAnnouncementBtn.addEventListener("click", () => {
      announcementBar.style.display = "none";
    });
  }

  const stickyWrap = document.getElementById("tt-sticky-nav-wrapper");
  const siteHeader = document.getElementById("site-header");
  const dockItems = document.querySelectorAll(".tt-dock-item");
  const trackedSectionIds = [
    "hero",
    "results",
    "client-work",
    "roast-spec",
    "reels",
    "calendar",
    "analytics",
    "experience",
    "certifications",
    "concept-archive",
    "testimonials",
    "contact",
  ];
  const trackedSections = trackedSectionIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  let scrollLockUntil = 0;

  function setActiveNavTarget(targetId) {
    // Map sections cleanly to the 5 dock buttons when exact match exists, or nearest context
    const dockTarget =
      targetId === "results"
        ? "hero"
        : ["hero", "client-work", "roast-spec", "reels", "contact"].includes(targetId)
          ? targetId
          : "";

    dockItems.forEach((item) => {
      const hrefId = (item.getAttribute("href") || "").replace("#", "");
      item.classList.toggle("active", Boolean(dockTarget && hrefId === dockTarget));
    });
  }

  function updateScrollSpy() {
    const scrolled = window.scrollY > 24;
    if (stickyWrap) stickyWrap.classList.toggle("scrolled", scrolled);
    if (siteHeader) siteHeader.classList.toggle("scrolled", scrolled);

    if (Date.now() < scrollLockUntil) return;

    const nearBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80;
    if (nearBottom) {
      setActiveNavTarget("contact");
      return;
    }

    const offset = (stickyWrap ? stickyWrap.offsetHeight : 120) + 40;
    let currentId = "hero";
    for (const sec of trackedSections) {
      if (sec.getBoundingClientRect().top <= offset) {
        currentId = sec.id;
      }
    }
    setActiveNavTarget(currentId);
  }

  window.addEventListener("scroll", updateScrollSpy, { passive: true });
  updateScrollSpy();

  // Accurate click-scroll + immediate active highlight for bottom dock
  document.querySelectorAll(".tt-dock-item").forEach((link) => {
    link.addEventListener("click", (e) => {
      const href = link.getAttribute("href") || "";
      if (!href.startsWith("#")) return;
      const targetId = href.slice(1);
      const targetEl = document.getElementById(targetId);
      if (!targetEl) return;

      e.preventDefault();
      scrollLockUntil = Date.now() + 750;
      setActiveNavTarget(targetId);

      if (targetId === "hero") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        const headerOffset = (stickyWrap ? stickyWrap.offsetHeight : 120) + 12;
        const y = targetEl.getBoundingClientRect().top + window.scrollY - headerOffset;
        window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
      }
    });
  });

  /* ------------------------------------------------------------------------
     3. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const mobileToggleBtn = document.getElementById("mobile-toggle-btn");
  const mobileCloseBtn = document.getElementById("mobile-close-btn");
  const mobileOverlay = document.getElementById("mobile-menu-overlay");
  const mobileDrawer = document.getElementById("mobile-menu-drawer");
  const iconOpen = document.getElementById("menu-icon-open");
  const iconClose = document.getElementById("menu-icon-close");

  function setDrawerOpen(isOpen) {
    if (!mobileDrawer || !mobileOverlay) return;
    mobileDrawer.classList.toggle("open", isOpen);
    mobileOverlay.classList.toggle("open", isOpen);
    if (iconOpen) iconOpen.style.display = isOpen ? "none" : "block";
    if (iconClose) iconClose.style.display = isOpen ? "block" : "none";
  }

  if (mobileToggleBtn) {
    mobileToggleBtn.addEventListener("click", () => {
      const open = mobileDrawer && mobileDrawer.classList.contains("open");
      setDrawerOpen(!open);
    });
  }
  if (mobileCloseBtn) mobileCloseBtn.addEventListener("click", () => setDrawerOpen(false));
  if (mobileOverlay) mobileOverlay.addEventListener("click", () => setDrawerOpen(false));
  document.querySelectorAll(".mobile-nav-link").forEach((link) => {
    link.addEventListener("click", () => setDrawerOpen(false));
  });

  /* ------------------------------------------------------------------------
     4. Hero Showcase Card Switcher
     ------------------------------------------------------------------------ */
  const heroSwitchBtns = document.querySelectorAll(".hero-switch-btn");
  const heroImg = document.getElementById("hero-showcase-img");
  const heroBadge = document.getElementById("hero-showcase-badge");
  const heroCapTitle = document.getElementById("hero-caption-title");
  const heroCapSub = document.getElementById("hero-caption-sub");

  heroSwitchBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      heroSwitchBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      if (heroImg && btn.dataset.img) heroImg.src = btn.dataset.img;
      if (heroBadge && btn.dataset.badge) heroBadge.textContent = btn.dataset.badge;
      if (heroCapTitle && btn.dataset.title) heroCapTitle.textContent = btn.dataset.title;
      if (heroCapSub && btn.dataset.sub) heroCapSub.textContent = btn.dataset.sub;
    });
  });

  /* ------------------------------------------------------------------------
     5. Universal Lightbox Modal (Images & Playable Videos)
     ------------------------------------------------------------------------ */
  const lightbox = document.getElementById("portfolio-lightbox");
  const lightboxMedia = document.getElementById("lightbox-media");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxDesc = document.getElementById("lightbox-desc");
  const lightboxCloseBtn = document.getElementById("lightbox-close-btn");

  function openLightbox({ type, src, title, desc }) {
    if (!lightbox || !lightboxMedia || !src) return;
    // Pause any playing background/inline videos before opening modal
    document.querySelectorAll("section video").forEach((v) => {
      if (!v.classList.contains("stage-bg")) v.pause();
    });

    if (lightboxTitle) lightboxTitle.textContent = title || "Portfolio Deliverable";
    if (lightboxDesc) lightboxDesc.textContent = desc || "";
    lightboxMedia.innerHTML = "";

    if (type === "video") {
      const video = document.createElement("video");
      video.src = src;
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      video.style.width = "100%";
      video.style.maxHeight = "66vh";
      lightboxMedia.appendChild(video);
    } else {
      const img = document.createElement("img");
      img.src = src;
      img.alt = title || "Portfolio Preview";
      lightboxMedia.appendChild(img);
    }

    lightbox.classList.add("open");
  }

  function closeLightbox() {
    if (!lightbox || !lightboxMedia) return;
    const activeVideo = lightboxMedia.querySelector("video");
    if (activeVideo) {
      activeVideo.pause();
      activeVideo.src = "";
    }
    lightboxMedia.innerHTML = "";
    lightbox.classList.remove("open");
  }

  document.addEventListener("click", (e) => {
    const trigger = e.target.closest(".lightbox-trigger");
    if (!trigger) return;
    e.preventDefault();
    openLightbox({
      type: trigger.dataset.type || "image",
      src: trigger.dataset.src,
      title: trigger.dataset.title,
      desc: trigger.dataset.desc,
    });
  });

  if (lightboxCloseBtn) lightboxCloseBtn.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
  });

  /* ------------------------------------------------------------------------
     6. Roast & Co. Spec Case Study — Interactive 5-Slide Carousel & Story Poll
     ------------------------------------------------------------------------ */
  const roastSlides = [
    "1. Pick your roast profile & grind preference in 30 seconds.",
    "2. Roasted fresh in small Seattle batches the morning after you order.",
    "3. Delivered to your doorstep in 72 hours — zero grocery-shelf staleness.",
    "4. Brew guide + tasting notes card included inside every monthly box.",
    "5. Skip, swap origins, or cancel anytime — tap link in bio to start.",
  ];
  let roastSlideIdx = 0;
  const roastSlideCounter = document.getElementById("roast-carousel-counter");
  const roastSlideText = document.getElementById("roast-carousel-text");
  const roastPrev = document.getElementById("roast-slide-prev");
  const roastNext = document.getElementById("roast-slide-next");

  function renderRoastSlide() {
    if (roastSlideCounter) roastSlideCounter.textContent = `Slide ${roastSlideIdx + 1} / ${roastSlides.length}`;
    if (roastSlideText) roastSlideText.textContent = roastSlides[roastSlideIdx];
  }
  if (roastPrev) {
    roastPrev.addEventListener("click", () => {
      roastSlideIdx = (roastSlideIdx - 1 + roastSlides.length) % roastSlides.length;
      renderRoastSlide();
    });
  }
  if (roastNext) {
    roastNext.addEventListener("click", () => {
      roastSlideIdx = (roastSlideIdx + 1) % roastSlides.length;
      renderRoastSlide();
    });
  }

  const pollBtns = document.querySelectorAll(".roast-poll-btn[data-vote]");
  const pollStatus = document.getElementById("roast-poll-status");
  pollBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      pollBtns.forEach((b) => b.classList.remove("voted"));
      btn.classList.add("voted");
      const choice = btn.dataset.vote === "dark" ? "Dark Roast — 64%" : "Medium Roast — 36%";
      if (pollStatus) {
        pollStatus.textContent = `Voted (${choice}) • Triggers Story reply & DM sample offer`;
      }
    });
  });

  /* ------------------------------------------------------------------------
     7. Client Work Full Archive (30+ Official Ads, Collapsed by Default)
     ------------------------------------------------------------------------ */
  const clientArchiveBtn = document.getElementById("toggle-client-archive-btn");
  const clientArchiveGrid = document.getElementById("client-full-archive-grid");
  const clientArchiveCaret = document.getElementById("client-archive-caret");
  let clientArchiveRendered = false;

  function buildClientArchiveItems() {
    const items = [];
    for (let i = 5; i <= 32; i++) {
      items.push({
        src: `assets/portfolio/Social Media Ads/calvary baptist church/${i}.png`,
        org: "Calvary Baptist",
        title: `Ministry Campaign Graphic #${i}`,
        desc: "Weekly service outreach, fellowship announcement, or sermon series ad designed for FB/IG.",
        meta: "Format: 1:1 • Platform: FB/IG",
      });
    }
    for (let i = 33; i <= 40; i++) {
      items.push({
        src: `assets/portfolio/Social Media Ads/calvary baptist church/${i}.jpg`,
        org: "Calvary Baptist",
        title: `Event Outreach Ad #${i}`,
        desc: "Community event promotion formatted for mobile social feeds.",
        meta: "Format: 1:1 • Platform: FB/IG",
      });
    }
    const agapeExtras = [
      { file: "AGAPE ads 2.png", title: "Agape Product Showcase Ad #2", org: "Agape" },
      { file: "AGAPE ADS3.png", title: "Agape Commercial Offer Ad #3", org: "Agape" },
      { file: "AGAPE business ADS 2.png", title: "Agape Residential Services Ad", org: "Agape" },
      { file: "agape_ad1.png", title: "Agape Roofing Promo #1", org: "Agape" },
      { file: "agape_ad2.png", title: "Agape Roofing Promo #2", org: "Agape" },
      { file: "agape_ad3.png", title: "Agape Roofing Promo #3", org: "Agape" },
      { file: "church_ad_2.png", title: "Agape Ministry Flyer #2", org: "Agape Ministries" },
      { file: "church_ad_3.png", title: "Agape Ministry Flyer #3", org: "Agape Ministries" },
      { file: "church_ad_4.png", title: "Agape Ministry Flyer #4", org: "Agape Ministries" },
      { file: "church_ad_5.png", title: "Agape Ministry Flyer #5", org: "Agape Ministries" },
    ];
    agapeExtras.forEach((a) => {
      items.push({
        src: `assets/portfolio/SMM/Agape/${a.file}`,
        org: a.org,
        title: a.title,
        desc: `Contracted deliverable for ${a.org}. Designed for feed clarity and local engagement.`,
        meta: "Format: 1:1 • Platform: FB/IG",
      });
    });
    return items;
  }

  function renderCardHTML(item, badgeType, badgeLabel) {
    const safeTitle = item.title.replace(/"/g, "&quot;");
    const safeDesc = item.desc.replace(/"/g, "&quot;");
    return `
      <article class="work-card lightbox-trigger" data-category="${item.category || ""}"
        data-type="image" data-src="${item.src}" data-title="${safeTitle}" data-desc="${safeDesc}">
        <div class="work-card-media ${item.wide ? "wide" : ""}">
          <img src="${item.src}" alt="${safeTitle}" loading="lazy" />
          <div class="work-card-zoom"><span class="work-card-zoom-pill">View</span></div>
        </div>
        <div class="work-card-body">
          <div class="work-badge-row">
            <span class="work-type-pill ${badgeType}">${badgeLabel}</span>
            <span class="work-org-tag">${item.org}</span>
          </div>
          <h3 class="work-title">${item.title}</h3>
          <p class="work-caption">${item.desc}</p>
          ${item.meta ? `<div class="work-meta-line">${item.meta}</div>` : ""}
        </div>
      </article>
    `;
  }

  if (clientArchiveBtn && clientArchiveGrid) {
    clientArchiveBtn.addEventListener("click", () => {
      if (!clientArchiveRendered) {
        const items = buildClientArchiveItems();
        clientArchiveGrid.innerHTML = items.map((item) => renderCardHTML(item, "client", "Client Work")).join("");
        clientArchiveRendered = true;
      }
      const isHidden = clientArchiveGrid.style.display === "none";
      clientArchiveGrid.style.display = isHidden ? "grid" : "none";
      clientArchiveBtn.setAttribute("aria-expanded", String(isHidden));
      clientArchiveBtn.querySelector("span").textContent = isHidden
        ? "Collapse archive (30+)"
        : "View full archive (30+)";
      if (clientArchiveCaret) {
        clientArchiveCaret.style.transform = isHidden ? "rotate(180deg)" : "rotate(0deg)";
        clientArchiveCaret.style.transition = "transform 0.2s ease";
      }
    });
  }

  /* ------------------------------------------------------------------------
     8. Concept Archive (Curated Top 8 + Collapsed Full Archive with Filters)
     ------------------------------------------------------------------------ */
  const conceptToggleBtn = document.getElementById("toggle-concept-archive-btn");
  const conceptArchiveWrap = document.getElementById("concept-archive-wrap");
  const conceptFullGrid = document.getElementById("concept-full-archive-grid");
  const conceptCaret = document.getElementById("concept-archive-caret");
  let conceptArchiveRendered = false;

  function buildConceptArchiveItems() {
    const items = [];
    [2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].forEach((n) => {
      items.push({
        category: "book-covers",
        org: "Book Cover",
        src: `assets/portfolio/Book Cover/Book/${n}.png`,
        title: `Editorial Book Cover Concept #${n}`,
        desc: "Concept project (not paid client work): Typography & cover composition study.",
      });
    });
    [2, 3, 4, 5, 6, 7, 9, 10, 11, 12].forEach((n) => {
      items.push({
        category: "mockups",
        org: "Mockup",
        src: `assets/portfolio/Mock ups/${n}.png`,
        title: `3D Product & Packaging Mockup #${n}`,
        desc: "Concept project (not paid client work): Product presentation & packaging layout.",
      });
    });
    [2, 3, 5, 6, 7, 8, 9, 10, 11, 12].forEach((n) => {
      items.push({
        category: "branding",
        org: "Brand System",
        src: `assets/portfolio/Brand Campaign/${n}.png`,
        title: `Commercial Brand System Concept #${n}`,
        desc: "Concept project (not paid client work): Visual campaign & identity exploration.",
      });
    });
    [2, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20].forEach((n) => {
      items.push({
        category: "thumbnails",
        org: "Thumbnail",
        wide: true,
        src: `assets/portfolio/Thumbnail/${n}.png`,
        title: `High-CTR Video Thumbnail Concept #${n}`,
        desc: "Concept project (not paid client work): Subject isolation & headline hierarchy study.",
      });
    });
    return items;
  }

  if (conceptToggleBtn && conceptArchiveWrap && conceptFullGrid) {
    conceptToggleBtn.addEventListener("click", () => {
      if (!conceptArchiveRendered) {
        const items = buildConceptArchiveItems();
        conceptFullGrid.innerHTML = items.map((item) => renderCardHTML(item, "concept", "Concept")).join("");
        conceptArchiveRendered = true;
      }
      const isHidden = conceptArchiveWrap.style.display === "none";
      conceptArchiveWrap.style.display = isHidden ? "block" : "none";
      conceptToggleBtn.setAttribute("aria-expanded", String(isHidden));
      conceptToggleBtn.querySelector("span").textContent = isHidden
        ? "Collapse concept archive"
        : "View full concept archive";
      if (conceptCaret) {
        conceptCaret.style.transform = isHidden ? "rotate(180deg)" : "rotate(0deg)";
        conceptCaret.style.transition = "transform 0.2s ease";
      }
    });

    const filterBar = document.getElementById("concept-filter-bar");
    if (filterBar) {
      filterBar.addEventListener("click", (e) => {
        const pill = e.target.closest(".filter-pill");
        if (!pill) return;
        filterBar.querySelectorAll(".filter-pill").forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
        const filter = pill.dataset.filter;
        conceptFullGrid.querySelectorAll(".work-card").forEach((card) => {
          card.style.display = filter === "all" || card.dataset.category === filter ? "flex" : "none";
        });
      });
    }
  }

  /* ------------------------------------------------------------------------
     9. Testimonials Switcher (5 Named Testimonials)
     ------------------------------------------------------------------------ */
  const testimonialsData = [
    {
      name: "Jonel Uligan",
      roleOrg: "Web Developer • Agape Reaching People Ministries Benguet PH",
      pill: "AGAPE REACHING PEOPLE MINISTRIES",
      img: "assets/portfolio/Test/JU.avif",
      quote:
        '"Jerome has been an indispensable part of our media and outreach execution. His ability to take raw sermon themes and church announcements and translate them into beautifully coordinated Canva graphics, consistent weekly schedules, and engaging video reels brought remarkable consistency to our online presence. Always dependable, highly communicative on remote hours, and delivers ahead of deadlines."',
    },
    {
      name: "Angelito James Bustos",
      roleOrg: "School Administrative • Northridge Institute of Business and Technology",
      pill: "NORTHRIDGE INSTITUTE",
      img: "assets/portfolio/Test/JB.avif",
      quote:
        "\"Jerome is one of the most dedicated and reliable professionals I've worked with. In managing our digital visual assets and student outreach announcements, he was always proactive in addressing issues, creating clear structured layouts, and maintaining an organized archive of school promotional materials. A trustworthy talent who takes true ownership of his tasks.\"",
    },
    {
      name: "Gemma Lawangen",
      roleOrg: "Social Media Manager • Calvary Baptist Church of Baguio City Inc.",
      pill: "CALVARY BAPTIST CHURCH",
      img: "assets/portfolio/Test/Jem.png",
      quote:
        '"Working alongside Jerome on our weekly church campaigns and sermon series graphics has been fantastic. He consistently delivers high-quality social media flyers, service announcements, and event visuals that clearly resonate with our church family. His attention to brand guidelines, typography legibility on mobile, and prompt communication make collaboration seamless."',
    },
    {
      name: "Rodilene Binay-an Ricardo",
      roleOrg: "MPSP Coordinator • Agape Reaching People Ministries Benguet PH",
      pill: "AGAPE REACHING PEOPLE MINISTRIES",
      img: "assets/portfolio/Test/RR.avif",
      quote:
        '"Jerome brought tremendous structure to our ministry outreach and event promotions. His creative visual presentations and disciplined scheduling workflows helped our community care drives and ministry highlights reach more volunteers and families across the province. His humility, dedication, and attention to detail made a lasting difference."',
    },
    {
      name: "Arlene Diola",
      roleOrg: "Graphic Designer & Creative Director • Ar & Co. Rock Creatives",
      pill: "AR & CO. ROCK CREATIVES",
      img: "assets/portfolio/Test/AR.jpg",
      quote:
        '"Jerome combines strong visual sensibility with dependable execution. Whether developing multi-format brand assets, digital mockups, or social media campaign collateral, his eye for color hierarchy and typography alignment is evident. He receives feedback with professionalism and executes revisions rapidly."',
    },
  ];

  const testiThumbBtns = document.querySelectorAll(".testi-thumb-btn");
  const testiOrgPill = document.getElementById("testi-org-pill");
  const testiQuote = document.getElementById("testi-quote");
  const testiName = document.getElementById("testi-name");
  const testiRoleOrg = document.getElementById("testi-role-org");
  const testiImg = document.getElementById("testi-img");

  testiThumbBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.index);
      const item = testimonialsData[idx];
      if (!item) return;
      testiThumbBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      if (testiOrgPill) testiOrgPill.textContent = item.pill;
      if (testiQuote) testiQuote.textContent = item.quote;
      if (testiName) testiName.textContent = item.name;
      if (testiRoleOrg) testiRoleOrg.textContent = item.roleOrg;
      if (testiImg) {
        testiImg.src = item.img;
        testiImg.alt = item.name;
      }
    });
  });

  /* ------------------------------------------------------------------------
     10. Footer Email Copy & Growth Audit Request Form
     ------------------------------------------------------------------------ */
  const copyEmailBtn = document.getElementById("copy-email-btn");
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText("jeromecabinta7@gmail.com");
        showToast("Copied jeromecabinta7@gmail.com to clipboard");
      } catch {
        showToast("Email: jeromecabinta7@gmail.com");
      }
    });
  }

  const auditForm = document.getElementById("audit-request-form");
  if (auditForm) {
    auditForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("audit-name")?.value.trim() || "";
      const email = document.getElementById("audit-email")?.value.trim() || "";
      const goal = document.getElementById("audit-goal")?.value.trim() || "";
      const subject = encodeURIComponent(`20-Min Growth Audit / Paid Trial Request — ${name}`);
      const body = encodeURIComponent(`Name/Brand: ${name}\nReply Email: ${email}\n\nDetails:\n${goal}`);
      showToast("Opening email client with your Growth Audit brief...");
      window.location.href = `mailto:jeromecabinta7@gmail.com?subject=${subject}&body=${body}`;
    });
  }
});
