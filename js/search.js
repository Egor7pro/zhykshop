// ===== Каталог и страница объявления =====

const CATS = [
  { id: "all", name: "Все", icon: "🌐" },
  { id: "tech", name: "Техника", icon: "💻" },
  { id: "home", name: "Для дома", icon: "🏠" },
  { id: "clothes", name: "Личные вещи", icon: "👕" },
  { id: "hobby", name: "Хобби и отдых", icon: "🎸" },
  { id: "other", name: "Другое", icon: "📦" },
];

const DEMO_LISTINGS = [
  { id: "d1", icon: "🎸", title: "Гитара акустическая", price: 900, cat: "hobby",
    desc: "Состояние хорошее, струны новые. Чехол в комплекте.",
    seller: "Артём", city: "Казань", when: "сегодня, 10:15" },
  { id: "d2", icon: "🚲", title: "Велосипед горный", price: 2400, cat: "hobby",
    desc: "18 скоростей, катался один сезон.",
    seller: "Динара", city: "Казань", when: "сегодня, 09:40" },
  { id: "d3", icon: "🎧", title: "Наушники беспроводные", price: 250, cat: "tech",
    desc: "Держат заряд 20 часов, чехол есть.",
    seller: "Ильдар", city: "Казань", when: "вчера, 21:03" },
  { id: "d4", icon: "📱", title: "Смартфон б/у, рабочий", price: 1800, cat: "tech",
    desc: "Экран без сколов, батарея держит день.",
    seller: "Рустам", city: "Казань", when: "вчера, 18:22" },
  { id: "d5", icon: "🪑", title: "Компьютерное кресло", price: 700, cat: "home",
    desc: "С механизмом качания, все болты на месте.",
    seller: "Алина", city: "Казань", when: "вчера, 15:47" },
  { id: "d6", icon: "🧥", title: "Куртка зимняя, 44 р.", price: 500, cat: "clothes",
    desc: "Надевал пару раз, выглядит как новая.",
    seller: "Марат", city: "Казань", when: "вчера, 12:30" },
];

let currentCat = "all";

function renderCats() {
  $("cats").innerHTML = CATS.map((c) => `
    <div class="cat-tile ${c.id === currentCat ? "active" : ""}" onclick="pickCat('${c.id}')">
      <span class="ic">${c.icon}</span><span>${c.name}</span>
    </div>`).join("");
}

function pickCat(id) {
  currentCat = id;
  renderCats();
  renderCatalog();
}

function allListings() {
  return [...DEMO_LISTINGS, ...store.ads.map((a) => ({ ...a, id: "a" + a.id }))];
}

function isFav(id) { return store.favs.includes(id); }

function toggleFav(id) {
  const f = store.favs;
  store.favs = f.includes(id) ? f.filter((x) => x !== id) : [...f, id];
  renderCatalog();
}

function renderCatalog() {
  renderCats();
  const q = $("search-input").value.toLowerCase().trim();
  const items = allListings().filter(
    (p) => (currentCat === "all" || p.cat === currentCat) &&
           (!q || (p.title + " " + (p.desc || "")).toLowerCase().includes(q))
  );
  $("listing-count").textContent = items.length + " объявл.";
  $("product-grid").innerHTML = items.length
    ? items.map((p) => `
        <div class="product" onclick="openDetail('${p.id}')">
          <div class="pic">${p.icon}</div>
          <button class="favbtn ${isFav(p.id) ? "on" : ""}"
                  onclick="event.stopPropagation(); toggleFav('${p.id}')">
            ${isFav(p.id) ? "❤" : "🤍"}
          </button>
          <div class="info">
            <div class="p">${p.price} ₽</div>
            <div class="t">${p.title}</div>
            <div class="m">${p.city || "Казань"} · ${p.when || "недавно"}</div>
          </div>
        </div>`).join("")
    : `<p class="muted" style="padding:0 16px">Ничего не найдено</p>`;
}

$("search-input").addEventListener("input", renderCatalog);

function findListing(id) {
  return allListings().find((p) => p.id === id);
}

function openDetail(id) {
  const p = findListing(id);
  const me = store.me;
  const own = me && p.seller === me.login;
  $("detail-body").innerHTML = `
    <div class="detail-photo">${p.icon}</div>
    <div class="detail-body">
      <div class="detail-price">${p.price} ₽</div>
      <div class="detail-title">${p.title}</div>
      <div class="detail-meta">${p.city || "Казань"} · ${p.when || "только что"} ·
        категория: ${CATS.find((c) => c.id === p.cat)?.name || "Другое"}</div>
      <div class="detail-actions">
        ${own
          ? `<div class="muted">Это твоё объявление — покупатели напишут тебе сами.</div>`
          : `<button onclick="buyItem('${p.id}')">Купить за ${p.price} ₽</button>
             <button class="sec" onclick="writeSeller('${p.id}')">Написать продавцу</button>`}
        <button class="sec" onclick="toggleFav('${p.id}')">
          ${isFav(p.id) ? "❤ В избранном" : "🤍 В избранное"}
        </button>
      </div>
      <div class="detail-seller">
        <div class="avatar">${(p.seller || "?")[0].toUpperCase()}</div>
        <div><b>${p.seller}</b><div class="muted">Продавец</div></div>
      </div>
      <div class="detail-desc">${p.desc || "Описание не указано."}</div>
    </div>`;
  showView("detail");
}

function buyItem(id) {
  const p = findListing(id);
  const me = store.me;
  if (!me) { showView("profile"); return; }
  if (confirm(`Купить «${p.title}» за ${p.price} ₽?`)) {
    if (me.rub >= p.price) {
      me.rub -= p.price;
      store.me = me;
      // Заказ сохраняется в профиле
      store.orders = [
        ...store.orders,
        {
          id: Date.now(),
          icon: p.icon, title: p.title,
          price: p.price, seller: p.seller,
          status: "processing",
          date: new Date().toLocaleString("ru-RU",
            { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }),
        },
      ];
      store.chats = [
        ...store.chats,
        { with: p.seller, product: p.title,
          msgs: [{ who: "them", text: `Привет! Ты купил «${p.title}». Когда заберёшь?` }] },
      ];
      alert("Заказ оформлен! Смотри его в Профиле → Заказы.");
      showView("orders");
    } else {
      alert("Не хватает денег на балансе.");
    }
  }
}

function writeSeller(id) {
  const p = findListing(id);
  if (!store.me) { showView("profile"); return; }
  const i = store.chats.findIndex((c) => c.with === p.seller && c.product === p.title);
  if (i === -1) {
    store.chats = [
      ...store.chats,
      { with: p.seller, product: p.title,
        msgs: [{ who: "me", text: `Здравствуйте! Ещё продаёте «${p.title}»?` }] },
    ];
    showView("chat");
    openChat(store.chats.length - 1);
  } else {
    showView("chat");
    openChat(i);
  }
}
