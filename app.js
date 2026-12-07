const SHOP = {
  whatsapp: "9779861705553",
  messenger: "https://m.me/1624864901075048",
  instagram: "https://ig.me/m/sagarmatha_furnishing",
};

const inquiry = [];
let activeCategory = "All";

const grid = document.querySelector("#grid");
const chips = document.querySelector("#chips");
const search = document.querySelector("#search");
const count = document.querySelector("#count");
const inquiryButton = document.querySelector("#open-inquiry");

const categories = ["All", ...new Set(PRODUCTS.map((item) => item.category))];

function renderChips() {
  chips.innerHTML = "";
  categories.forEach((category) => {
    const button = document.createElement("button");
    button.className = "chip" + (category === activeCategory ? " active" : "");
    button.textContent = category;
    button.addEventListener("click", () => {
      activeCategory = category;
      renderChips();
      renderProducts();
    });
    chips.appendChild(button);
  });
}

function filteredProducts() {
  const term = search.value.trim().toLowerCase();
  return PRODUCTS.filter((item) => {
    const inCategory = activeCategory === "All" || item.category === activeCategory;
    const inSearch = !term || (item.name + item.category + item.detail).toLowerCase().includes(term);
    return inCategory && inSearch;
  });
}

function renderProducts() {
  const items = filteredProducts();
  grid.innerHTML = "";
  items.forEach((item) => {
    const card = document.createElement("button");
    card.className = "card";
    const media = item.image
      ? `<div class="photo" style="background-image:url('${item.image}')"></div>`
      : `<div class="photo-fallback">${item.category}</div>`;
    card.innerHTML = `
      ${media}
      <div>
        <p class="tag ${item.availability === "In showroom" ? "showroom" : ""}">${item.availability}</p>
        <h3>${item.name}</h3>
        <p>${item.detail}</p>
      </div>`;
    card.addEventListener("click", () => openProduct(item));
    grid.appendChild(card);
  });
  if (!items.length) {
    grid.innerHTML = "<p>No matching furniture. Send an inquiry and describe what you need.</p>";
  }
}

function openProduct(item) {
  openPanel(`
    ${item.image ? `<img class="panel-photo" src="${item.image}" alt="${item.name}">` : `<div class="photo-fallback panel-photo">${item.category}</div>`}
    <div class="detail-copy">
      <p class="tag ${item.availability === "In showroom" ? "showroom" : ""}">${item.availability}</p>
      <h2>${item.name}</h2>
      <p>${item.detail}</p>
      <p>Message for the price. Ready pieces are in the Shantinagar showroom, and pieces can also be made to your size.</p>
      <button class="primary" id="add-item">Add to inquiry</button>
    </div>`);
  document.querySelector("#add-item").addEventListener("click", () => {
    if (!inquiry.some((picked) => picked.id === item.id)) inquiry.push(item);
    updateCount();
    openInquiry();
  });
}

function openInquiry() {
  const picked = inquiry
    .map((item) => `<div class="picked"><strong>${item.name}</strong><button class="ghost" data-remove="${item.id}">Remove</button></div>`)
    .join("");
  openPanel(`
    <h2>Send an inquiry</h2>
    <p>Tell us the piece and the size in feet, then send it on WhatsApp, Messenger, or Instagram.</p>
    <div id="picked">${picked || "<p>No piece selected yet. You can still describe what you need below.</p>"}</div>
    <form class="stack" id="inquiry-form">
      <input name="name" placeholder="Your name" required>
      <input name="phone" placeholder="Phone or WhatsApp number" required>
      <input name="city" placeholder="Your city" required>
      <input name="size" placeholder="Size in feet, if you know it">
      <textarea name="note" rows="4" placeholder="Example: 3-seater sofa, grey fabric, for a flat in Bhaktapur"></textarea>
      <button class="primary" type="button" data-channel="whatsapp">Send on WhatsApp</button>
      <button class="primary" type="button" data-channel="messenger">Send on Messenger</button>
      <button class="primary" type="button" data-channel="instagram">Send on Instagram</button>
      <p id="form-status"></p>
    </form>`);

  document.querySelectorAll("[data-remove]").forEach((button) => {
    button.addEventListener("click", () => {
      const index = inquiry.findIndex((item) => item.id === button.dataset.remove);
      if (index >= 0) inquiry.splice(index, 1);
      updateCount();
      openInquiry();
    });
  });

  document.querySelectorAll("[data-channel]").forEach((button) => {
    button.addEventListener("click", () => sendInquiry(button.dataset.channel));
  });
}

function inquiryMessage(data) {
  return [
    "Namaste, furniture inquiry for Sagarmatha Furniture Center.",
    `Name: ${data.name}`,
    `Phone: ${data.phone}`,
    `City: ${data.city}`,
    `Piece: ${data.items || "Not selected"}`,
    `Size: ${data.size || "Not given"}`,
    `Note: ${data.note || "None"}`,
  ].join("\n");
}

function sendInquiry(channel) {
  const form = document.querySelector("#inquiry-form");
  if (!form.reportValidity()) return;
  const data = Object.fromEntries(new FormData(form).entries());
  data.items = inquiry.map((item) => item.name).join(", ");
  const text = inquiryMessage(data);
  const status = document.querySelector("#form-status");

  if (channel === "whatsapp") {
    window.open(`https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(text)}`, "_blank");
    status.textContent = "WhatsApp is open. Tap send there.";
    return;
  }

  navigator.clipboard.writeText(text).catch(() => {});
  window.open(channel === "messenger" ? SHOP.messenger : SHOP.instagram, "_blank");
  status.textContent = channel === "messenger"
    ? "Messenger is open. Paste the message and send."
    : "Instagram is open. Paste the message and send.";
}

function openPanel(html) {
  closePanel();
  const backdrop = document.createElement("div");
  backdrop.className = "backdrop";
  backdrop.addEventListener("click", closePanel);
  const panel = document.createElement("section");
  panel.className = "panel";
  panel.innerHTML = `<button class="ghost" id="close-panel">Close</button>${html}`;
  document.body.append(backdrop, panel);
  panel.querySelector("#close-panel").addEventListener("click", closePanel);
}

function closePanel() {
  document.querySelectorAll(".backdrop, .panel").forEach((node) => node.remove());
}

function updateCount() {
  count.textContent = String(inquiry.length);
}

search.addEventListener("input", renderProducts);
inquiryButton.addEventListener("click", openInquiry);
renderChips();
renderProducts();
updateCount();
