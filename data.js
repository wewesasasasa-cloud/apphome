/**
 * ============================================================================
 *  КОНФИГУРАЦИЯ И ДАННЫЕ САЙТА SMART PRICE
 *  ----------------------------------------------------------------------------
 *  Этот файл устроен модульно:
 *  1. SITE_CONFIG        — контакты, ссылки на Telegram и ВК, адрес.
 *  2. IPHONE_SERIES      — линейки и модели iPhone (от 11 до 18 Pro Max).
 *  3. SERVICE_CATEGORIES — категории для фильтрации услуг.
 *  4. SERVICES           — список услуг для iPhone.
 *                          Все платные цены указываются в формате «от N ₽»,
 *                          итоговая стоимость всегда договорная (уточняется в чате).
 *                          Параметры услуги:
 *                          - priceType: 'from' | 'free' | 'negotiable'
 *                          - fromPrice: число (например, 1000 -> «от 1 000 ₽»)
 *  5. PARTS_COMPARISON   — сравнение запчастей (Оригинал / Аналог).
 *  6. REVIEWS            — отзывы клиентов.
 *  7. FAQ_ITEMS          — частые вопросы.
 *  8. OTHER_DEVICES      — данные для страницы «Телефоны и планшеты» (devices.html).
 * ============================================================================
 */

