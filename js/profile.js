// ===== Профиль в стиле Авито =====

const START_RUB = 5000; // стартовый баланс для нового пользователя

$("profile-save")?.addEventListener("click", saveProfile);

function saveProfile() {
  const login = $("profile-login").value.trim();
  if (!login) { alert("Сначала придумай ник"); return; }
  const existing = store.me;
  store.me = {
    login,
    rub: existing ? existing.rub : START_RUB,
    photo: existing ? existing.photo : null,
    since: existing ? existing.since : new Date().toLocaleDateString("ru-RU"),
  };
  $("profile-login").classList.add("hidden");
  renderProfile();
}

function editProfile() {
  if (!store.me) { $("profile-login").classList.remove("hidden"); return; }
  $("profile-login").value = store.me.login;
  $("profile-login").classList.remove("hidden");
  $("profile-login").focus();
}

// Загрузка аватарки
$("ava-input").addEventListener("change", () => {
  const file = $("ava-input").files[0];
  if (!file) return;
  const me = store.me;
  if (!me) { alert("Сначала зарегистрируйся: придумай ник и нажми «Сохранить»"); return; }
  const reader = new FileReader();
  reader.onload = () => {
    me.photo = reader.result;
    store.me = me;
    renderProfile();
  };
  reader.readAsDataURL(file);
});

const DEMO_REVIEWS = [
  { text: "Всё честно, товар как в описании.", who: "Артём" },
  { text: "Быстрая встреча, спасибо!", who: "Динара" },
];

function renderProfile() {
  const me = store.me;
  if (me) {
    $("profile-name").textContent = me.login;
    $("profile-since").textContent = "На ZhykShop с " + me.since;
    $("profile-rating").textContent = "5.0";
    $("profile-reviews").textContent = DEMO_REVIEWS.length + " отзыва";
    const ava = $("avatar");
    if (me.photo) {
      ava.innerHTML = `<img src="${me.photo}" alt="ава">`;
    } else {
      ava.textContent = me.login[0].toUpperCase();
    }
    $("pm-balance").textContent = Math.round(me.rub).toLocaleString("ru-RU") + " ₽";
  } else {
    $("profile-name").textContent = "Гость";
    $("profile-since").textContent = "Зарегистрируйся, чтобы покупать и продавать";
    $("profile-rating").textContent = "—";
    $("profile-reviews").textContent = "0 отзывов";
    $("avatar").textContent = "?";
    $("pm-balance").textContent = "—";
  }

  const adsCount = me ? store.ads.filter((a) => a.author === me.login).length : 0;
  $("pm-ads").textContent = adsCount;
  $("pm-favs").textContent = store.favs.length;
  $("pm-chats").textContent = store.chats.length;
  const processing = store.orders.filter((o) => o.status === "processing").length;
  $("orders-badge").textContent = processing;
}

function showFavs() {
  if (!store.me) { alert("Сначала зарегистрируйся"); return; }
  const favList = store.favs.map(findListing).filter(Boolean);
  if (!favList.length) {
    alert("В избранном пусто. Сердечки на карточках добавляют сюда ❤");
    return;
  }
  $("detail-body").innerHTML = `
    <div class="detail-body">
      <div class="detail-title">Избранное</div>
      ${favList.map((p) => `
        <div class="ad-item" onclick="openDetail('${p.id}')" style="cursor:pointer;margin-top:10px">
          <div class="row">
            <span>${p.icon} ${p.title}</span>
            <span class="price">${p.price} ₽</span>
          </div>
        </div>`).join("")}
    </div>`;
  showView("detail");
}

function showWallet() {
  const me = store.me;
  if (!me) { alert("Сначала зарегистрируйся"); return; }
  const spent = store.orders.reduce((s, o) => s + o.price, 0);
  $("detail-body").innerHTML = `
    <div class="detail-body">
      <div class="detail-title">Кошелёк</div>
      <div class="balance" style="margin-top:8px">${me.rub.toFixed(0)} ₽</div>
      <div class="muted" style="margin-top:8px">Потрачено на покупки: ${spent} ₽</div>
      <div class="detail-seller" style="margin-top:12px">
        <div class="muted">Пополнение кошелька появится после объединения с платежами.</div>
      </div>
    </div>`;
  showView("detail");
}

