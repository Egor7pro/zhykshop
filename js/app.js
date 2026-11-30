// ===== Ядро: хранилище, экраны, профиль =====

// Короткая ссылка на элемент по id
const $ = (id) => document.getElementById(id);

// Города
const CITIES = [
  "Казань", "Москва", "Санкт-Петербург", "Нижний Новгород",
  "Екатеринбург", "Уфа", "Чебоксары",
];

// Хранилище: данные живут в localStorage браузера
function loadStore() {
  try {
    const raw = localStorage.getItem("zhykshop");
    if (raw) return JSON.parse(raw);
  } catch (e) { /* битые данные — начнём с чистого листа */ }
  return {
    city: "Казань",
    me: null,     // текущий пользователь { login, rub }
    ads: [],      // мои объявления
    favs: [],     // избранное (id)
    orders: [],   // заказы
    chats: [],    // переписки
    users: {},    // { логин: пароль } — только для учебного проекта
  };
}

let store = loadStore();

function saveStore() {
  localStorage.setItem("zhykshop", JSON.stringify(store));
}

// ===== Переключение экранов =====

function showView(v) {
  document.querySelectorAll(".view").forEach((el) =>
    el.classList.toggle("active", el.id === "view-" + v));
  document.querySelectorAll("[data-view]").forEach((b) =>
    b.classList.toggle("active", b.dataset.view === v));

  if (v === "profile") renderProfile();
  if (v === "orders") renderOrders();
  if (v === "chat" && typeof renderChatList === "function") renderChatList();

  window.scrollTo(0, 0);
}

// Навигация: все кнопки с data-view
document.querySelectorAll("[data-view]").forEach((b) => {
  b.addEventListener("click", () => {
    const me = store.me;
    // на страницы профиля и заказов без входа не пускаем
    if ((b.dataset.view === "profile" || b.dataset.view === "orders") && !me) {
      showView("profile");
      return;
    }
    showView(b.dataset.view);
  });
});

// ===== Выбор города =====

function openCity() {
  $("city-list").innerHTML = CITIES.map((c) => `
    <button class="city-item ${c === store.city ? "active" : ""}"
      onclick="pickCity('${c}')">${c}</button>`).join("");
  $("city-modal").classList.add("open");
}

function closeCity() {
  $("city-modal").classList.remove("open");
}

function pickCity(c) {
  store.city = c;
  saveStore();
  $("city-btn").textContent = "📍 " + c + " ›";
  $("footer-city").textContent = c;
  closeCity();
  if (typeof renderCatalog === "function") renderCatalog();
}

// ===== Вход и регистрация =====

function doAuth(e) {
  e.preventDefault();
  const login = $("auth-login").value.trim();
  const pass = $("auth-pass").value;
  if (!login || !pass) { alert("Заполни логин и пароль."); return; }

  const users = store.users;
  if (users[login]) {
    if (users[login] !== pass) { alert("Неверный пароль."); return; }
  } else {
    // новый пользователь: приветственный баланс
    users[login] = pass;
    saveStore();
  }

  store.me = { login: login, rub: store.me && store.me.login === login ? store.me.rub : 1000 };
  saveStore();
  renderProfile();
  showView("search");
}

function logout() {
  if (!confirm("Выйти из аккаунта?")) return;
  store.me = null;
  saveStore();
  renderProfile();
  showView("search");
}

function topUp() {
  store.me.rub += 1000;
  saveStore();
  renderProfile();
}

// ===== Профиль =====

function renderProfile() {
  const box = $("profile-body");
  if (!box) return;
  const me = store.me;

  if (!me) {
    box.innerHTML = `
      <h2>Вход</h2>
      <p class="muted">Войди или зарегистрируйся — это одно и то же действие: если логина нет, аккаунт создастся.</p>
      <form onsubmit="doAuth(event)">
        <input id="auth-login" placeholder="Логин" autocomplete="off">
        <input id="auth-pass" type="password" placeholder="Пароль">
        <button type="submit">Войти</button>
      </form>`;
    return;
  }

  const myAds = store.ads.filter((a) => a.author === me.login);
  box.innerHTML = `
    <div class="profile-head">
      <div class="avatar big">${me.login[0].toUpperCase()}</div>
      <div>
        <b>${me.login}</b>
        <div class="muted">Баланс: <b>${me.rub} ₽</b></div>
      </div>
    </div>
    <div class="row-actions">
      <button class="sec" onclick="topUp()">Пополнить +1000 ₽</button>
      <button class="sec" onclick="showView('ad')">＋ Подать объявление</button>
      <button class="sec" onclick="showView('orders')">Заказы (${store.orders.length})</button>
      <button class="sec" onclick="showView('favs')">Избранное (${store.favs.length})</button>
      <button class="danger" onclick="logout()">Выйти</button>
    </div>
    <h3>Мои объявления (${myAds.length})</h3>
    <div id="my-ads"></div>`;

  if (typeof renderMyAds === "function") renderMyAds();
}

// ===== Заказы =====

function renderOrders() {
  const box = $("orders-body");
  if (!box) return;
  const me = store.me;
  if (!me) { showView("profile"); return; }

  box.innerHTML = store.orders.length
    ? store.orders.map((o) => `
        <div class="ad-item">
          <div class="row">
            <span>${o.icon} ${o.title}</span>
            <span class="price">${o.price} ₽</span>
          </div>
          <div class="muted">Продавец: ${o.seller} · ${o.date} ·
            ${o.status === "processing" ? "⏳ в обработке" : "✅ завершён"}</div>
        </div>`).join("")
    : `<p class="muted">Заказов пока нет. Купи что-нибудь — или продай сам!</p>`;
}

// ===== Избранное =====

function renderFavs() {
  const box = $("favs-body");
  if (!box) return;
  const me = store.me;
  if (!me) { showView("profile"); return; }

  const items = (typeof allListings === "function" ? allListings() : [])
    .filter((p) => store.favs.includes(String(p.id)));

  box.innerHTML = items.length
    ? items.map((p) => `
        <div class="ad-item">
          <div class="row">
            <span>${p.icon} ${p.title}</span>
            <span class="price">${p.price} ₽</span>
          </div>
          <div class="muted">${p.city || "Казань"} · ${p.when || "недавно"}</div>
          <div class="actions">
            <button class="sec" onclick="openDetail('${p.id}')">Открыть</button>
            <button class="danger" onclick="toggleFav('${p.id}'); renderFavs()">Убрать</button>
          </div>
        </div>`).join("")
    : `<p class="muted">Пусто. Нажми 🤍 на карточке товара — и он появится здесь.</p>`;
}

// ===== Старт =====

window.addEventListener("load", () => {
  $("city-btn").textContent = "📍 " + store.city + " ›";
  $("footer-city").textContent = store.city;
  showView("search");
  renderProfile();
  cloudLoadListings(); // тянем общие объявления из облака
});
