// ===== Профиль в стиле Авито =====

const START_RUB = 5000; // стартовый баланс для нового пользователя
let pendingPhoto = null; // фото, выбранное в окне до сохранения

// ===== Окно регистрации / редактирования =====

function openEdit() {
  const me = store.me;
  $("edit-modal-title").textContent = me ? "Редактировать профиль" : "Создать аккаунт";
  $("edit-nick").value = me ? me.login : "";
  $("edit-nick").classList.remove("hidden");
  pendingPhoto = me ? me.photo : null;

  // Аватар в окне: фото, если есть, иначе буква ника, иначе «?»
  const ea = $("edit-avatar");
  if (me && me.photo) {
    ea.innerHTML = `<img src="${me.photo}" alt="ава">`;
  } else if (me) {
    ea.textContent = me.login[0].toUpperCase();
  } else {
    ea.textContent = "?";
  }

  $("edit-modal").classList.remove("hidden");
  $("edit-nick").focus();
}

function closeEdit() {
  $("edit-modal").classList.add("hidden");
  pendingPhoto = null;
}

$("edit-save").addEventListener("click", () => {
  const nick = $("edit-nick").value.trim();
  if (!nick) { alert("Сначала придумай ник"); return; }
  const existing = store.me;
  store.me = {
    login: nick,
    rub: existing ? existing.rub : START_RUB,
    photo: pendingPhoto !== null ? pendingPhoto : (existing ? existing.photo : null),
    since: existing ? existing.since : new Date().toLocaleDateString("ru-RU"),
  };
  closeEdit();
  renderProfile();
});

// Тап по тёмной области закрывает окно
$("edit-modal").addEventListener("click", (e) => {
  if (e.target === $("edit-modal")) closeEdit();
});

// Выбор фото — поле теперь живёт прямо в окне редактирования
$("edit-ava-input").addEventListener("change", () => {
  const file = $("edit-ava-input").files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    pendingPhoto = reader.result;
    $("edit-avatar").innerHTML = `<img src="${pendingPhoto}" alt="ава">`;
  };
  reader.readAsDataURL(file);
});

// ===== Демо-отзывы =====

const DEMO_REVIEWS = [
  { text: "Всё честно, товар как в описании.", who: "Артём" },
  { text: "Быстрая встреча, спасибо!", who: "Динара" },
];

function showReviews() {
  $("detail-body").innerHTML = `
    <div class="detail-title">Отзывы</div>
    ${DEMO_REVIEWS.map((r) => `
      <div class="order-item">
        <div class="row"><b>${r.who}</b><span class="stars">★★★★★</span></div>
        <div style="margin-top:4px">${r.text}</div>
      </div>`).join("")}`;
  showView("detail");
}

// ===== Отрисовка профиля =====

function renderProfile() {
  const me = store.me;

  // Пилюля баланса в шапке каталога
  $("balance-amount").textContent = me
    ? Math.round(me.rub).toLocaleString("ru-RU") + " ₽"
    : "Войти";

  if (me) {
    $("auth-card").classList.add("hidden");
    $("phead").classList.remove("hidden");
    $("pstats").classList.remove("hidden");
    $("plogout").classList.remove("hidden");

    $("profile-name").textContent = me.login;
    $("profile-since").textContent = "На ZHYKshop с " + me.since;
    $("profile-rating").textContent = "5.0";
    $("profile-reviews").textContent = DEMO_REVIEWS.length + " отзыва";

    // Аватар: фото, если есть, иначе первая буква ника заглавной
    const ava = $("avatar");
    if (me.photo) {
      ava.innerHTML = `<img src="${me.photo}" alt="ава">`;
    } else {
      ava.textContent = me.login.charAt(0).toUpperCase();
    }
    $("pm-balance").textContent = Math.round(me.rub).toLocaleString("ru-RU") + " ₽";
  } else {
    $("auth-card").classList.remove("hidden");
    $("phead").classList.add("hidden");
    $("pstats").classList.add("hidden");
    $("plogout").classList.add("hidden");
    $("pm-balance").textContent = "—";
  }

  // Счётчики
  const adsCount = me ? store.ads.filter((a) => a.author === me.login).length : 0;
  $("pm-ads").textContent = adsCount;
  $("stat-ads").textContent = adsCount;
  $("stat-orders").textContent = store.orders.length;
  $("stat-reviews").textContent = DEMO_REVIEWS.length;
  $("pm-favs").textContent = store.favs.length;
  $("pm-chats").textContent = store.chats.length;

  const processing = store.orders.filter((o) => o.status === "processing").length;
  $("orders-badge").textContent = processing;
  $("tab-chat-badge").textContent = store.chats.length;
  $("tab-profile-badge").textContent = processing;
}

// ===== Разделы из профиля =====

function showFavs() {
  if (!store.me) { openEdit(); return; }
  const favList = store.favs.map(findListing).filter(Boolean);
  if (!favList.length) {
    alert("В избранном пусто. Сердечки на карточках добавляют сюда ❤");
    return;
  }
  $("detail-body").innerHTML = `
    <div class="detail-title" style="margin-bottom:4px">Избранное</div>
    ${favList.map((p) => `
      <div class="ad-item" onclick="openDetail('${p.id}')" style="cursor:pointer">
        <div class="row">
          <span>${p.icon} ${p.title}</span>
          <span class="price">${p.price} ₽</span>
        </div>
      </div>`).join("")}`;
  showView("detail");
}

function showWallet() {
  const me = store.me;
  if (!me) { openEdit(); return; }
  const spent = store.orders.reduce((s, o) => s + o.price, 0);
  $("detail-body").innerHTML = `
    <div class="detail-title">Кошелёк</div>
    <div class="detail-price">${me.rub.toFixed(0)} ₽</div>
    <div class="muted">Потрачено на покупки: ${spent} ₽</div>
    <div class="detail-desc">Пополнение кошелька появится после объединения с платежами.</div>`;
  showView("detail");
}

function showSettings() {
  const me = store.me;
  if (!me) { openEdit(); return; }
  $("detail-body").innerHTML = `
    <div class="detail-title">Настройки</div>
    <div class="pmenu" style="margin:0">
      <div class="pmenu-item" onclick="openEdit()">
        <span class="ic">👤</span><span>Ник и фото</span>
        <b class="cnt">${me.login}</b><span class="arr">›</span>
      </div>
      <div class="pmenu-item" onclick="openCityPicker()">
        <span class="ic">📍</span><span>Город</span>
        <b class="cnt">${store.city}</b><span class="arr">›</span>
      </div>
      <div class="pmenu-item" onclick="alert('Уведомления появятся, когда подключим сервер 🙂')">
        <span class="ic">🔔</span><span>Уведомления</span>
        <b class="cnt">Выкл</b><span class="arr">›</span>
      </div>
      <div class="pmenu-item" onclick="alert('ZHYKshop · учебный проект · Казань')">
        <span class="ic">ℹ️</span><span>О приложении</span>
        <span class="arr">›</span>
      </div>
    </div>`;
  showView("detail");
}

function logout() {
  if (!store.me) return;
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