function showSettings() {
  const me = store.me;
  if (!me) { alert("Сначала зарегистрируйся"); return; }
  $("detail-body").innerHTML = `
    <div class="detail-body">
      <div class="detail-title">Настройки</div>
      <div class="detail-seller" style="margin-top:12px;flex-direction:column;gap:10px;align-items:flex-start">
        <div><b>Ник:</b> ${me.login}</div>
        <div style="cursor:pointer" onclick="openCityPicker()">
          <b>Город:</b> ${store.city}
          <span class="muted">(нажми, чтобы сменить)</span>
        </div>
        <div class="muted">Уведомления и другие настройки добавим позже.</div>
      </div>
      <button class="danger" style="margin-top:12px;width:100%" onclick="logout()">
        Выйти из аккаунта
      </button>
    </div>`;
  showView("detail");
}

function logout() {
  if (!store.me) { alert("Ты и так не в аккаунте 🙂"); return; }
  if (confirm("Выйти из аккаунта? Объявления и заказы останутся.")) {
    store.me = null;
    renderProfile();
    showView("search");
  }
}

// ===== Экран заказов =====

function renderOrders() {
  const orders = store.orders.slice().reverse();
  $("orders-list").innerHTML = orders.length
    ? orders.map((o) => `
        <div class="order-item">
          <div class="row">
            <span>${o.icon} ${o.title}</span>
            <span class="price">${o.price} ₽</span>
          </div>
          <div class="muted">Продавец: ${o.seller} · ${o.date}</div>
          <div>
            ${o.status === "processing"
              ? `<span class="badge processing">В обработке</span>`
              : `<span class="badge done">Завершён</span>`}
          </div>
          ${o.status === "processing"
            ? `<div class="order-actions">
                 <button class="sec" onclick="completeOrder(${o.id})">Товар получен</button>
               </div>`
            : ""}
        </div>`).join("")
    : `<p class="muted">Заказов пока нет. Купи что-нибудь в Поиске — заказ появится здесь.</p>`;
}

function completeOrder(id) {
  const o = store.orders.find((x) => x.id === id);
  if (o) {
    o.status = "done";
    store.orders = store.orders;
    renderOrders();
    renderProfile();
  }
}

// ===== Экран аукциона (заготовка) =====

const AUCTION_ITEMS = [
  { id: "au1", icon: "🕹️", title: "Ретро-геймпад", price: 300, ends: "через 2 ч" },
  { id: "au2", icon: "📚", title: "Комикс, редкое издание", price: 150, ends: "через 5 ч" },
  { id: "au3", icon: "⌚", title: "Наручные часы", price: 900, ends: "завтра, 18:00" },
];

function renderAuction() {
  $("auction-list").innerHTML = AUCTION_ITEMS.map((a) => `
    <div class="auc-item">
      <div class="row">
        <span>${a.icon} ${a.title}</span>
        <span class="auc-timer">⏰ ${a.ends}</span>
      </div>
      <div class="muted">Текущая ставка: <b>${a.price} ₽</b></div>
      <div class="order-actions">
        <button class="sec" onclick="placeBid('${a.id}')">Сделать ставку</button>
      </div>
    </div>`).join("");
}

function placeBid(id) {
  const a = AUCTION_ITEMS.find((x) => x.id === id);
  const bid = prompt(`Твоя ставка за «${a.title}» (минимум ${a.price + 10} ₽):`);
  if (!bid) return;
  const value = parseFloat(bid.replace(",", "."));
  if (!value || value <= a.price) {
    alert("Ставка должна быть больше текущей.");
    return;
  }
  a.price = value;
  alert(`Ставка ${value} ₽ принята!`);
  renderAuction();
}
