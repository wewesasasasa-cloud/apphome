(function () {
  "use strict";

  const DATA = window.APPHOME_DATA;
  if (!DATA) {
    console.error("APPHOME_DATA не найден. Проверьте подключение data.js.");
    return;
  }

  const {
    SITE_CONFIG,
    IPHONE_SERIES,
    SERVICE_CATEGORIES,
    SERVICES,
    PARTS_COMPARISON,
    FAQ_ITEMS,
    STORIES,
    IPHONE_HOTSPOTS,
    TRADEIN_CATALOG
  } = DATA;

  // ==========================================================================
  // СОСТОЯНИЕ ПРИЛОЖЕНИЯ
  // ==========================================================================
  const state = {
    mode: "iphone", // "iphone" | "other"
    series: null,
    modelId: null,
    customModel: "",
    category: "all",
    searchQuery: "",
    showAllServicesMobile: false,
    selectedServices: new Set(),
    otherDevice: "",
    otherIssue: "",
    clientName: "",
    clientComment: ""
  };

  // ==========================================================================
  // УТИЛИТЫ
  // ==========================================================================
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  function formatRub(amount) {
    return `${Math.round(amount).toLocaleString("ru-RU")} ₽`;
  }

  function roundTo100(value) {
    return Math.round(value / 100) * 100;
  }

  function getCurrentSeriesObj() {
    if (!state.series) return null;
    return IPHONE_SERIES.find((s) => s.series === state.series) || null;
  }

  function getCurrentModelObj() {
    const seriesObj = getCurrentSeriesObj();
    if (!seriesObj || !state.modelId) return null;
    return seriesObj.models.find((m) => m.id === state.modelId) || null;
  }

  function getSelectedModelName() {
    if (state.customModel.trim()) {
      return state.customModel.trim();
    }
    const modelObj = getCurrentModelObj();
    return modelObj ? modelObj.name : null;
  }

  function getServicePriceInfo(service) {
    if (service.priceType === "free") {
      return { amount: 0, label: service.priceLabel || "Бесплатно", kind: "free" };
    }
    if (service.priceType === "negotiable") {
      return { amount: null, label: service.priceLabel || "Договорная", kind: "negotiable" };
    }
    const fromAmount = Number(service.fromPrice) || 0;
    return { amount: fromAmount, label: `от ${formatRub(fromAmount)}`, kind: "from" };
  }

  function calculateSummary() {
    const modelObj = getCurrentModelObj();
    const modelName = getSelectedModelName();
    const items = [];
    let paidCount = 0;
    let fromTotal = 0;
    let hasNegotiable = false;

    SERVICES.forEach((service) => {
      if (!state.selectedServices.has(service.id)) return;
      const priceInfo = getServicePriceInfo(service);
      items.push({ service, priceInfo });
      if (priceInfo.kind === "from" && priceInfo.amount > 0) {
        paidCount += 1;
        fromTotal += priceInfo.amount;
      } else if (priceInfo.kind === "negotiable") {
        hasNegotiable = true;
      }
    });

    return {
      modelObj,
      modelName,
      items,
      paidCount,
      fromTotal,
      hasNegotiable
    };
  }

  // ==========================================================================
  // ФОРМИРОВАНИЕ СООБЩЕНИЯ ДЛЯ ЧАТА (ЦЕНЫ «ОТ», ИТОГ ДОГОВОРНОЙ)
  // ==========================================================================
  function buildMessengerMessage(includeClientFields = true) {
    const lines = [];

    if (state.mode === "other") {
      lines.push(`Здравствуйте, ${SITE_CONFIG.brandName}! Интересует ремонт другой техники (не Apple), цена договорная:`);
      const device = state.otherDevice.trim() || "Не указано";
      const issue = state.otherIssue.trim() || "Нужна консультация и оценка ремонта";
      lines.push(`Устройство: ${device}`);
      lines.push(`Описание проблемы: ${issue}`);
    } else {
      const summary = calculateSummary();
      lines.push(`Здравствуйте, ${SITE_CONFIG.brandName}! Хочу уточнить стоимость и записаться на ремонт:`);
      lines.push(`Модель: ${summary.modelName || "уточню в чате"}`);

      if (summary.items.length > 0) {
        lines.push("Выбранные услуги:");
        summary.items.forEach(({ service, priceInfo }) => {
          lines.push(`• ${service.name} — ${priceInfo.label}`);
        });

        if (summary.fromTotal > 0) {
          lines.push(`Ориентировочно за работу (без учёта детали): от ${formatRub(summary.fromTotal)}`);
        } else if (summary.hasNegotiable) {
          lines.push("Стоимость: договорная");
        } else {
          lines.push("Стоимость: бесплатно (диагностика)");
        }
      } else {
        lines.push("Услуги: нужна консультация мастера и диагностика");
      }

      lines.push("Полную стоимость с учётом запчасти (оригинал или качественный аналог) обсудим в чате.");
    }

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
  // КОПИРОВАНИЕ И ПЕРЕХОД В TELEGRAM / ВКОНТАКТЕ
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
    } catch (_) {
      // Переходим к fallback
    }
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
      showToast("Расчёт скопирован — просто нажмите «Вставить» в чате ВКонтакте");
    } else {
      showToast("Откройте чат ВКонтакте и скопируйте текст расчёта");
    }
    const vkGroup = (SITE_CONFIG.vkGroup || "").replace(/^@/, "").trim();
    const url = `https://vk.me/${encodeURIComponent(vkGroup)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  // ==========================================================================
  // ПОДСТАНОВКА КОНФИГА В DOM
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
    ["#utilityPhoneLink", "#consultPhoneLink", "#dockPhoneLink", "#mobileBarPhoneLink"].forEach((sel) => {
      const el = $(sel);
      if (el && SITE_CONFIG.phoneHref) el.setAttribute("href", SITE_CONFIG.phoneHref);
    });
    const yearEl = $("#currentYear");
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  // ==========================================================================
  // РЕНДЕР КАЛЬКУЛЯТОРА
  // ==========================================================================
  function renderSeries() {
    const container = $("#seriesList");
    if (!container) return;
    container.innerHTML = IPHONE_SERIES.map((item) => {
      const active = item.series === state.series ? "is-active" : "";
      const badge = item.badge ? `<span class="series-badge">${item.badge}</span>` : "";
      return `
        <button type="button" class="series-pill ${active}" data-series="${item.series}">
          <span>${item.label}</span>
          ${badge}
        </button>
      `;
    }).join("");
  }

  function renderModels() {
    const container = $("#modelsList");
    if (!container) return;
    const seriesObj = getCurrentSeriesObj();
    if (!seriesObj) {
      container.innerHTML = `<div class="models-placeholder">Выберите линейку iPhone выше, чтобы указать вашу модель</div>`;
      return;
    }
    container.innerHTML = seriesObj.models
      .map((model) => {
        const active = model.id === state.modelId ? "is-active" : "";
        return `
          <button type="button" class="model-btn ${active}" data-model="${model.id}">
            <span>${model.name}</span>
            <span class="model-dot" aria-hidden="true"></span>
          </button>
        `;
      })
      .join("");
  }

  function renderCategories() {
    const container = $("#categoryTabs");
    if (!container) return;
    container.innerHTML = SERVICE_CATEGORIES.map((cat) => {
      const active = cat.id === state.category ? "is-active" : "";
      return `
        <button type="button" class="category-tab ${active}" role="tab" aria-selected="${cat.id === state.category}" data-category="${cat.id}">
          ${cat.label}
        </button>
      `;
    }).join("");
  }

  function renderServices() {
    const container = $("#servicesGrid");
    if (!container) return;
    const modelObj = getCurrentModelObj();
    const query = state.searchQuery.trim().toLowerCase();

    const filtered = SERVICES.filter((service) => {
      const matchCat = state.category === "all" || service.category === state.category;
      const matchQuery =
        !query ||
        service.name.toLowerCase().includes(query) ||
        service.description.toLowerCase().includes(query);
      return matchCat && matchQuery;
    });

    const toggleMoreBtn = $("#toggleAllServicesBtn");
    if (filtered.length === 0) {
      if (toggleMoreBtn) toggleMoreBtn.hidden = true;
      container.innerHTML = `<div class="services-empty">По запросу «${escapeHtml(state.searchQuery)}» услуги не найдены. Попробуйте очистить поиск.</div>`;
      return;
    }

    const isMobileView = window.innerWidth <= 820;
    const canCollapse = isMobileView && state.category === "all" && !query && filtered.length > 6;
    let visibleList = filtered;

    if (canCollapse && !state.showAllServicesMobile) {
      visibleList = filtered.filter((srv, idx) => idx < 6 || state.selectedServices.has(srv.id));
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

    container.innerHTML = visibleList
      .map((service) => {
        const isSelected = state.selectedServices.has(service.id);
        const priceInfo = getServicePriceInfo(service, state.series, modelObj);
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
            data-service="${service.id}"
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
    const summary = calculateSummary();
    const modelNameEl = $("#summaryModelName");
    const listEl = $("#summarySelectedList");
    const clearBtn = $("#clearServicesBtn");
    const discountBar = $("#summaryDiscountBar");
    const subtotalRow = $("#summarySubtotalRow");
    const subtotalEl = $("#summarySubtotal");
    const discountRow = $("#summaryDiscountRow");
    const discountEl = $("#summaryDiscount");
    const totalEl = $("#summaryTotal");

    if (modelNameEl) {
      modelNameEl.textContent = summary.modelName || "Укажите модель";
    }
    if (clearBtn) clearBtn.hidden = summary.items.length === 0;

    if (listEl) {
      if (summary.items.length === 0) {
        listEl.innerHTML = `
          <div class="summary-empty">
            Отметьте нужные услуги слева — или сразу напишите мастеру для бесплатной консультации.
          </div>
        `;
      } else {
        listEl.innerHTML = summary.items
          .map(
            ({ service, priceInfo }) => `
            <div class="summary-service-row">
              <span class="summary-service-name">${service.name}</span>
              <span class="summary-service-right">
                <span class="summary-service-price">${priceInfo.label}</span>
                <button type="button" class="summary-remove-btn" data-remove-service="${service.id}" aria-label="Убрать ${service.name}">&times;</button>
              </span>
            </div>
          `
          )
          .join("");
      }
    }

    if (discountBar) {
      if (summary.paidCount >= 2) {
        discountBar.hidden = false;
        discountBar.classList.add("is-active");
        discountBar.textContent = "При комплексном ремонте (2+ услуги) обсудим индивидуальную скидку в чате";
      } else {
        discountBar.hidden = false;
        discountBar.classList.remove("is-active");
        discountBar.textContent = "Цены указаны за работу мастера — без учёта стоимости самой детали";
      }
    }

    if (subtotalRow && discountRow) {
      subtotalRow.hidden = true;
      discountRow.hidden = true;
    }

    if (totalEl) {
      let nextText = "Договорная";
      if (summary.fromTotal > 0) {
        nextText = `от ${formatRub(summary.fromTotal)}`;
      } else if (summary.hasNegotiable || summary.items.length === 0) {
        nextText = "Договорная";
      } else {
        nextText = "Бесплатно";
      }
      if (totalEl.textContent !== nextText) {
        totalEl.textContent = nextText;
        totalEl.classList.remove("is-updating");
        void totalEl.offsetWidth;
        totalEl.classList.add("is-updating");
      }
    }

    // Умная мобильная панель внизу экрана
    const mobileCartPill = $("#mobileCartPill");
    const mobileCartText = $("#mobileCartText");
    if (mobileCartPill && mobileCartText) {
      const hasAnySelection = Boolean(summary.modelName) || summary.items.length > 0;
      mobileCartPill.hidden = !hasAnySelection;
      if (hasAnySelection) {
        const modelPart = summary.modelName ? `${summary.modelName} • ` : "";
        const countPart = summary.items.length > 0 ? `${summary.items.length} усл.` : "Консультация";
        const pricePart = summary.fromTotal > 0 ? ` (от ${formatRub(summary.fromTotal)})` : "";
        mobileCartText.textContent = `${modelPart}${countPart}${pricePart} — В чат ↑`;
      }
    }

    updatePreviews();
  }

  function updatePreviews() {
    const otherPreview = $("#otherMessagePreview");
    if (otherPreview) {
      const prevMode = state.mode;
      state.mode = "other";
      otherPreview.textContent = buildMessengerMessage(false);
      state.mode = prevMode;
    }

    const modalPreview = $("#modalMessagePreview");
    if (modalPreview) {
      modalPreview.textContent = buildMessengerMessage(true);
    }
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ==========================================================================
  // РЕНДЕР СТАТИЧЕСКИХ БЛОКОВ ИЗ DATA.JS
  // ==========================================================================
  function renderPartsComparison() {
    const tbody = $("#partsComparisonBody");
    if (!tbody) return;
    tbody.innerHTML = PARTS_COMPARISON.map(
      (row) => `
      <tr>
        <td>${row.parameter}</td>
        <td data-label="Оригинал">${row.original}</td>
        <td data-label="Аналог OLED">${row.analog}</td>
      </tr>
    `
    ).join("");
  }

  function renderReviews() {
    const orgId = SITE_CONFIG.yandexOrgId;
    const reviewsIframe = $("#yandexReviewsIframe");
    const mapIframe = $("#yandexMapIframe");
    const mapsLink = $("#yandexMapsLink");
    const directLink = $("#yandexReviewsDirectLink");
    const addReviewLink = $("#yandexAddReviewLink");

    if (orgId) {
      if (reviewsIframe) {
        reviewsIframe.setAttribute("src", `https://yandex.ru/maps-reviews-widget/${encodeURIComponent(orgId)}?comments`);
      }
      if (mapIframe) {
        mapIframe.setAttribute("src", `https://yandex.ru/map-widget/v1/?oid=${encodeURIComponent(orgId)}&ol=biz&z=16`);
      }
    }
    if (SITE_CONFIG.yandexMapsUrl) {
      const baseUrl = SITE_CONFIG.yandexMapsUrl.replace(/\/+$/, "");
      if (mapsLink) mapsLink.setAttribute("href", `${baseUrl}/`);
      if (directLink) directLink.setAttribute("href", `${baseUrl}/reviews/`);
      if (addReviewLink) addReviewLink.setAttribute("href", `${baseUrl}/reviews/?add-review=true`);
    }
  }

  function renderFAQ() {
    const list = $("#faqList");
    if (!list) return;
    list.innerHTML = FAQ_ITEMS.map(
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
    ).join("");
  }

  // ==========================================================================
  // ПЕРЕКЛЮЧЕНИЕ РЕЖИМА (IPHONE / ДРУГАЯ ТЕХНИКА)
  // ==========================================================================
  function setMode(mode) {
    state.mode = mode;
    const isIphone = mode === "iphone";
    const tabIphone = $("#modeTabIphone");
    const tabOther = $("#modeTabOther");
    const panelIphone = $("#iphoneCalcPanel");
    const panelOther = $("#otherTechPanel");

    if (tabIphone) {
      tabIphone.classList.toggle("is-active", isIphone);
      tabIphone.setAttribute("aria-selected", String(isIphone));
    }
    if (tabOther) {
      tabOther.classList.toggle("is-active", !isIphone);
      tabOther.setAttribute("aria-selected", String(!isIphone));
    }
    if (panelIphone) panelIphone.hidden = !isIphone;
    if (panelOther) panelOther.hidden = isIphone;

    updatePreviews();
  }

  // ==========================================================================
  // МОДАЛЬНОЕ ОКНО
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

  // ==========================================================================
  // ПРЕМИАЛЬНЫЕ ВИЗУАЛЬНЫЕ ЭФФЕКТЫ (SPOTLIGHT, 3D TILT, REVEAL, SCROLL)
  // ==========================================================================
  function initPremiumEffects() {
    // 1. Живой шёлковый ореол за курсором (lerp 60fps) + Spotlight на карточках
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

      // Мягкий 3D-tilt на витрине Hero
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

    // 2. Магнитные кнопки (magnetic hover) на десктопе
    if (window.matchMedia("(hover: hover)").matches) {
      $$(".btn-magnetic").forEach((btn) => {
        btn.addEventListener("mousemove", (e) => {
          const rect = btn.getBoundingClientRect();
          const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
          const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
          btn.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
        });
        btn.addEventListener("mouseleave", () => {
          btn.style.transform = "translate3d(0, 0, 0)";
        });
      });
    }

    // 3. Индикатор прокрутки, шапка, параллакс, мобильный скролл-блик стекла и ScrollSpy
    const progressEl = $("#scrollProgress");
    const headerEl = $("#siteHeader");
    const auroras = $$(".aurora");
    const sheenSelector = ".hero-offer-card, .calc-card, .summary-card, .preowned-card, .part-card, .bento-card:not(.bento-visual), .fear-card, .process-step";
    $$(`${sheenSelector}`).forEach((el) => el.classList.add("scroll-sheen-card"));

    const quickNavPills = $$("#mobileQuickNav .mqn-pill[href^='#']");
    const trackedSections = quickNavPills
      .map((pill) => ({ pill, sec: $(pill.getAttribute("href")) }))
      .filter((item) => item.sec);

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
        if (auroras.length >= 2) {
          auroras[0].style.marginTop = `${scrollTop * 0.08}px`;
          auroras[1].style.marginTop = `${-scrollTop * 0.06}px`;
        }

        // Скролл-блик жидкого стекла для карточек в области экрана (особенно заметно на телефоне!)
        if (window.innerWidth <= 820) {
          $$(".scroll-sheen-card").forEach((card) => {
            const rect = card.getBoundingClientRect();
            if (rect.bottom < 0 || rect.top > vh) return;
            const progress = 1 - (rect.top + rect.height * 0.3) / (vh + rect.height * 0.4);
            const clamped = Math.max(0, Math.min(1, progress));
            const sheenX = -75 + clamped * 225;
            card.style.setProperty("--sheen-x", `${sheenX.toFixed(1)}%`);
          });

          if (trackedSections.length > 0) {
            let activePill = trackedSections[0].pill;
            trackedSections.forEach(({ pill, sec }) => {
              if (sec.getBoundingClientRect().top <= 160) {
                activePill = pill;
              }
            });
            quickNavPills.forEach((p) => p.classList.toggle("is-active", p === activePill));
          }
        }
        tickingScroll = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // 4. Мгновенные упругие Reveal-анимации (без задержек на длинных секциях)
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

  // ==========================================================================
  // LIQUID TOUCH RIPPLE (ВОЛНА ОТ КАСАНИЯ ПАЛЬЦЕМ / КЛИКА)
  // ==========================================================================
  function initTouchRipples() {
    const selector = ".btn, .service-item, .hero-quick-row, .model-btn, .series-pill, .symptom-chip, .story-bubble, .storage-pill, .eval-pill, .category-tab, .xray-hotspot, .mqn-pill, .ymt-tab, .xray-mobile-toggle";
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
  // ИНТЕРАКТИВНЫЕ ИСТОРИИ (iOS STORIES ENGINE)
  // ==========================================================================
  function initStories() {
    if (!Array.isArray(STORIES) || STORIES.length === 0) return;
    const track = $("#storiesTrack");
    const modal = $("#storyModal");
    const progressBars = $("#storyProgressBars");
    const badgeText = $("#storyBadgeText");
    const iconWrap = $("#storyIconWrap");
    const titleEl = $("#storyTitle");
    const textEl = $("#storyText");
    const ctaBtn = $("#storyCtaBtn");
    const closeBtn = $("#storyCloseBtn");
    const prevBtn = $("#storyPrevBtn");
    const nextBtn = $("#storyNextBtn");

    if (!track || !modal) return;

    const seenSet = new Set();
    let activeIdx = 0;
    let storyTimer = null;
    let touchStartX = 0;

    const storyIcons = {
      rub: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M8 19V5h5a4 4 0 0 1 0 8H6m0 3h7" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      phone: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><rect x="6" y="2.5" width="12" height="19" rx="3" stroke="currentColor" stroke-width="1.8"/><path d="M10 5.5H14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
      swap: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      layers: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M12 3l9 4.5-9 4.5-9-4.5L12 3zm-9 9l9 4.5 9-4.5m-18 4.5L12 21l9-4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      pin: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M12 21s7-5.8 7-11.5a7 7 0 1 0-14 0C5 15.2 12 21 12 21z" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="9.5" r="2.5" stroke="currentColor" stroke-width="1.8"/></svg>`
    };

    function renderTrack() {
      track.innerHTML = STORIES.map((st, idx) => {
        const seen = seenSet.has(st.id) ? "is-seen" : "";
        return `
          <button type="button" class="story-bubble ${seen}" data-story-idx="${idx}">
            <span class="story-ring">
              <span class="story-inner" aria-hidden="true">${storyIcons[st.icon] || storyIcons.phone}</span>
            </span>
            <span class="story-label">${st.label}</span>
          </button>
        `;
      }).join("");
    }

    function scheduleNext() {
      clearTimeout(storyTimer);
      storyTimer = setTimeout(() => {
        if (activeIdx < STORIES.length - 1) {
          showStory(activeIdx + 1);
        } else {
          closeStory();
        }
      }, 5000);
    }

    function showStory(index) {
      activeIdx = Math.max(0, Math.min(STORIES.length - 1, index));
      const st = STORIES[activeIdx];
      seenSet.add(st.id);
      renderTrack();

      if (progressBars) {
        progressBars.innerHTML = STORIES.map((_, i) => {
          const cls = i < activeIdx ? "is-done" : i === activeIdx ? "is-active" : "";
          return `<div class="story-prog-track ${cls}"><div class="story-prog-fill"></div></div>`;
        }).join("");
      }

      if (badgeText) badgeText.textContent = st.badge;
      if (iconWrap) iconWrap.innerHTML = storyIcons[st.icon] || storyIcons.phone;
      if (titleEl) titleEl.textContent = st.title;
      if (textEl) textEl.textContent = st.text;
      if (ctaBtn) {
        ctaBtn.textContent = st.ctaText;
        ctaBtn.setAttribute("data-story-target", st.ctaTarget);
      }

      modal.classList.remove("is-paused");
      scheduleNext();
    }

    function openStory(index) {
      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      document.body.classList.add("modal-open");
      showStory(index);
    }

    function closeStory() {
      clearTimeout(storyTimer);
      modal.classList.remove("is-open", "is-paused");
      modal.setAttribute("aria-hidden", "true");
      document.body.classList.remove("modal-open");
    }

    track.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-story-idx]");
      if (!btn) return;
      openStory(Number(btn.getAttribute("data-story-idx")) || 0);
    });

    if (closeBtn) closeBtn.addEventListener("click", closeStory);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeStory();
    });
    document.addEventListener("keydown", (e) => {
      if (!modal.classList.contains("is-open")) return;
      if (e.key === "Escape") closeStory();
      if (e.key === "ArrowRight") {
        if (activeIdx < STORIES.length - 1) showStory(activeIdx + 1);
        else closeStory();
      }
      if (e.key === "ArrowLeft" && activeIdx > 0) showStory(activeIdx - 1);
    });

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        if (activeIdx > 0) showStory(activeIdx - 1);
        else showStory(0);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        if (activeIdx < STORIES.length - 1) showStory(activeIdx + 1);
        else closeStory();
      });
    }

    // Пауза при удержании и свайпы влево/вправо на смартфоне
    const stage = $(".story-stage", modal);
    if (stage) {
      stage.addEventListener("pointerdown", () => {
        clearTimeout(storyTimer);
        modal.classList.add("is-paused");
      });
      stage.addEventListener("pointerup", () => {
        modal.classList.remove("is-paused");
        scheduleNext();
      });
      stage.addEventListener("touchstart", (e) => {
        touchStartX = e.changedTouches[0].clientX;
      }, { passive: true });
      stage.addEventListener("touchend", (e) => {
        const dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 48) {
          if (dx < 0) {
            if (activeIdx < STORIES.length - 1) showStory(activeIdx + 1);
            else closeStory();
          } else if (activeIdx > 0) {
            showStory(activeIdx - 1);
          }
        }
      }, { passive: true });
    }

    if (ctaBtn) {
      ctaBtn.addEventListener("click", () => {
        const targetSel = ctaBtn.getAttribute("data-story-target");
        closeStory();
        if (targetSel === "#tradein-eval") {
          setMobileView("tradein");
          const evalTab = $("#tradeTabEval");
          if (evalTab) evalTab.click();
          const sec = $("#tradein");
          if (sec) sec.scrollIntoView({ behavior: "smooth" });
          return;
        }
        if (targetSel === "#tradein") setMobileView("tradein");
        else if (targetSel === "#parts" || targetSel === "#guarantees" || targetSel === "#faq") setMobileView("about");
        else if (targetSel === "#reviews" || targetSel === "#contacts") setMobileView("reviews");
        else if (targetSel === "#calculator") setMobileView("repair");

        if (targetSel === "#reviews" && STORIES[activeIdx] && STORIES[activeIdx].id === "location") {
          const mapTab = $("[data-ymt='map']");
          if (mapTab) mapTab.click();
        }
        const targetEl = targetSel ? $(targetSel) : null;
        if (targetEl) targetEl.scrollIntoView({ behavior: "smooth" });
      });
    }

    renderTrack();
  }

  // ==========================================================================
  // ИНТЕРАКТИВНАЯ РЕНТГЕН-СХЕМА IPHONE В КАЛЬКУЛЯТОРЕ
  // ==========================================================================
  function initXrayBlueprint() {
    if (!Array.isArray(IPHONE_HOTSPOTS) || IPHONE_HOTSPOTS.length === 0) return;
    const container = $("#xrayHotspots");
    const activeTitle = $("#xrayActiveTitle");
    const activeDesc = $("#xrayActiveDesc");
    if (!container) return;

    let activeHotspotId = null;

    function renderHotspots() {
      container.innerHTML = IPHONE_HOTSPOTS.map((spot) => {
        const active = spot.id === activeHotspotId ? "is-active" : "";
        return `
          <button
            type="button"
            class="xray-hotspot ${active}"
            style="left: ${spot.x}%; top: ${spot.y}%;"
            data-hotspot="${spot.id}"
            aria-label="${spot.label}"
            title="${spot.label}"
          >
            <span class="xray-hotspot-dot" aria-hidden="true"></span>
          </button>
        `;
      }).join("");
    }

    container.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-hotspot]");
      if (!btn) return;
      const spotId = btn.getAttribute("data-hotspot");
      const spot = IPHONE_HOTSPOTS.find((s) => s.id === spotId);
      if (!spot) return;

      activeHotspotId = spot.id;
      renderHotspots();

      if (activeTitle) activeTitle.textContent = spot.label;
      if (activeDesc) activeDesc.textContent = spot.description;

      spot.services.forEach((srvId) => state.selectedServices.add(srvId));
      state.category = "all";
      state.searchQuery = "";
      const searchEl = $("#serviceSearch");
      if (searchEl) searchEl.value = "";
      renderCategories();
      renderServices();
      renderSummary();
      showToast(`Добавили в расчёт: ${spot.label}`);
    });

    renderHotspots();
  }

  // ==========================================================================
  // Б/У IPHONE, TRADE-IN И ВЫКУП
  // ==========================================================================
  function initTradeInSection() {
    if (!TRADEIN_CATALOG) return;
    const tabCatalog = $("#tradeTabCatalog");
    const tabEval = $("#tradeTabEval");
    const panelCatalog = $("#tradeCatalogPanel");
    const panelEval = $("#tradeEvalPanel");
    const filtersEl = $("#preownedFilters");
    const gridEl = $("#preownedGrid");

    if (!tabCatalog || !tabEval || !panelCatalog || !panelEval) return;

    let activeFilter = "all";
    const storageByItem = {};
    TRADEIN_CATALOG.items.forEach((item) => {
      storageByItem[item.id] = item.storages[0];
    });

    const evalOpts = TRADEIN_CATALOG.evalOptions;
    const evalState = {
      model: evalOpts.models[2] || evalOpts.models[0],
      storage: evalOpts.storages[1] || evalOpts.storages[0],
      condition: evalOpts.conditions[1] || evalOpts.conditions[0],
      goal: evalOpts.goals[0]
    };
    const evalTouched = new Set(["model"]);

    function switchTradeTab(mode) {
      const isCatalog = mode === "catalog";
      tabCatalog.classList.toggle("is-active", isCatalog);
      tabCatalog.setAttribute("aria-selected", String(isCatalog));
      tabEval.classList.toggle("is-active", !isCatalog);
      tabEval.setAttribute("aria-selected", String(!isCatalog));
      panelCatalog.hidden = !isCatalog;
      panelEval.hidden = isCatalog;
    }

    tabCatalog.addEventListener("click", () => switchTradeTab("catalog"));
    tabEval.addEventListener("click", () => switchTradeTab("eval"));

    function renderFilters() {
      if (!filtersEl) return;
      filtersEl.innerHTML = TRADEIN_CATALOG.filters
        .map((f) => {
          const active = f.id === activeFilter ? "is-active" : "";
          return `<button type="button" class="category-tab ${active}" role="tab" aria-selected="${f.id === activeFilter}" data-preowned-filter="${f.id}">${f.label}</button>`;
        })
        .join("");
    }

    function renderCatalog() {
      if (!gridEl) return;
      const items = TRADEIN_CATALOG.items.filter(
        (item) => activeFilter === "all" || item.group === activeFilter
      );
      gridEl.innerHTML = items
        .map((item) => {
          const selectedStorage = storageByItem[item.id] || item.storages[0];
          const storagePills = item.storages
            .map((st) => {
              const active = st === selectedStorage ? "is-active" : "";
              return `<button type="button" class="storage-pill ${active}" data-item-id="${item.id}" data-storage="${st}">${st}</button>`;
            })
            .join("");

          return `
            <article class="preowned-card spotlight-card">
              <div>
                <span class="preowned-tag">${item.tag}</span>
                <h3 class="preowned-name">${item.name}</h3>
                <p class="preowned-perks">${item.perks}</p>
                <div class="storage-pills" role="group" aria-label="Память ${item.name}">
                  ${storagePills}
                </div>
              </div>
              <div class="preowned-actions">
                <button type="button" class="btn btn-tg" data-preowned-tg="${item.id}">
                  <span>Наличие в Telegram</span>
                </button>
                <button type="button" class="btn btn-vk" data-preowned-vk="${item.id}">
                  <span>В ВКонтакте</span>
                </button>
              </div>
            </article>
          `;
        })
        .join("");
    }

    if (filtersEl) {
      filtersEl.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-preowned-filter]");
        if (!btn) return;
        activeFilter = btn.getAttribute("data-preowned-filter");
        renderFilters();
        renderCatalog();
      });
    }

    if (gridEl) {
      gridEl.addEventListener("click", (e) => {
        const stBtn = e.target.closest("[data-storage]");
        if (stBtn) {
          const id = stBtn.getAttribute("data-item-id");
          storageByItem[id] = stBtn.getAttribute("data-storage");
          renderCatalog();
          return;
        }
        const tgBtn = e.target.closest("[data-preowned-tg]");
        if (tgBtn) {
          const item = TRADEIN_CATALOG.items.find((i) => i.id === tgBtn.getAttribute("data-preowned-tg"));
          if (!item) return;
          const st = storageByItem[item.id] || item.storages[0];
          openTelegram(`Здравствуйте, ${SITE_CONFIG.brandName}! Интересует проверенный ${item.name} (${st}). Подскажите наличие и актуальные варианты!`);
          return;
        }
        const vkBtn = e.target.closest("[data-preowned-vk]");
        if (vkBtn) {
          const item = TRADEIN_CATALOG.items.find((i) => i.id === vkBtn.getAttribute("data-preowned-vk"));
          if (!item) return;
          const st = storageByItem[item.id] || item.storages[0];
          openVK(`Здравствуйте, ${SITE_CONFIG.brandName}! Интересует проверенный ${item.name} (${st}). Подскажите наличие и актуальные варианты!`);
        }
      });
    }

    // Квиз оценки Trade-In / Выкуп
    function buildEvalMessage() {
      return [
        `Здравствуйте, ${SITE_CONFIG.brandName}! Хочу узнать оценку устройства (Trade-In / выкуп):`,
        `Модель: ${evalState.model}`,
        `Память: ${evalState.storage}`,
        `Состояние: ${evalState.condition}`,
        `Цель: ${evalState.goal}`
      ].join("\n");
    }

    function renderEvalQuiz() {
      const groups = [
        { el: $("#evalModels"), list: evalOpts.models, key: "model" },
        { el: $("#evalStorages"), list: evalOpts.storages, key: "storage" },
        { el: $("#evalConditions"), list: evalOpts.conditions, key: "condition" },
        { el: $("#evalGoals"), list: evalOpts.goals, key: "goal" }
      ];
      groups.forEach(({ el, list, key }) => {
        if (!el) return;
        el.innerHTML = list
          .map((val) => {
            const active = evalState[key] === val ? "is-active" : "";
            return `<button type="button" class="eval-pill ${active}" data-eval-key="${key}" data-eval-val="${escapeHtml(val)}">${val}</button>`;
          })
          .join("");
      });

      const stepsDone = Math.max(1, evalTouched.size);
      const percent = Math.min(100, stepsDone * 25);
      const fill = $("#evalProgressFill");
      const label = $("#evalProgressLabel");
      if (fill) fill.style.width = `${percent}%`;
      if (label) label.textContent = stepsDone === 4 ? "Готово к оценке (4 из 4)" : `Шаг ${stepsDone} из 4`;

      const preview = $("#evalMessagePreview");
      if (preview) preview.textContent = buildEvalMessage();
    }

    if (panelEval) {
      panelEval.addEventListener("click", (e) => {
        const pill = e.target.closest("[data-eval-key]");
        if (!pill) return;
        const key = pill.getAttribute("data-eval-key");
        const val = pill.getAttribute("data-eval-val");
        evalState[key] = val;
        evalTouched.add(key);
        renderEvalQuiz();
      });
    }

    const evalTgBtn = $("#evalTgBtn");
    const evalVkBtn = $("#evalVkBtn");
    const copyEvalBtn = $("#copyEvalMsgBtn");
    if (evalTgBtn) evalTgBtn.addEventListener("click", () => openTelegram(buildEvalMessage()));
    if (evalVkBtn) evalVkBtn.addEventListener("click", () => openVK(buildEvalMessage()));
    if (copyEvalBtn) {
      copyEvalBtn.addEventListener("click", async () => {
        await copyToClipboard(buildEvalMessage());
        showToast("Запрос на оценку Trade-In скопирован");
      });
    }

    renderFilters();
    renderCatalog();
    renderEvalQuiz();
  }

  // ==========================================================================
  // СЛАЙДЕР ДО / ПОСЛЕ + КЛИКАБЕЛЬНЫЕ КАРТОЧКИ ЗАПЧАСТЕЙ
  // ==========================================================================
  function initBeforeAfterAndParts() {
    const sliderCard = $("#baSliderCard");
    const baRange = $("#baRange");
    if (sliderCard && baRange) {
      const updatePos = () => {
        sliderCard.style.setProperty("--ba-pos", `${baRange.value}%`);
      };
      baRange.addEventListener("input", updatePos);
      updatePos();
    }

    $$("[data-part-pref]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pref = btn.getAttribute("data-part-pref") || "";
        state.clientComment = pref;
        const commentInput = $("#clientCommentInput");
        if (commentInput) commentInput.value = pref;
        openModal();
      });
    });
  }

  // ==========================================================================
  // МОБИЛЬНЫЕ УЛУЧШЕНИЯ (СХЕМА, СПИСОК УСЛУГ, КАРТА/ОТЗЫВЫ БЕЗ ЗАЛИПАНИЯ)
  // ==========================================================================
  // ==========================================================================
  // ПЕРЕКЛЮЧЕНИЕ РАЗДЕЛОВ САЙТА (ГЛАВНАЯ / КАЛЬКУЛЯТОР / Б/У / ЗАПЧАСТИ)
  // ==========================================================================
  function setActiveTab(tabName, scrollTopNow = true) {
    const mainEl = $("#top");
    if (!mainEl) return;
    mainEl.setAttribute("data-active-tab", tabName);

    $$("[data-section-tab]").forEach((btn) => {
      const isMatch = btn.getAttribute("data-section-tab") === tabName;
      if (btn.classList.contains("nav-tab-btn") || btn.classList.contains("mqn-pill") || btn.classList.contains("mobile-tab-btn")) {
        btn.classList.toggle("is-active", isMatch);
      }
    });

    // Закрываем мобильное меню при выборе раздела
    const mobileMenu = $("#mobileMenu");
    const burgerBtn = $("#burgerBtn");
    if (mobileMenu && mobileMenu.classList.contains("is-open")) {
      mobileMenu.classList.remove("is-open");
      mobileMenu.setAttribute("aria-hidden", "true");
      if (burgerBtn) {
        burgerBtn.classList.remove("is-open");
        burgerBtn.setAttribute("aria-expanded", "false");
      }
    }

    // Принудительно показываем все reveal-элементы внутри открытого раздела
    $$(`[data-tab="${tabName}"] .reveal`).forEach((el) => el.classList.add("is-visible"));

    if (scrollTopNow) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function initMobileEnhancements() {
    // Делегированный клик по всем кнопкам переключения разделов (шапка, мобильная полоса, плитки, футер)
    document.addEventListener("click", (e) => {
      const tabBtn = e.target.closest("[data-section-tab]");
      if (!tabBtn) return;
      const targetTab = tabBtn.getAttribute("data-section-tab");
      if (targetTab) {
        setActiveTab(targetTab, true);
      }
    });

    // Поддержка прямого открытия с хешем (например index.html#tradein из devices.html)
    const hashMap = {
      "#calculator": "calculator",
      "#tradein": "tradein",
      "#parts": "about",
      "#process": "about",
      "#guarantees": "about",
      "#faq": "about",
      "#reviews": "home",
      "#contacts": "home"
    };
    if (window.location.hash && hashMap[window.location.hash]) {
      setActiveTab(hashMap[window.location.hash], false);
    }

    const xrayToggle = $("#xrayMobileToggle");
    const xrayWrap = $("#iphoneXrayWrap");
    if (xrayToggle && xrayWrap) {
      xrayToggle.addEventListener("click", () => {
        const open = xrayWrap.classList.toggle("is-xray-open");
        xrayToggle.setAttribute("aria-expanded", String(open));
      });
    }

    const toggleMoreBtn = $("#toggleAllServicesBtn");
    if (toggleMoreBtn) {
      toggleMoreBtn.addEventListener("click", () => {
        state.showAllServicesMobile = !state.showAllServicesMobile;
        renderServices();
      });
    }

    const ymtContainer = $("#yandexMobileTabs");
    const reviewsFrame = $(".yandex-widget-frame");
    const mapCard = $(".yandex-map-card");
    const mapShield = $("#mapTouchShield");

    if (mapCard) {
      mapCard.classList.add("is-mobile-hidden");
    }

    if (ymtContainer && reviewsFrame && mapCard) {
      ymtContainer.addEventListener("click", (e) => {
        const tab = e.target.closest("[data-ymt]");
        if (!tab) return;
        const mode = tab.getAttribute("data-ymt");
        const isMap = mode === "map";
        $$(".ymt-tab", ymtContainer).forEach((btn) => {
          const active = btn === tab;
          btn.classList.toggle("is-active", active);
          btn.setAttribute("aria-selected", String(active));
        });
        reviewsFrame.classList.toggle("is-mobile-hidden", isMap);
        mapCard.classList.toggle("is-mobile-hidden", !isMap);
        if (!isMap && mapShield) {
          mapShield.classList.remove("is-unlocked");
        }
      });
    }

    if (mapShield) {
      mapShield.addEventListener("click", () => {
        mapShield.classList.add("is-unlocked");
      });
    }

    let lastIsMobile = window.innerWidth <= 820;
    window.addEventListener("resize", () => {
      const nowMobile = window.innerWidth <= 820;
      if (nowMobile !== lastIsMobile) {
        lastIsMobile = nowMobile;
        renderServices();
      }
    });
  }

  // ==========================================================================
  // ПРИВЯЗКА СОБЫТИЙ
  // ==========================================================================
  function bindEvents() {
    // Мобильное меню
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

    // Кнопки открытия модального окна (включая умную мобильную пилюлю и кнопку в Hero)
    const openModalTriggers = ["#headerChatBtn", "#mobileChatBtn", "#openBookingModalBtn", "#mobileCartPill", "#heroQuickModalBtn"];
    openModalTriggers.forEach((sel) => {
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

    // Кнопка "Другая техника (не Apple)" в Hero
    const heroOtherBtn = $("#heroOtherTechBtn");
    if (heroOtherBtn) {
      heroOtherBtn.addEventListener("click", () => {
        setMode("other");
        const calcSection = $("#calculator");
        if (calcSection) calcSection.scrollIntoView({ behavior: "smooth" });
      });
    }

    // Переключатель режимов
    const tabIphone = $("#modeTabIphone");
    const tabOther = $("#modeTabOther");
    if (tabIphone) tabIphone.addEventListener("click", () => setMode("iphone"));
    if (tabOther) tabOther.addEventListener("click", () => setMode("other"));

    // Выбор серии
    const seriesList = $("#seriesList");
    const customModelInput = $("#customIphoneModelInput");
    if (seriesList) {
      seriesList.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-series]");
        if (!btn) return;
        const newSeries = btn.getAttribute("data-series");
        if (newSeries === state.series) return;
        state.series = newSeries;
        state.modelId = null;
        state.customModel = "";
        if (customModelInput) customModelInput.value = "";
        renderSeries();
        renderModels();
        renderServices();
        renderSummary();
      });
    }

    // Выбор модели
    const modelsList = $("#modelsList");
    if (modelsList) {
      modelsList.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-model]");
        if (!btn) return;
        state.modelId = btn.getAttribute("data-model");
        state.customModel = "";
        if (customModelInput) customModelInput.value = "";
        renderModels();
        renderServices();
        renderSummary();
      });
    }

    // Ручной ввод другой модели iPhone (X, 8, 7, SE и т.д.)
    if (customModelInput) {
      customModelInput.addEventListener("input", (e) => {
        state.customModel = e.target.value;
        if (state.customModel.trim() && (state.series || state.modelId)) {
          state.series = null;
          state.modelId = null;
          renderSeries();
          renderModels();
        }
        renderSummary();
      });
    }

    // Категории услуг
    const categoryTabs = $("#categoryTabs");
    if (categoryTabs) {
      categoryTabs.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-category]");
        if (!btn) return;
        state.category = btn.getAttribute("data-category");
        renderCategories();
        renderServices();
      });
    }

    // Поиск услуг
    const searchInput = $("#serviceSearch");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        state.searchQuery = e.target.value;
        renderServices();
      });
    }

    // Выбор / снятие услуги
    const servicesGrid = $("#servicesGrid");
    if (servicesGrid) {
      servicesGrid.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-service]");
        if (!btn) return;
        const serviceId = btn.getAttribute("data-service");
        if (state.selectedServices.has(serviceId)) {
          state.selectedServices.delete(serviceId);
        } else {
          state.selectedServices.add(serviceId);
        }
        renderServices();
        renderSummary();
      });
    }

    // Удаление услуги из панели расчёта
    const summaryList = $("#summarySelectedList");
    if (summaryList) {
      summaryList.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-remove-service]");
        if (!btn) return;
        state.selectedServices.delete(btn.getAttribute("data-remove-service"));
        renderServices();
        renderSummary();
      });
    }

    // Очистить все услуги
    const clearBtn = $("#clearServicesBtn");
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        state.selectedServices.clear();
        renderServices();
        renderSummary();
      });
    }

    // Быстрые строки популярных услуг в Hero-карточке -> сразу открывают раздел Калькулятор
    $$("[data-quick-service]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const serviceId = btn.getAttribute("data-quick-service");
        if (!serviceId) return;
        setActiveTab("calculator", true);
        setMode("iphone");
        state.selectedServices.add(serviceId);
        renderServices();
        renderSummary();
      });
    });

    const heroTgBtn = $("#heroTgBtn");
    const heroVkBtn = $("#heroVkBtn");
    if (heroTgBtn) heroTgBtn.addEventListener("click", () => openTelegram(buildMessengerMessage(true)));
    if (heroVkBtn) heroVkBtn.addEventListener("click", () => openVK(buildMessengerMessage(true)));

    // Быстрый подбор по симптому
    const symptomChips = $("#symptomChips");
    if (symptomChips) {
      symptomChips.addEventListener("click", (e) => {
        const chip = e.target.closest("[data-symptom]");
        if (!chip) return;
        const ids = chip.getAttribute("data-symptom").split(",").map((s) => s.trim()).filter(Boolean);
        state.selectedServices.clear();
        ids.forEach((id) => state.selectedServices.add(id));
        state.category = "all";
        state.searchQuery = "";
        const searchEl = $("#serviceSearch");
        if (searchEl) searchEl.value = "";
        renderCategories();
        renderServices();
        renderSummary();
        showToast("Подобрали нужные услуги под вашу проблему");
      });
    }

    // Онлайн-консультация, мобильная панель и плавающий док
    ["#consultTgBtn", "#dockTgBtn", "#mobileBarTgBtn"].forEach((sel) => {
      const btn = $(sel);
      if (btn) btn.addEventListener("click", () => openTelegram(buildMessengerMessage(true)));
    });
    ["#consultVkBtn", "#dockVkBtn", "#mobileBarVkBtn"].forEach((sel) => {
      const btn = $(sel);
      if (btn) btn.addEventListener("click", () => openVK(buildMessengerMessage(true)));
    });

    const dock = $("#floatingDock");
    const dockToggle = $("#floatingDockToggle");
    const dockMenu = $("#floatingDockMenu");
    if (dock && dockToggle && dockMenu) {
      dockToggle.addEventListener("click", () => {
        const isOpen = dock.classList.toggle("is-open");
        dockToggle.setAttribute("aria-expanded", String(isOpen));
        dockMenu.setAttribute("aria-hidden", String(!isOpen));
      });
      document.addEventListener("click", (e) => {
        if (!dock.contains(e.target) && dock.classList.contains("is-open")) {
          dock.classList.remove("is-open");
          dockToggle.setAttribute("aria-expanded", "false");
          dockMenu.setAttribute("aria-hidden", "true");
        }
      });
    }

    // Быстрые кнопки ТГ/ВК в Summary и в контактах
    const quickTg = $("#quickTgBtn");
    const quickVk = $("#quickVkBtn");
    const footerTg = $("#footerTgBtn");
    const footerVk = $("#footerVkBtn");

    if (quickTg) quickTg.addEventListener("click", () => openTelegram(buildMessengerMessage(true)));
    if (quickVk) quickVk.addEventListener("click", () => openVK(buildMessengerMessage(true)));
    if (footerTg) footerTg.addEventListener("click", () => openTelegram(buildMessengerMessage(true)));
    if (footerVk) footerVk.addEventListener("click", () => openVK(buildMessengerMessage(true)));

    // Режим "Другая техника"
    const otherDeviceInput = $("#otherDeviceInput");
    const otherIssueInput = $("#otherIssueInput");
    if (otherDeviceInput) {
      otherDeviceInput.addEventListener("input", (e) => {
        state.otherDevice = e.target.value;
        updatePreviews();
      });
    }
    if (otherIssueInput) {
      otherIssueInput.addEventListener("input", (e) => {
        state.otherIssue = e.target.value;
        updatePreviews();
      });
    }

    const otherTgBtn = $("#otherTgBtn");
    const otherVkBtn = $("#otherVkBtn");
    const copyOtherMsgBtn = $("#copyOtherMsgBtn");
    if (otherTgBtn) {
      otherTgBtn.addEventListener("click", () => {
        state.mode = "other";
        openTelegram(buildMessengerMessage(false));
      });
    }
    if (otherVkBtn) {
      otherVkBtn.addEventListener("click", () => {
        state.mode = "other";
        openVK(buildMessengerMessage(false));
      });
    }
    if (copyOtherMsgBtn) {
      copyOtherMsgBtn.addEventListener("click", async () => {
        const prev = state.mode;
        state.mode = "other";
        const msg = buildMessengerMessage(false);
        state.mode = prev;
        await copyToClipboard(msg);
        showToast("Текст сообщения скопирован в буфер обмена");
      });
    }

    // Модальное окно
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

    const clientNameInput = $("#clientNameInput");
    const clientCommentInput = $("#clientCommentInput");
    if (clientNameInput) {
      clientNameInput.addEventListener("input", (e) => {
        state.clientName = e.target.value;
        updatePreviews();
      });
    }
    if (clientCommentInput) {
      clientCommentInput.addEventListener("input", (e) => {
        state.clientComment = e.target.value;
        updatePreviews();
      });
    }

    const copyModalMsgBtn = $("#copyModalMsgBtn");
    const modalTgBtn = $("#modalTgBtn");
    const modalVkBtn = $("#modalVkBtn");

    if (copyModalMsgBtn) {
      copyModalMsgBtn.addEventListener("click", async () => {
        await copyToClipboard(buildMessengerMessage(true));
        showToast("Текст расчёта скопирован в буфер обмена");
      });
    }
    if (modalTgBtn) {
      modalTgBtn.addEventListener("click", () => openTelegram(buildMessengerMessage(true)));
    }
    if (modalVkBtn) {
      modalVkBtn.addEventListener("click", () => openVK(buildMessengerMessage(true)));
    }

    // FAQ аккордеон
    const faqList = $("#faqList");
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

  // ==========================================================================
  // ЗАПУСК
  // ==========================================================================
  hydrateConfig();
  renderSeries();
  renderModels();
  renderCategories();
  renderServices();
  renderSummary();
  renderPartsComparison();
  renderReviews();
  renderFAQ();
  bindEvents();
  initTouchRipples();
  initStories();
  initXrayBlueprint();
  initTradeInSection();
  initBeforeAfterAndParts();
  initMobileEnhancements();
  initPremiumEffects();
})();
