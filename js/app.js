// ===== Ядро: хранилище и навигация =====

const store = {
  get me() { return JSON.parse(localStorage.getItem("me") || "null"); },
  set me(v) { localStorage.setItem("me", JSON.stringify(v)); },
  get ads() { return JSON.parse(localStorage.getItem("ads") || "[]"); },
  set ads(v) { localStorage.setItem("ads", JSON.stringify(v)); },
  get chats() { return JSON.parse(localStorage.getItem("chats") || "[]"); },
  set chats(v) { localStorage.setItem("chats", JSON.stringify(v)); },
  get favs() { return JSON.parse(localStorage.getItem("favs") || "[]"); },
  set favs(v) { localStorage.setItem("favs", JSON.stringify(v)); },
  get orders() { return JSON.parse(localStorage.getItem("orders") || "[]"); },
  set orders(v) { localStorage.setItem("orders", JSON.stringify(v)); },
  get city() { return localStorage.getItem("city") || "Казань"; },
  set city(v) { localStorage.setItem("city", v); },
};

const $ = (id) => document.getElementById(id);

const navButtons = document.querySelectorAll(".navbtn");
navButtons.forEach((btn) => {
  btn.addEventListener("click", () => showView(btn.dataset.view));
});

function showView(name) {
  document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
  $("view-" + name).classList.add("active");
  navButtons.forEach((b) =>
    b.classList.toggle("active", b.dataset.view === name));
  if (name === "search") renderCatalog();
  if (name === "ads") renderMyAds();
  if (name === "chat") renderChatList();
  if (name === "profile") renderProfile();
  if (name === "orders") renderOrders();
  if (name === "auction") renderAuction();
}

// ===== Выбор города =====

const CITIES = [
  "Казань", "Москва", "Санкт-Петербург", "Екатеринбург", "Новосибирск",
  "Нижний Новгород", "Самара", "Уфа", "Чебоксары", "Ижевск",
  "Набережные Челны", "Альметьевск",
];

function openCityPicker() {
  $("city-modal").classList.remove("hidden");
  $("city-search").value = "";
  renderCityList();
  $("city-search").focus();
}

function closeCityPicker() {
  $("city-modal").classList.add("hidden");
}

function renderCityList() {
  const q = $("city-search").value.toLowerCase().trim();
  const items = CITIES.filter((c) => !q || c.toLowerCase().includes(q));
  $("city-list").innerHTML = items.length
    ? items.map((c) => `
        <div class="city-row ${c === store.city ? "current" : ""}"
             onclick="pickCity('${c}')">${c}</div>`).join("")
    : `<div class="city-row muted">Город не найден</div>`;
}

$("city-search").addEventListener("input", renderCityList);

function pickCity(c) {
  store.city = c;
  $("city-btn").textContent = "📍 " + c;
  $("footer-city").textContent = c;
  closeCityPicker();
  renderCatalog();
  renderProfile();
}

// Тап по тёмной области вокруг окна закрывает его
$("city-modal").addEventListener("click", (e) => {
  if (e.target === $("city-modal")) closeCityPicker();
});

// Старт: при входе всегда открыт каталог
window.addEventListener("load", () => {
  $("city-btn").textContent = "📍 " + store.city;
  $("footer-city").textContent = store.city;
  showView("search");
});
