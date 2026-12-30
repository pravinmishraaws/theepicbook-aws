"use strict";

const toast = document.getElementById("toast");
let timer;
function say(text) {
  toast.textContent = text;
  toast.classList.add("on");
  clearTimeout(timer);
  timer = setTimeout(() => toast.classList.remove("on"), 2600);
}

async function api(method, url, body) {
  const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body && JSON.stringify(body) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

document.addEventListener("click", async (event) => {
  const button = event.target.closest(".cart-button, .remove-button");
  if (!button) return;
  button.disabled = true;
  try {
    if (button.classList.contains("remove-button")) {
      await api("DELETE", `/api/cart/book/${button.value}`);
      location.reload();
      return;
    }
    const data = await api("POST", "/api/cart", { bookId: Number(button.value) });
    const count = document.getElementById("cart-count");
    count.textContent = data.cartCount;
    count.hidden = false;
    say(`${data.book.title} is in your cart`);
  } catch (err) {
    say(`That did not work: ${err.message}`);
  }
  button.disabled = false;
});
