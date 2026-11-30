// ===== Каталог и страница объявления =====

const CATS = [
  { id: "all", name: "Все", icon: "🟩" },
  { id: "tech", name: "Техника", icon: "📱" },
  { id: "home", name: "Для дома", icon: "🏠" },
  { id: "clothes", name: "Личные вещи", icon: "👕" },
  { id: "hobby", name: "Хобби и отдых", icon: "🎸" },
  { id: "other", name: "Услуги", icon: "💼" },
];

// Демо-объявления — видны всем во всех городах
const DEMO_LISTINGS = [
  { id: "d1", icon: "💻", title: "Выкуп ноутбуков и компьютеров в любом состоянии",
    price: 500, cat: "other", bg: "#dce9fb", stamp: "ZK",
    desc: "Выкупаем рабочую и нерабочую технику. Оценка на месте, деньги сразу.",
    seller: "Артём", city: "Казань", when: "сегодня, 10:15" },
  { id: "d2", icon: "🏒", title: "Выкуп спортивного инвентаря, хоккейный лом",
    price: 99, cat: "other", bg: "#2b2b2b", stamp: "ZK",
    desc: "Забираем коньки, клюшки, экипировку. Самовывоз.",
    seller: "Динара", city: "Казань", when: "сегодня, 09:40" },
  { id: "d3", icon: "🎸", title: "Гитара акустическая", price: 9000, cat: "hobby",
    bg: "#fdeccd", stamp: "ZK",
    desc: "Состояние хорошее, струны новые. Чехол в комплекте.",
    seller: "Ильдар", city: "Казань", when: "вчера, 21:03" },
  { id: "d4", icon: "🚲", title: "Велосипед горный", price: 24000, cat: "hobby",
    bg: "#d9f2e3", stamp: "ZK",
    desc: "18 скоростей, катался один сезон.",
    seller: "Рустам", city: "Казань", when: "вчера, 18:22" },
  { id: "d5", icon: "🎧", title: "Наушники беспроводные", price: 2500, cat: "tech",
    bg: "#e7e0f8", stamp: "ZK",
    desc: "Держат заряд 20 часов, чехол есть.",
    seller: "Алина", city: "Казань", when: "вчера, 15:47" },
  { id: "d6", icon: "🪑", title: "Компьютерное кресло", price: 7000, cat: "home",
    bg: "#fde3e3", stamp: "ZK",
    desc: "С механизмом качания, все болты на месте.",
    seller: "Марат", city: "Казань", when: "вчера, 12:30" },
];

// Объявления из облака — общие для всех пользователей
let CLOUD_LISTINGS = [];

let currentCat = "all";

function renderCats() {
  $("cats").innerHTML = CATS.map((c) => `
    <button class="cat ${c.id === currentCat ? "active" : ""}" onclick="pickCat('${c.id}')">
      ${c.name}<span class="pic">${c.icon}</span>
    </button>`).join("");
}

function pickCat(id) {
  currentCat = id;
  renderCats();
  renderCatalog();
}

// Все объявления: облако + демо + мои локальные (если облако ещё не ответило)
function allListings() {
  const seen = new Set();
  const all = [];
  for (const p of [...CLOUD_LISTINGS, ...store.ads, ...DEMO_LISTINGS]) {
    const key = String(p.id);
    if (seen.has(key)) continue; // не дублируем одно и то же объявление
    seen.add(key);
    all.push(p);
  }
  return all;
}

function isFav(id) { return store.favs.includes(String(id)); }

function toggleFav(id) {
  const f = store.favs;
  const sid = String(id);
  store.favs = f.includes(sid) ? f.filter((x) => x !== sid) : [...f, sid];
  renderCatalog();
  renderProfile();
}

function renderCatalog() {
  renderCats();
  const q = $("search-input").value.toLowerCase().trim();
  const city = store.city;
  const items = allListings().filter(
    (p) => (!p.city || p.city === city) &&
           (currentCat === "all" || p.cat === currentCat) &&
           (!q || (p.title + " " + (p.desc || "")).toLowerCase().includes(q))
  );
  $("product-grid").innerHTML = items.length
    ? items.map((p) => `
        <div class="card" onclick="openDetail('${p.id}')">
          <div class="img" style="background:${p.bg || "#f4f4f6"}">
            <button class="like" onclick="event.stopPropagation(); toggleFav('${p.id}')">
              ${isFav(p.id) ? "❤️" : "🤍"}
            </button>
            ${p.icon}
            <span class="stamp">${p.stamp || "ZK"}</span>
          </div>
          <div class="trow"><div class="title">${p.title}</div><span class="dots">•••</span></div>
          <div class="prc">${p.price} ₽</div>
          <div class="place">${p.city || "Казань"} · ${p.when || "недавно"}</div>
        </div>`).join("")
    : `<p class="empty">Ничего не найдено — в городе ${city} пусто в этой категории</p>`;
}

$("search-input").addEventListener("input", renderCatalog);

// Ищем везде: облако, мои объявления, демо
function findListing(id) {
  return allListings().find((p) => String(p.id) === String(id));
}

function openDetail(id) {
  const p = findListing(id);
  if (!p) return;
  const me = store.me;
  const own = me && p.seller === me.login;
  $("detail-body").innerHTML = `
    <div class="detail-photo">${p.icon}</div>
    <div class="detail-price">${p.price} ₽</div>
    <div class="detail-title">${p.title}</div>
    <div class="detail-meta">${p.city || "Казань"} · ${p.when || "только что"} ·
      категория: ${CATS.find((c) => c.id === p.cat)?.name || "Другое"}</div>
    <div class="detail-actions">
      ${own
        ? `<div class="muted">Это твоё объявление — покупатели напишут тебе сами.</div>`
        : `<button onclick="buyItem('${p.id}')">Купить за ${p.price} ₽</button>
           <button class="sec" onclick="writeSeller('${p.id}')">Написать продавцу</button>`}
      <button class="sec" onclick="toggleFav('${p.id}'); openDetail('${p.id}')">
        ${isFav(p.id) ? "❤️ В избранном" : "🤍 В избранное"}
      </button>
    </div>
    <div class="detail-seller">
      <div class="avatar">${(p.seller || "?")[0].toUpperCase()}</div>
      <div><b>${p.seller}</b><div class="muted">Продавец · ${p.city || "Казань"}</div></div>
    </div>
    <div class="detail-desc">${p.desc || "Описание не указано."}</div>`;
  showView("detail");
}

function buyItem(id) {
  const p = findListing(id);
  if (!p) return;
  const me = store.me;
  if (!me) { showView("profile"); return; }
  if (confirm(`Купить «${p.title}» за ${p.price} ₽?`)) {
    if (me.rub >= p.price) {
      me.rub -= p.price;
      store.me = me;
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
  if (!p) return;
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
