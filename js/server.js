// ===== Облако: общая база объявлений (Supabase) =====

const SUPABASE_URL = "https://mgkieyqceqmdyasvsbad.supabase.co";
const SUPABASE_KEY = "sb_publishable_XRzjZa7Nd2BbxvTSCylFAg_39PW8xXl";

// Загрузить все объявления из облака
async function cloudLoadListings() {
  try {
    const r = await fetch(
      SUPABASE_URL + "/rest/v1/listings?select=*&order=created_at.desc",
      {
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: "Bearer " + SUPABASE_KEY,
        },
      }
    );
    if (!r.ok) throw new Error("HTTP " + r.status);
    const data = await r.json();
    CLOUD_LISTINGS = data.map((row) => ({
      id: row.id,
      icon: row.icon || "📦",
      title: row.title,
      price: Number(row.price),
      cat: row.category || "other",
      desc: row.description || "",
      seller: row.author,
      city: row.city,
      when: new Date(row.created_at).toLocaleString("ru-RU",
        { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }),
      cloud: true,
    }));
    console.log("Облако: загружено объявлений:", CLOUD_LISTINGS.length);
    renderCatalog();
    renderMyAds();
  } catch (e) {
    console.warn("Облако недоступно:", e.message);
  }
}

// Опубликовать объявление в облако, вернуть реальный id или null
async function cloudSaveListing(ad) {
  try {
    const r = await fetch(
      SUPABASE_URL + "/rest/v1/listings",
      {
        method: "POST",
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: "Bearer " + SUPABASE_KEY,
          "Content-Type": "application/json",
          Prefer: "return=representation",
        },
        body: JSON.stringify({
          title: ad.title,
          price: ad.price,
          category: ad.cat,
          description: ad.desc || "",
          icon: ad.icon || "📦",
          author: ad.author,
          city: ad.city,
        }),
      }
    );
    if (!r.ok) throw new Error("HTTP " + r.status);
    const saved = await r.json();
    return saved[0].id;
  } catch (e) {
    console.warn("Не удалось опубликовать:", e.message);
    return null;
  }
}

// Снять объявление с публикации в облаке
async function cloudDeleteListing(realId) {
  try {
    await fetch(
      SUPABASE_URL + "/rest/v1/listings?id=eq." + realId,
      {
        method: "DELETE",
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: "Bearer " + SUPABASE_KEY,
        },
      }
    );
  } catch (e) {
    console.warn("Не удалось удалить из облака:", e.message);
  }
}
