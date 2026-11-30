// ===== Мои объявления =====

$("ad-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const me = store.me;
  if (!me) { showView("profile"); return; }

  const ad = {
    id: Date.now(), // временный id, заменится на настоящий из базы
    author: me.login,
    seller: me.login,
    title: $("ad-title").value.trim(),
    price: parseFloat($("ad-price").value) || 0,
    cat: $("ad-cat").value,
    desc: $("ad-desc").value.trim(),
    icon: "📦",
    city: store.city,
    when: "только что",
    cloud: true,
  };
  if (!ad.title) return;

  // Публикуем в общую базу
  const realId = await cloudSaveListing(ad);
  if (realId) {
    ad.id = realId; // настоящий id из базы
    store.ads = [...store.ads, ad];
    $("ad-form").reset();
    await cloudLoadListings();
    renderMyAds();
    renderCatalog();
    showView("search");
  } else {
    alert("Не получилось опубликовать. Проверь интернет и попробуй ещё раз.");
  }
});

function renderMyAds() {
  const me = store.me;
  const list = $("my-ads");
  const ads = me ? store.ads.filter((a) => a.author === me.login) : [];
  list.innerHTML = ads.length
    ? ads.map((a) => `
        <div class="ad-item">
          <div class="row">
            <span>${a.icon} ${a.title}</span>
            <span class="price">${a.price} ₽</span>
          </div>
          <div class="muted">${a.city || "Казань"} · ${a.desc || "Без описания"}</div>
          <div class="actions">
            <button class="sec" onclick="openDetail('${a.id}')">Открыть</button>
            <button class="danger" onclick="deleteAd('${a.id}')">Снять с публикации</button>
          </div>
        </div>`).join("")
    : `<p class="muted">Пока нет объявлений. Размести первое — его увидят все пользователи.</p>`;
}

async function deleteAd(id) {
  if (!confirm("Снять объявление с публикации?")) return;
  const ad = store.ads.find((a) => String(a.id) === String(id));
  if (ad && ad.cloud) await cloudDeleteListing(ad.id);
  store.ads = store.ads.filter((a) => String(a.id) !== String(id));
  await cloudLoadListings();
  renderMyAds();
  renderCatalog();
}