window.APPHOME_DATA = {
  // 1. ОСНОВНЫЕ КОНТАКТЫ И НАСТРОЙКИ
  SITE_CONFIG: {
    brandName: "Smart Price",
    tagline: "Премиальный сервис ремонта iPhone",
    city: "Владимир",
    address: "ул. Гагарина, 6, этаж 1",
    workHours: "Ежедневно с 10:00 до 19:00",
    phoneDisplay: "+7 (996) 441-61-85",
    phoneHref: "tel:+79964416185",
    yandexOrgId: "11852754593",
    yandexMapsUrl: "https://yandex.ru/maps/org/epl_khoum/11852754593/",
    yandexRating: "5,0",
    yandexReviewsSummary: "213 отзывов • 233 оценки на Яндекс Картах",

    // Замените на реальные юзернеймы без символа @ и без https://
    telegramUsername: "smartprice_service", // откроет https://t.me/smartprice_service?text=...
    vkGroup: "smartprice_service",          // откроет https://vk.me/smartprice_service

    // Пометка о запчастях и стоимости работы без детали
    partsNotice:
      "Все цены на сайте указаны «от» за работу мастера — без учёта стоимости самой детали. Полную стоимость (работа + оригинал или качественный аналог) под вашу модель согласуем в чате."
  },

  // 2. ЛИНЕЙКИ И МОДЕЛИ IPHONE (11 — 18)
  IPHONE_SERIES: [
    {
      series: "18",
      label: "iPhone 18",
      badge: "NEW",
      models: [
        { id: "18-pro-max", name: "iPhone 18 Pro Max" },
        { id: "18-pro", name: "iPhone 18 Pro" },
        { id: "18-air", name: "iPhone 18 Air" },
        { id: "18", name: "iPhone 18" }
      ]
    },
    {
      series: "17",
      label: "iPhone 17",
      models: [
        { id: "17-pro-max", name: "iPhone 17 Pro Max" },
        { id: "17-pro", name: "iPhone 17 Pro" },
        { id: "17-air", name: "iPhone 17 Air" },
        { id: "17", name: "iPhone 17" }
      ]
    },
    {
      series: "16",
      label: "iPhone 16",
      models: [
        { id: "16-pro-max", name: "iPhone 16 Pro Max" },
        { id: "16-pro", name: "iPhone 16 Pro" },
        { id: "16-plus", name: "iPhone 16 Plus" },
        { id: "16", name: "iPhone 16" }
      ]
    },
    {
      series: "15",
      label: "iPhone 15",
      models: [
        { id: "15-pro-max", name: "iPhone 15 Pro Max" },
        { id: "15-pro", name: "iPhone 15 Pro" },
        { id: "15-plus", name: "iPhone 15 Plus" },
        { id: "15", name: "iPhone 15" }
      ]
    },
    {
      series: "14",
      label: "iPhone 14",
      models: [
        { id: "14-pro-max", name: "iPhone 14 Pro Max" },
        { id: "14-pro", name: "iPhone 14 Pro" },
        { id: "14-plus", name: "iPhone 14 Plus" },
        { id: "14", name: "iPhone 14" }
      ]
    },
    {
      series: "13",
      label: "iPhone 13",
      models: [
        { id: "13-pro-max", name: "iPhone 13 Pro Max" },
        { id: "13-pro", name: "iPhone 13 Pro" },
        { id: "13", name: "iPhone 13" },
        { id: "13-mini", name: "iPhone 13 mini" }
      ]
    },
    {
      series: "12",
      label: "iPhone 12",
      models: [
        { id: "12-pro-max", name: "iPhone 12 Pro Max" },
        { id: "12-pro", name: "iPhone 12 Pro" },
        { id: "12", name: "iPhone 12" },
        { id: "12-mini", name: "iPhone 12 mini" }
      ]
    },
    {
      series: "11",
      label: "iPhone 11",
      models: [
        { id: "11-pro-max", name: "iPhone 11 Pro Max" },
        { id: "11-pro", name: "iPhone 11 Pro" },
        { id: "11", name: "iPhone 11" }
      ]
    }
  ],

  // 3. КАТЕГОРИИ УСЛУГ
  SERVICE_CATEGORIES: [
    { id: "all", label: "Все услуги" },
    { id: "screen-body", label: "Экран и корпус" },
    { id: "power-audio", label: "Питание, звук и кнопки" },
    { id: "camera-board", label: "Камера, влага и ПО" },
    { id: "protection", label: "Защита и диагностика" }
  ],

  // 4. МОДУЛЬНЫЙ СПИСОК УСЛУГ IPHONE (ФОРМАТ «ОТ» + ДОГОВОРНАЯ)
  SERVICES: [
    {
      id: "display",
      name: "Замена экрана",
      category: "screen-body",
      description: "Полная замена дисплейного модуля с переносом True Tone и восстановлением проклейки.",
      priceType: "from",
      fromPrice: 1000
    },
    {
      id: "glass",
      name: "Замена стекла дисплея",
      category: "screen-body",
      description: "Заводская переклейка разбитого стекла с сохранением вашей оригинальной матрицы.",
      priceType: "from",
      fromPrice: 1000
    },
    {
      id: "back-glass",
      name: "Замена задней крышки",
      category: "screen-body",
      description: "Аккуратное снятие разбитого заднего стекла и установка новой крышки в цвет корпуса.",
      priceType: "from",
      fromPrice: 1000
    },
    {
      id: "housing",
      name: "Замена корпуса iPhone",
      category: "screen-body",
      description: "Полный перенос всех комплектующих в новый корпус при деформации или сколах рамы.",
      priceType: "from",
      fromPrice: 1500
    },
    {
      id: "battery",
      name: "Замена аккумулятора",
      category: "power-audio",
      description: "Установка нового элемента питания с восстановлением влагозащитной проклейки.",
      priceType: "from",
      fromPrice: 590
    },
    {
      id: "charging-port",
      name: "Замена разъёма зарядки",
      category: "power-audio",
      description: "Замена шлейфа Lightning / USB-C при обрыве зарядки, люфте или отсутствии синхронизации.",
      priceType: "from",
      fromPrice: 590
    },
    {
      id: "volume-buttons",
      name: "Замена кнопок громкости",
      category: "power-audio",
      description: "Замена шлейфа регулировки громкости и переключателя / кнопки действия при залипании.",
      priceType: "from",
      fromPrice: 590
    },
    {
      id: "taptic-engine",
      name: "Замена вибромотора iPhone",
      category: "power-audio",
      description: "Замена модуля Taptic Engine при дребезжании, слабом отклике или отсутствии вибрации.",
      priceType: "from",
      fromPrice: 590
    },
    {
      id: "speaker",
      name: "Замена динамика",
      category: "power-audio",
      description: "Замена слухового или полифонического динамика при хрипах, тихом звуке или его пропадании.",
      priceType: "from",
      fromPrice: 490
    },
    {
      id: "microphone",
      name: "Замена микрофона",
      category: "power-audio",
      description: "Восстановление чёткой передачи голоса при звонках, записи видео и голосовых сообщений.",
      priceType: "from",
      fromPrice: 490
    },
    {
      id: "speaker-cleaning",
      name: "Чистка динамиков",
      category: "power-audio",
      description: "Бережная профессиональная очистка сеток динамиков и разъёма от пыли и загрязнений.",
      priceType: "from",
      fromPrice: 490
    },
    {
      id: "camera",
      name: "Замена камеры",
      category: "camera-board",
      description: "Замена основного или фронтального модуля камеры при мутных снимках, пятнах или сбое фокуса.",
      priceType: "from",
      fromPrice: 990
    },
    {
      id: "face-id",
      name: "Восстановление Face ID",
      category: "camera-board",
      description: "Ювелирная микропайка проектора точек и шлейфа TrueDepth с сохранением работы Face ID.",
      priceType: "negotiable",
      priceLabel: "Договорная"
    },
    {
      id: "water-damage",
      name: "Восстановление iPhone после влаги",
      category: "camera-board",
      description: "Ультразвуковая чистка материнской платы, удаление окислов и восстановление цепей питания.",
      priceType: "from",
      fromPrice: 990
    },
    {
      id: "unlock",
      name: "Разблокировка iPhone",
      category: "camera-board",
      description: "Помощь при забытом код-пароле, системных сбоях активации и программном восстановлении iOS.",
      priceType: "negotiable",
      priceLabel: "Договорная"
    },
    {
      id: "protective-glass",
      name: "Наклейка защитного стекла",
      category: "protection",
      description: "Идеальная установка закалённого защитного стекла с олеофобным покрытием без пыли и пузырей.",
      priceType: "from",
      fromPrice: 490
    },
    {
      id: "diagnostics",
      name: "Диагностика неисправности",
      category: "protection",
      description: "Полная аппаратная и программная проверка устройства с точным определением причины поломки.",
      priceType: "free",
      priceLabel: "Бесплатно"
    }
  ],

  // 5. СРАВНЕНИЕ ЗАПЧАСТЕЙ (ИНФОРМАЦИОННЫЙ БЛОК)
  PARTS_COMPARISON: [
    {
      parameter: "Цветопередача и яркость",
      original: "100% заводской охват P3 и пиковая яркость Apple",
      analog: "Высококачественные OLED-матрицы с отличной яркостью"
    },
    {
      parameter: "True Tone и ProMotion 120 Гц",
      original: "Полная нативная поддержка на всех Pro-моделях",
      analog: "True Tone поддерживается; ProMotion — в премиальных OLED"
    },
    {
      parameter: "Олеофобное покрытие и стекло",
      original: "Заводское стекло Ceramic Shield",
      analog: "Усиленное закалённое стекло с олеофобным слоем"
    },
    {
      parameter: "Стоимость ремонта",
      original: "Индивидуальный расчёт в чате, максимальный ресурс",
      analog: "Более доступный вариант — точную цену согласуем в чате"
    },
    {
      parameter: "Подбор и гарантия",
      original: "Согласуем в чате, расширенная гарантия Smart Price",
      analog: "Согласуем в чате, официальная гарантия Smart Price"
    }
  ],

  // 6. НАСТОЯЩИЕ ОТЗЫВЫ КЛИЕНТОВ С ЯНДЕКС КАРТ
  REVIEWS: [
    {
      author: "Максим Голубятников",
      date: "5 ноября 2026",
      source: "Яндекс Карты",
      rating: 5,
      text: "Отличный пункт ремонта телефонов! Всё сделали качественно и быстро, обслуживание на высшем уровне. Отдельная благодарность консультанту Илье за вежливость, внимательность и профессионализм. Остался очень доволен, обязательно буду обращаться ещё!"
    },
    {
      author: "Кирилл Отрубянников",
      date: "2 июля 2026",
      source: "Яндекс Карты",
      rating: 5,
      text: "Обращался в этот сервис по поводу ремонта смартфона (быстро разряжался и зависал). Мастер — настоящий профессионал своего дела! Быстро провел диагностику, сразу озвучил честную цену и починил всё в тот же день. Телефон теперь как новый. Спасибо за качественную работу и скорость!"
    },
    {
      author: "Лелик",
      date: "16 июля 2026",
      source: "Яндекс Карты",
      rating: 5,
      text: "Хочу выразить благодарность Александру за потраченное на меня время, помог подобрать самые идеальные и подходящие запчасти на мой телефон, сделал скидочку, теперь хожу и радуюсь своему полностью обслуженному телефону))"
    },
    {
      author: "Олег",
      date: "25 июля 2026",
      source: "Яндекс Карты",
      rating: 5,
      text: "Тут работают честные и порядочные люди. Ситуация у меня не ординарная, были проездом во Владимире, во время ливня потерял или украли у меня телефон. Я его заблокировал через аккаунт и через несколько дней мой телефон принесли ребятам в салон, они его приняли и позвонили мне. И абсолютно безвозмездно вернули мне его, отправили службой доставки. Спасибо Вам огромное!"
    },
    {
      author: "Кирилл Дубасов",
      date: "1 августа 2026",
      source: "Яндекс Карты",
      rating: 5,
      text: "Прекрасный магазин! Техника оригинальная, сервис на высоте, всё честно и без лишних навязанных услуг. Отдельная огромная благодарность консультанту Андрею! Профессионал своего дела: всё подробно рассказал, ответил на все вопросы, помог определиться с моделью и наклеить защитное стекло. Рекомендую!"
    },
    {
      author: "Yaromir",
      date: "1 августа 2026",
      source: "Яндекс Карты",
      rating: 5,
      text: "Отличный магазин! Всё быстро, понятно и на высшем уровне. Хочу отдельно отметить работу консультанта Андрея. Очень грамотный и внимательный сотрудник, помог быстро всё оформить, перенести данные и настроить телефон. Обслуживание 10 из 10! Обязательно вернусь сюда снова."
    }
  ],

  // 7. ЧАСТЫЕ ВОПРОСЫ (FAQ)
  FAQ_ITEMS: [
    {
      question: "Почему на сайте указаны цены «от» и что входит в эту стоимость?",
      answer:
        "На сайте указана ориентировочная стоимость работы мастера без учёта самой запчасти. Итоговая цена зависит от конкретной модели устройства и выбранной детали — оригинал или качественный аналог. Отправьте выбранные услуги в Telegram или ВКонтакте, и мастер озвучит полную сумму с деталью до начала ремонта."
    },
    {
      question: "Можно выбрать оригинальную запчасть или качественный аналог?",
      answer:
        "Да! Мы устанавливаем как оригинальные комплектующие, так и проверенные аналоги высокого класса. Вам не нужно гадать на сайте — отправьте заявку в Telegram или ВКонтакте, и мастер честно расскажет о разнице под вашу модель и бюджет."
    },
    {
      question: "Останутся ли все мои фото и данные на iPhone после ремонта?",
      answer:
        "При аппаратном ремонте (экран, аккумулятор, крышка, камера, динамики, разъём) память устройства не затрагивается — все ваши фотографии, переписки и приложения остаются в полной сохранности."
    },
    {
      question: "Вы ремонтируете другую технику, кроме iPhone?",
      answer:
        "Да, помимо профильного ремонта iPhone всех поколений (от 11 до 18 Pro Max), наши инженеры также ремонтируют смартфоны Android и планшеты. Перейдите в раздел «Телефоны и планшеты» и напишите нам в чат."
    },
    {
      question: "Сохраняется ли влагозащита после вскрытия iPhone?",
      answer:
        "При каждом вскрытии мы полностью удаляем старый адгезив и устанавливаем новую заводскую влагозащитную проклейку по периметру корпуса."
    }
  ],

  // 8. МОДУЛЬНЫЕ ДАННЫЕ ДЛЯ СТРАНИЦЫ «ТЕЛЕФОНЫ И ПЛАНШЕТЫ» (devices.html)
  OTHER_DEVICES: {
    types: [
      { id: "smartphone", label: "Смартфоны (Android и др.)", subtitle: "Samsung, Xiaomi, Pixel, Honor, OnePlus..." },
      { id: "tablet", label: "Планшеты (iPad и Android)", subtitle: "Apple iPad, Galaxy Tab, Xiaomi Pad, MatePad..." }
    ],

    brandsByType: {
      smartphone: [
        { id: "samsung", name: "Samsung" },
        { id: "xiaomi", name: "Xiaomi / Redmi / Poco" },
        { id: "honor-huawei", name: "Honor / Huawei" },
        { id: "pixel", name: "Google Pixel" },
        { id: "oneplus", name: "OnePlus" },
        { id: "realme", name: "Realme / OPPO" },
        { id: "nothing-asus", name: "Nothing / Asus / Sony" },
        { id: "other-phone", name: "Другой смартфон" }
      ],
      tablet: [
        { id: "ipad", name: "Apple iPad" },
        { id: "samsung-tab", name: "Samsung Galaxy Tab" },
        { id: "xiaomi-pad", name: "Xiaomi Pad / Redmi Pad" },
        { id: "huawei-matepad", name: "Huawei MatePad / Honor Pad" },
        { id: "lenovo-tab", name: "Lenovo Tab" },
        { id: "other-tablet", name: "Другой планшет" }
      ]
    },

    services: [
      {
        id: "dev-display",
        name: "Замена экрана / дисплея",
        description: "Замена AMOLED, OLED или IPS-модуля при трещинах, полосах, пятнах или отсутствии изображения.",
        priceType: "from",
        fromPrice: 1000
      },
      {
        id: "dev-glass",
        name: "Замена стекла экрана",
        description: "Аккуратная переклейка разбитого стекла с сохранением вашей оригинальной матрицы.",
        priceType: "from",
        fromPrice: 1000
      },
      {
        id: "dev-battery",
        name: "Замена аккумулятора",
        description: "Установка новой батареи при быстрой разрядке, вздутии или выключении устройства.",
        priceType: "from",
        fromPrice: 590
      },
      {
        id: "dev-charging",
        name: "Замена разъёма зарядки",
        description: "Замена USB-C / Lightning или контроллера питания при отсутствии зарядки и люфте кабеля.",
        priceType: "from",
        fromPrice: 590
      },
      {
        id: "dev-back-cover",
        name: "Замена корпуса / задней крышки",
        description: "Восстановление идеального внешнего вида смартфона или планшета после падений и сколов.",
        priceType: "from",
        fromPrice: 1500
      },
      {
        id: "dev-camera",
        name: "Замена камеры / стекла камеры",
        description: "Ремонт основного или фронтального модуля камеры, замена разбитой линзы.",
        priceType: "from",
        fromPrice: 990
      },
      {
        id: "dev-speaker",
        name: "Замена динамика",
        description: "Замена слухового или полифонического динамика при хрипах или тихом звуке.",
        priceType: "from",
        fromPrice: 490
      },
      {
        id: "dev-microphone",
        name: "Замена микрофона",
        description: "Устранение проблем со слышимостью во время звонков и записи голоса.",
        priceType: "from",
        fromPrice: 490
      },
      {
        id: "dev-cleaning",
        name: "Чистка динамиков и разъёма",
        description: "Бережная профессиональная чистка сеток динамиков и порта зарядки от пыли.",
        priceType: "from",
        fromPrice: 490
      },
      {
        id: "dev-water",
        name: "Восстановление после влаги",
        description: "Ультразвуковая чистка материнской платы, снятие окислов и восстановление цепей питания.",
        priceType: "from",
        fromPrice: 990
      },
      {
        id: "dev-buttons",
        name: "Замена кнопок громкости / питания",
        description: "Ремонт шлейфов и толкателей при залипании или отсутствии отклика клавиш.",
        priceType: "from",
        fromPrice: 590
      },
      {
        id: "dev-software",
        name: "Программный ремонт / разблокировка",
        description: "Восстановление прошивки, устранение циклической перезагрузки и системных сбоев.",
        priceType: "negotiable",
        priceLabel: "Договорная"
      },
      {
        id: "dev-protective",
        name: "Наклейка защитного стекла / плёнки",
        description: "Ровная установка защитного покрытия на экран смартфона или планшета без пыли.",
        priceType: "from",
        fromPrice: 490
      },
      {
        id: "dev-diagnostics",
        name: "Диагностика неисправности",
        description: "Аппаратная и программная проверка устройства с определением точной стоимости ремонта.",
        priceType: "free",
        priceLabel: "Бесплатно"
      }
    ],

    faq: [
      {
        question: "Почему указаны цены «от» и без стоимости детали?",
        answer:
          "У смартфонов и планшетов множество моделей и типов запчастей (оригинал, AMOLED, OLED, IPS), поэтому на сайте указана стоимость работы мастера без учёта самой детали. Полную цену (работа + запчасть) мы рассчитаем под вашу модель в чате до начала ремонта."
      },
      {
        question: "Вы ремонтируете планшеты Apple iPad и Android-планшеты?",
        answer:
          "Да! Мы обслуживаем все поколения iPad (Pro, Air, mini, базовые), а также Samsung Galaxy Tab, Xiaomi Pad, Huawei MatePad, Lenovo и другие планшеты."
      },
      {
        question: "Можно выбрать оригинальную запчасть или качественный аналог?",
        answer:
          "Да, мы можем установить оригинал или проверенный аналог высокого качества. Мастер озвучит оба варианта в чате Telegram или ВКонтакте, и вы сами выберете подходящий."
      },
      {
        question: "Сохранятся ли данные на телефоне или планшете?",
        answer:
          "При замене экрана, батареи, разъёма зарядки, камеры или динамиков память устройства не затрагивается — все ваши фото, файлы и приложения останутся в сохранности."
      }
    ]
  },

  // 9. ИНТЕРАКТИВНЫЕ ИСТОРИИ (iOS STORIES) ПОД ШАПКОЙ
  // Можно легко менять тексты, заголовки и целевые секции переходов.
  STORIES: [
    {
      id: "prices",
      badge: "Цены «от»",
      label: "Цены «от»",
      icon: "rub",
      title: "Честная стоимость работ",
      text: "На сайте указаны цены «от» за работу мастера без учёта детали: экран от 1 000 ₽, АКБ от 590 ₽, динамик и микрофон от 490 ₽, корпус от 1 500 ₽. Полную сумму с деталью фиксируем в чате до начала ремонта.",
      ctaText: "Перейти к калькулятору",
      ctaTarget: "#calculator"
    },
    {
      id: "preowned",
      badge: "Б/У и новые",
      label: "Б/У и новые",
      icon: "phone",
      title: "Проверенные iPhone с гарантией",
      text: "Подбираем проверенные б/у и новые iPhone: тестируем по 30 пунктам (Face ID, True Tone, камеры, связь, аккумулятор), бесплатно помогаем перенести данные и клеим защитное стекло.",
      ctaText: "Смотреть подбор iPhone",
      ctaTarget: "#tradein"
    },
    {
      id: "tradein",
      badge: "Trade-In",
      label: "Trade-In",
      icon: "swap",
      title: "Обмен или выкуп вашего iPhone",
      text: "Не уверены, чинить старый iPhone или обменять на модель новее? Оценим ваше устройство даже с разбитым экраном и зачтём стоимость в счёт покупки.",
      ctaText: "Оценить свой iPhone",
      ctaTarget: "#tradein-eval"
    },
    {
      id: "parts",
      badge: "Запчасти",
      label: "Запчасти",
      icon: "layers",
      title: "Оригинал или аналог OLED",
      text: "Не навязываем один вариант: честно показываем разницу между оригинальным модулем и проверенным OLED-аналогом до установки. Выбор всегда за вами.",
      ctaText: "Сравнить запчасти",
      ctaTarget: "#parts"
    },
    {
      id: "location",
      badge: "Гагарина, 6",
      label: "Гагарина, 6",
      icon: "pin",
      title: "Ждём вас во Владимире",
      text: "Находимся в центре Владимира: ул. Гагарина, 6, этаж 1. Работаем ежедневно с 10:00 до 19:00. Диагностика всегда 0 ₽ — даже если решите не ремонтировать.",
      ctaText: "Построить маршрут",
      ctaTarget: "#reviews"
    }
  ],

  // 10. ИНТЕРАКТИВНЫЕ ЗОНЫ РЕНТГЕН-СХЕМЫ IPHONE (В КАЛЬКУЛЯТОРЕ)
  IPHONE_HOTSPOTS: [
    {
      id: "camera",
      label: "Камера",
      description: "Замена основного или фронтального модуля камеры при мутных кадрах, пятнах или сбое фокуса.",
      x: 31,
      y: 17,
      services: ["camera"]
    },
    {
      id: "faceid",
      label: "Face ID и слуховой динамик",
      description: "Восстановление работы Face ID и замена верхнего динамика при хрипах или тихом звуке.",
      x: 52,
      y: 12,
      services: ["face-id", "speaker"]
    },
    {
      id: "screen",
      label: "Экран и стекло",
      description: "Замена дисплейного модуля или переклейка разбитого стекла с сохранением True Tone.",
      x: 50,
      y: 42,
      services: ["display", "glass"]
    },
    {
      id: "battery",
      label: "Аккумулятор",
      description: "Замена батареи при быстрой разрядке, просадках процента или вздутии.",
      x: 48,
      y: 60,
      services: ["battery"]
    },
    {
      id: "body",
      label: "Корпус и кнопки",
      description: "Замена корпуса, задней крышки и шлейфа кнопок громкости при сколах или залипании.",
      x: 18,
      y: 36,
      services: ["housing", "back-glass", "volume-buttons"]
    },
    {
      id: "port",
      label: "Разъём и микрофон",
      description: "Замена разъёма зарядки и микрофона при обрыве кабеля или плохой слышимости.",
      x: 50,
      y: 88,
      services: ["charging-port", "microphone"]
    }
  ],

  // 11. РАЗДЕЛ «ПРОВЕРЕННЫЕ Б/У IPHONE И TRADE-IN»
  TRADEIN_CATALOG: {
    filters: [
      { id: "all", label: "Все линейки" },
      { id: "value", label: "Оптимальный выбор" },
      { id: "pro", label: "Флагманы Pro" },
      { id: "fresh", label: "Свежие поколения" }
    ],
    items: [
      {
        id: "preowned-13",
        name: "iPhone 13",
        tag: "Проверенный Б/У",
        group: "value",
        storages: ["128 ГБ", "256 ГБ"],
        perks: "Face ID • True Tone • Проверен по 30 пунктам"
      },
      {
        id: "preowned-14-pro",
        name: "iPhone 14 Pro",
        tag: "Хит Б/У",
        group: "pro",
        storages: ["128 ГБ", "256 ГБ", "512 ГБ"],
        perks: "120 Гц ProMotion • Dynamic Island • Гарантия"
      },
      {
        id: "preowned-15",
        name: "iPhone 15",
        tag: "Проверенный Б/У",
        group: "value",
        storages: ["128 ГБ", "256 ГБ"],
        perks: "USB-C • Отличная камера 48 МП • Проверен"
      },
      {
        id: "preowned-15-pro",
        name: "iPhone 15 Pro",
        tag: "Титан • Pro",
        group: "pro",
        storages: ["128 ГБ", "256 ГБ", "512 ГБ"],
        perks: "Титановый корпус • 120 Гц • Гарантия Smart Price"
      },
      {
        id: "preowned-16-pro",
        name: "iPhone 16 Pro",
        tag: "Б/У и Новые",
        group: "fresh",
        storages: ["128 ГБ", "256 ГБ", "512 ГБ"],
        perks: "Свежий флагман • Перенос данных в подарок"
      },
      {
        id: "preowned-17",
        name: "iPhone 17 / 17 Pro",
        tag: "Свежая линейка",
        group: "fresh",
        storages: ["256 ГБ", "512 ГБ", "1 ТБ"],
        perks: "Актуальное поколение • Подбор под заказ и в наличии"
      }
    ],
    evalOptions: {
      models: [
        "iPhone 11 / 11 Pro",
        "iPhone 12 / 12 Pro",
        "iPhone 13 / 13 Pro",
        "iPhone 14 / 14 Pro",
        "iPhone 15 / 15 Pro",
        "iPhone 16 / 16 Pro",
        "Другая модель"
      ],
      storages: ["64 ГБ", "128 ГБ", "256 ГБ", "512 ГБ", "1 ТБ"],
      conditions: [
        "Идеал без дефектов",
        "Хорошее (мелкие следы)",
        "Разбит экран / нужен ремонт"
      ],
      goals: [
        "Обменять на iPhone новее (Trade-In)",
        "Продать быстро за деньги",
        "Сравнить: чинить или обменять"
      ]
    }
  }
};
