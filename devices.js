(function () {
  "use strict";

  const DATA = window.APPHOME_DATA;
  if (!DATA || !DATA.OTHER_DEVICES) {
    console.error("APPHOME_DATA.OTHER_DEVICES не найден. Проверьте data.js.");
    return;
  }

  const { SITE_CONFIG, OTHER_DEVICES } = DATA;
  const { types, brandsByType, services, faq } = OTHER_DEVICES;

  const state = {
    deviceType: types[0].id, // "smartphone" | "tablet"
    brandId: brandsByType[types[0].id][0].id,
    modelText: "",
    searchQuery: "",
    showAllServicesMobile: false,
    selectedServices: new Set(["dev-display"]),
    clientName: "",
    clientComment: ""
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function getCurrentTypeObj() {
    return types.find((t) => t.id === state.deviceType) || types[0];
  }

  function getCurrentBrands() {
    return brandsByType[state.deviceType] || [];
  }

  function getCurrentBrandObj() {
    const list = getCurrentBrands();
    return list.find((b) => b.id === state.brandId) || list[0];
  }

  function formatRub(amount) {
    return `${Math.round(amount).toLocaleString("ru-RU")} ₽`;
  }

  function getDevServicePriceInfo(service) {
    if (service.priceType === "free") {
      return { amount: 0, label: service.priceLabel || "Бесплатно", kind: "free" };
    }
    if (service.priceType === "negotiable") {
      return { amount: null, label: service.priceLabel || "Договорная", kind: "negotiable" };
    }
    const fromAmount = Number(service.fromPrice) || 0;
    return { amount: fromAmount, label: `от ${formatRub(fromAmount)}`, kind: "from" };
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ==========================================================================
  // ФОРМИРОВАНИЕ СООБЩЕНИЯ ДЛЯ ЧАТА
  // ==========================================================================
  function buildDeviceMessage(includeClientFields = true) {
    const typeObj = getCurrentTypeObj();
    const brandObj = getCurrentBrandObj();
    const lines = [];

    lines.push(`Здравствуйте, ${SITE_CONFIG.brandName}! Интересует ремонт (${typeObj.id === "tablet" ? "планшет" : "смартфон"}), цена договорная:`);
    lines.push(`Тип устройства: ${typeObj.id === "tablet" ? "Планшет" : "Смартфон"}`);
    lines.push(`Бренд: ${brandObj.name}`);

    if (state.modelText.trim()) {
      lines.push(`Модель: ${state.modelText.trim()}`);
    }

    const chosen = services.filter((s) => state.selectedServices.has(s.id));
    let fromTotal = 0;
    if (chosen.length > 0) {
      lines.push("Выбранные услуги:");
      chosen.forEach((s) => {
        const info = getDevServicePriceInfo(s);
        if (info.kind === "from" && info.amount > 0) fromTotal += info.amount;
        lines.push(`• ${s.name} — ${info.label}`);
      });
      if (fromTotal > 0) {
        lines.push(`Ориентировочно за работу (без учёта детали): от ${formatRub(fromTotal)}`);
      } else {
        lines.push("Стоимость: договорная");
      }
    } else {
      lines.push("Услуги: нужна консультация и диагностика");
    }

    lines.push("Полную стоимость с учётом запчасти (оригинал или качественный аналог) обсудим в чате.");

    if (includeClientFields) {
      if (state.clientName.trim()) {
        lines.push(`Имя: ${state.clientName.trim()}`);
      }
      if (state.clientComment.trim()) {
        lines.push(`Комментарий: ${state.clientComment.trim()}`);
      }
    }

    return lines.join("\n");
  }

  // ==========================================================================
  // TOAST, КОПИРОВАНИЕ, TELEGRAM, ВКОНТАКТЕ
  // ==========================================================================
  let toastTimer = null;
  function showToast(text) {
    const toast = $("#toast");
    const toastText = $("#toastText");
    if (!toast || !toastText) return;
    toastText.textContent = text;
    toast.classList.add("is-visible");
    toast.setAttribute("aria-hidden", "false");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("is-visible");
      toast.setAttribute("aria-hidden", "true");
    }, 3600);
  }

  async function copyToClipboard(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) {}
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch (_) {
      return false;
    }
  }

  function openTelegram(message) {
    const username = (SITE_CONFIG.telegramUsername || "").replace(/^@/, "").trim();
    const url = `https://t.me/${encodeURIComponent(username)}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  async function openVK(message) {
    const copied = await copyToClipboard(message);
    if (copied) {
      showToast("Текст заявки скопирован — просто нажмите «Вставить» в чате ВКонтакте");
    } else {
      showToast("Откройте чат ВКонтакте и скопируйте текст заявки");
    }
    const vkGroup = (SITE_CONFIG.vkGroup || "").replace(/^@/, "").trim();
    const url = `https://vk.me/${encodeURIComponent(vkGroup)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  // ==========================================================================
  // ПОДСТАНОВКА КОНФИГА
  // ==========================================================================
  function hydrateConfig() {
    $$("[data-config]").forEach((el) => {
      const key = el.getAttribute("data-config");
      if (key && SITE_CONFIG[key] !== undefined) {
        el.textContent = SITE_CONFIG[key];
      }
    });
    const phoneLink = $("#contactPhoneLink");
    if (phoneLink && SITE_CONFIG.phoneHref) {
      phoneLink.setAttribute("href", SITE_CONFIG.phoneHref);
    }
    const mobilePhoneLink = $("#mobileBarPhoneLink");
    if (mobilePhoneLink && SITE_CONFIG.phoneHref) {
      mobilePhoneLink.setAttribute("href", SITE_CONFIG.phoneHref);
    }
    const yearEl = $("#currentYear");
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  // ==========================================================================
  // РЕНДЕР
  // ==========================================================================
  function renderDeviceTypes() {
    const grid = $("#deviceTypeGrid");
    if (!grid) return;
    grid.innerHTML = types
      .map(
        (t) => `
      <button type="button" class="device-type-btn ${t.id === state.deviceType ? "is-active" : ""}" data-dev-type="${t.id}">
        <span class="device-type-title">${t.label}</span>
        <span class="device-type-sub">${t.subtitle}</span>
      </button>
    `
      )
      .join("");
  }

  function renderBrands() {
    const grid = $("#brandsGrid");
    if (!grid) return;
    const list = getCurrentBrands();
    grid.innerHTML = list
      .map(
        (b) => `
      <button type="button" class="model-btn ${b.id === state.brandId ? "is-active" : ""}" data-brand="${b.id}">
        <span>${b.name}</span>
        <span class="model-dot" aria-hidden="true"></span>
      </button>
    `
      )
      .join("");
  }

  function renderServices() {
    const grid = $("#deviceServicesGrid");
    if (!grid) return;
    const q = state.searchQuery.trim().toLowerCase();
    const filtered = services.filter(
      (s) => !q || s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q)
    );

    const toggleMoreBtn = $("#toggleAllDevServicesBtn");
    if (filtered.length === 0) {
      if (toggleMoreBtn) toggleMoreBtn.hidden = true;
      grid.innerHTML = `<div class="services-empty">По запросу «${escapeHtml(state.searchQuery)}» услуги не найдены.</div>`;
      return;
    }

    const isMobileView = window.innerWidth <= 820;
    const canCollapse = isMobileView && !q && filtered.length > 6;
    let visibleList = filtered;
    if (canCollapse && !state.showAllServicesMobile) {
      visibleList = filtered.filter((s, idx) => idx < 6 || state.selectedServices.has(s.id));
    }

    if (toggleMoreBtn) {
      if (canCollapse) {
        const hiddenCount = filtered.length - visibleList.length;
        toggleMoreBtn.hidden = false;
        toggleMoreBtn.textContent = state.showAllServicesMobile
          ? "Свернуть список услуг ↑"
          : `Показать все услуги (ещё ${hiddenCount}) ↓`;
      } else {
        toggleMoreBtn.hidden = true;
      }
    }

    grid.innerHTML = visibleList
      .map((service) => {
        const isSelected = state.selectedServices.has(service.id);
        const priceInfo = getDevServicePriceInfo(service);
        const priceClass =
          priceInfo.kind === "free"
            ? "is-free"
            : priceInfo.kind === "negotiable"
              ? "is-negotiable"
              : "";
        return `
          <button
            type="button"
            class="service-item ${isSelected ? "is-selected" : ""}"
            data-dev-service="${service.id}"
            aria-pressed="${isSelected}"
          >
            <div>
              <div class="service-item-top">
                <span class="service-name">${service.name}</span>
                <span class="service-check" aria-hidden="true">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                    <path d="M5 13l4 4L19 7" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                </span>
              </div>
              <p class="service-desc">${service.description}</p>
            </div>
            <div class="service-bottom">
              <span class="service-price ${priceClass}">${priceInfo.label}</span>
              <span class="service-action-label">${isSelected ? "Выбрано" : "Добавить +"}</span>
            </div>
          </button>
        `;
      })
      .join("");
  }

  function renderSummary() {
    const typeObj = getCurrentTypeObj();
    const brandObj = getCurrentBrandObj();

    const typeLabel = $("#summaryTypeLabel");
    const brandTitle = $("#summaryBrandTitle");
    const listEl = $("#devSummaryList");
    const clearBtn = $("#clearDevServicesBtn");
    const totalEl = $("#devSummaryTotal");

    if (typeLabel) {
      typeLabel.textContent = typeObj.id === "tablet" ? "Планшет" : "Смартфон";
    }
    if (brandTitle) {
      brandTitle.textContent = state.modelText.trim()
        ? `${brandObj.name} — ${state.modelText.trim()}`
        : brandObj.name;
    }

    const chosen = services.filter((s) => state.selectedServices.has(s.id));
    if (clearBtn) clearBtn.hidden = chosen.length === 0;

    if (listEl) {
      if (chosen.length === 0) {
        listEl.innerHTML = `<div class="summary-empty">Отметьте нужные услуги слева — или сразу напишите мастеру для бесплатной консультации.</div>`;
      } else {
        listEl.innerHTML = chosen
          .map((s) => {
            const info = getDevServicePriceInfo(s);
            return `
          <div class="summary-service-row">
            <span class="summary-service-name">${s.name}</span>
            <span class="summary-service-right">
              <span class="summary-service-price">${info.label}</span>
              <button type="button" class="summary-remove-btn" data-remove-dev-service="${s.id}" aria-label="Убрать ${s.name}">&times;</button>
            </span>
          </div>
        `;
          })
          .join("");
      }
    }

    if (totalEl) {
      let fromTotal = 0;
      chosen.forEach((s) => {
        const info = getDevServicePriceInfo(s);
        if (info.kind === "from" && info.amount > 0) fromTotal += info.amount;
      });
      const onlyFree = chosen.length > 0 && chosen.every((s) => s.priceType === "free");
      let nextText = "Договорная";
      if (fromTotal > 0) {
        nextText = `от ${formatRub(fromTotal)}`;
      } else if (onlyFree) {
        nextText = "Бесплатно";
      }
      if (totalEl.textContent !== nextText) {
        totalEl.textContent = nextText;
        totalEl.classList.remove("is-updating");
        void totalEl.offsetWidth;
        totalEl.classList.add("is-updating");
      }
    }

    updatePreviews();
  }

  function updatePreviews() {
    const msg = buildDeviceMessage(true);
    const sidePreview = $("#sideMessagePreview");
    const modalPreview = $("#modalMessagePreview");
    if (sidePreview) sidePreview.textContent = msg;
    if (modalPreview) modalPreview.textContent = msg;
  }

  function renderShowcaseBrands() {
    const phoneEl = $("#showcasePhoneBrands");
    const tabletEl = $("#showcaseTabletBrands");
    if (phoneEl) {
      phoneEl.innerHTML = brandsByType.smartphone
        .map((b) => `<span class="brand-chip">${b.name}</span>`)
        .join("");
    }
    if (tabletEl) {
      tabletEl.innerHTML = brandsByType.tablet
        .map((b) => `<span class="brand-chip">${b.name}</span>`)
        .join("");
    }
  }

  function renderFAQ() {
    const list = $("#devFaqList");
    if (!list) return;
    list.innerHTML = faq
      .map(
        (item, idx) => `
      <div class="faq-item ${idx === 0 ? "is-open" : ""} reveal">
        <button type="button" class="faq-trigger" aria-expanded="${idx === 0}">
          <span>${item.question}</span>
          <span class="faq-icon" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path d="M12 5V19M5 12H19" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />
            </svg>
          </span>
        </button>
        <div class="faq-panel">
          <div class="faq-answer">
            <p>${item.answer}</p>
          </div>
        </div>
      </div>
    `
      )
      .join("");
  }

  // ==========================================================================
  // МОДАЛЬНОЕ ОКНО И ЭФФЕКТЫ
  // ==========================================================================
  function openModal() {
    const modal = $("#bookingModal");
    if (!modal) return;
    updatePreviews();
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
  }

  function closeModal() {
    const modal = $("#bookingModal");
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
  }

  function initPremiumEffects() {
    if (window.matchMedia("(hover: hover)").matches) {
      const aura = document.createElement("div");
      aura.className = "cursor-aura";
      aura.setAttribute("aria-hidden", "true");
      document.body.appendChild(aura);

      let targetX = window.innerWidth / 2;
      let targetY = window.innerHeight / 2;
      let curX = targetX;
      let curY = targetY;

      document.addEventListener("mousemove", (e) => {
        targetX = e.clientX;
        targetY = e.clientY;
        if (!aura.classList.contains("is-active")) aura.classList.add("is-active");

        const card = e.target.closest(".spotlight-card");
        if (card) {
          const rect = card.getBoundingClientRect();
          card.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
          card.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
        }
      });

      document.addEventListener("mouseleave", () => aura.classList.remove("is-active"));

      const tickAura = () => {
        curX += (targetX - curX) * 0.085;
        curY += (targetY - curY) * 0.085;
        aura.style.transform = `translate3d(${curX - 270}px, ${curY - 270}px, 0)`;
        requestAnimationFrame(tickAura);
      };
      requestAnimationFrame(tickAura);

      const offerCard = $(".hero-offer-card");
      if (offerCard) {
        offerCard.addEventListener("mousemove", (e) => {
          const rect = offerCard.getBoundingClientRect();
          const x = (e.clientX - rect.left) / rect.width - 0.5;
          const y = (e.clientY - rect.top) / rect.height - 0.5;
          offerCard.style.transform = `perspective(1100px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg)`;
        });
        offerCard.addEventListener("mouseleave", () => {
          offerCard.style.transform = "perspective(1100px) rotateY(0deg) rotateX(0deg)";
        });
      }
    }

    const progressEl = $("#scrollProgress");
    const headerEl = $("#siteHeader");
    $$(".hero-offer-card, .calc-card, .summary-card, .brands-group-card").forEach((el) =>
      el.classList.add("scroll-sheen-card")
    );

    let tickingScroll = false;
    const onScroll = () => {
      if (tickingScroll) return;
      tickingScroll = true;
      requestAnimationFrame(() => {
        const scrollTop = window.scrollY;
        const vh = window.innerHeight || 800;
        const docHeight = document.documentElement.scrollHeight - vh;
        const percent = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
        if (progressEl) progressEl.style.width = `${percent}%`;
        if (headerEl) headerEl.classList.toggle("is-scrolled", scrollTop > 20);

        if (window.innerWidth <= 820) {
          $$(".scroll-sheen-card").forEach((card) => {
            const rect = card.getBoundingClientRect();
            if (rect.bottom < 0 || rect.top > vh) return;
            const progress = 1 - (rect.top + rect.height * 0.3) / (vh + rect.height * 0.4);
            const clamped = Math.max(0, Math.min(1, progress));
            const sheenX = -75 + clamped * 225;
            card.style.setProperty("--sheen-x", `${sheenX.toFixed(1)}%`);
          });
        }
        tickingScroll = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const revealEls = $$(".reveal");
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.01, rootMargin: "0px 0px -12px 0px" }
      );
      revealEls.forEach((el) => observer.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    }
  }

  function initTouchRipples() {
    const selector = ".btn, .service-item, .hero-quick-row, .model-btn, .device-type-btn, .mqn-pill";
    document.addEventListener("pointerdown", (e) => {
      const target = e.target.closest(selector);
      if (!target) return;
      target.classList.add("touch-ripple-host");
      target.classList.remove("tap-pop");
      void target.offsetWidth;
      target.classList.add("tap-pop");
      target.addEventListener("animationend", () => target.classList.remove("tap-pop"), { once: true });

      const rect = target.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const ripple = document.createElement("span");
      ripple.className = "touch-ripple";
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
      target.appendChild(ripple);
      ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
    });
  }

  // ==========================================================================
  // СОБЫТИЯ
  // ==========================================================================
  function bindEvents() {
    const burgerBtn = $("#burgerBtn");
    const mobileMenu = $("#mobileMenu");
    if (burgerBtn && mobileMenu) {
      burgerBtn.addEventListener("click", () => {
        const isOpen = mobileMenu.classList.toggle("is-open");
        burgerBtn.classList.toggle("is-open", isOpen);
        burgerBtn.setAttribute("aria-expanded", String(isOpen));
        mobileMenu.setAttribute("aria-hidden", String(!isOpen));
      });
      $$(".mobile-link", mobileMenu).forEach((link) => {
        link.addEventListener("click", () => {
          mobileMenu.classList.remove("is-open");
          burgerBtn.classList.remove("is-open");
          burgerBtn.setAttribute("aria-expanded", "false");
          mobileMenu.setAttribute("aria-hidden", "true");
        });
      });
    }

    ["#headerChatBtn", "#mobileChatBtn", "#openDevModalBtn"].forEach((sel) => {
      const btn = $(sel);
      if (btn) {
        btn.addEventListener("click", () => {
          if (mobileMenu) {
            mobileMenu.classList.remove("is-open");
            if (burgerBtn) burgerBtn.classList.remove("is-open");
          }
          openModal();
        });
      }
    });

    const typeGrid = $("#deviceTypeGrid");
    if (typeGrid) {
      typeGrid.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-dev-type]");
        if (!btn) return;
        const newType = btn.getAttribute("data-dev-type");
        if (newType === state.deviceType) return;
        state.deviceType = newType;
        state.brandId = getCurrentBrands()[0].id;
        renderDeviceTypes();
        renderBrands();
        renderSummary();
      });
    }

    const brandsGrid = $("#brandsGrid");
    if (brandsGrid) {
      brandsGrid.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-brand]");
        if (!btn) return;
        state.brandId = btn.getAttribute("data-brand");
        renderBrands();
        renderSummary();
      });
    }

    const modelInput = $("#deviceModelInput");
    if (modelInput) {
      modelInput.addEventListener("input", (e) => {
        state.modelText = e.target.value;
        renderSummary();
      });
    }

    const searchInput = $("#deviceServiceSearch");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        state.searchQuery = e.target.value;
        renderServices();
      });
    }

    const toggleDevMoreBtn = $("#toggleAllDevServicesBtn");
    if (toggleDevMoreBtn) {
      toggleDevMoreBtn.addEventListener("click", () => {
        state.showAllServicesMobile = !state.showAllServicesMobile;
        renderServices();
      });
    }

    const servicesGrid = $("#deviceServicesGrid");
    if (servicesGrid) {
      servicesGrid.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-dev-service]");
        if (!btn) return;
        const id = btn.getAttribute("data-dev-service");
        if (state.selectedServices.has(id)) {
          state.selectedServices.delete(id);
        } else {
          state.selectedServices.add(id);
        }
        renderServices();
        renderSummary();
      });
    }

    const summaryList = $("#devSummaryList");
    if (summaryList) {
      summaryList.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-remove-dev-service]");
        if (!btn) return;
        state.selectedServices.delete(btn.getAttribute("data-remove-dev-service"));
        renderServices();
        renderSummary();
      });
    }

    const clearBtn = $("#clearDevServicesBtn");
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        state.selectedServices.clear();
        renderServices();
        renderSummary();
      });
    }

    const copySide = $("#copySideMsgBtn");
    if (copySide) {
      copySide.addEventListener("click", async () => {
        await copyToClipboard(buildDeviceMessage(true));
        showToast("Текст заявки скопирован в буфер обмена");
      });
    }

    $$("[data-quick-dev-service]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const serviceId = btn.getAttribute("data-quick-dev-service");
        if (!serviceId) return;
        state.selectedServices.add(serviceId);
        renderServices();
        renderSummary();
        const builder = $("#builder");
        if (builder) builder.scrollIntoView({ behavior: "smooth" });
      });
    });

    ["#quickTgBtn", "#footerTgBtn", "#modalTgBtn", "#heroDevTgBtn", "#mobileBarTgBtn"].forEach((sel) => {
      const btn = $(sel);
      if (btn) btn.addEventListener("click", () => openTelegram(buildDeviceMessage(true)));
    });

    ["#quickVkBtn", "#footerVkBtn", "#modalVkBtn", "#heroDevVkBtn", "#mobileBarVkBtn"].forEach((sel) => {
      const btn = $(sel);
      if (btn) btn.addEventListener("click", () => openVK(buildDeviceMessage(true)));
    });

    const closeModalBtn = $("#closeModalBtn");
    const bookingModal = $("#bookingModal");
    if (closeModalBtn) closeModalBtn.addEventListener("click", closeModal);
    if (bookingModal) {
      bookingModal.addEventListener("click", (e) => {
        if (e.target === bookingModal) closeModal();
      });
    }
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeModal();
    });

    const nameInput = $("#clientNameInput");
    const commentInput = $("#clientCommentInput");
    if (nameInput) {
      nameInput.addEventListener("input", (e) => {
        state.clientName = e.target.value;
        updatePreviews();
      });
    }
    if (commentInput) {
      commentInput.addEventListener("input", (e) => {
        state.clientComment = e.target.value;
        updatePreviews();
      });
    }

    const copyModal = $("#copyModalMsgBtn");
    if (copyModal) {
      copyModal.addEventListener("click", async () => {
        await copyToClipboard(buildDeviceMessage(true));
        showToast("Текст заявки скопирован в буфер обмена");
      });
    }

    const faqList = $("#devFaqList");
    if (faqList) {
      faqList.addEventListener("click", (e) => {
        const trigger = e.target.closest(".faq-trigger");
        if (!trigger) return;
        const item = trigger.closest(".faq-item");
        if (!item) return;
        const willOpen = !item.classList.contains("is-open");
        $$(".faq-item.is-open", faqList).forEach((openItem) => {
          openItem.classList.remove("is-open");
          const openBtn = $(".faq-trigger", openItem);
          if (openBtn) openBtn.setAttribute("aria-expanded", "false");
        });
        if (willOpen) {
          item.classList.add("is-open");
          trigger.setAttribute("aria-expanded", "true");
        }
      });
    }
  }

  hydrateConfig();
  renderDeviceTypes();
  renderBrands();
  renderServices();
  renderSummary();
  renderShowcaseBrands();
  renderFAQ();
  bindEvents();
  initTouchRipples();
  initPremiumEffects();
})();
