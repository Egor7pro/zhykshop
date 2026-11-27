// ===== Мои объявления =====

$("ad-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const me = store.me;
  if (!me) { showView("profile"); return; }
  const ad = {
    id: Date.now(),
    author: me.login,
    seller: me.login,
    title: $("ad-title").value.trim(),
    price: parseFloat($("ad-price").value) || 0,
    cat: $("ad-cat").value,
    desc: $("ad-desc").value.trim(),
    icon: "📦",
    city: store.city, // объявление публикуется в выбранном городе
    when: "только что",
  };
  if (!ad.title) return;
  store.ads = [...store.ads, ad];
  $("ad-form").reset();
  renderMyAds();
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
            <button class="sec" onclick="openDetail('a${a.id}')">Открыть</button>
            <button class="danger" onclick="deleteAd(${a.id})">Снять с публикации</button>
          </div>
        </div>`).join("")
    : `<p class="muted">Пока нет объявлений. Размести первое — оно сразу появится в поиске.</p>`;
}

function deleteAd(id) {
  if (!confirm("Снять объявление с публикации?")) return;
  store.ads = store.ads.filter((a) => a.id !== id);
  renderMyAds();
}
