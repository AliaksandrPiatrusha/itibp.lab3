import { validateEmail, showError, clearErrors } from "./utils/helpers.js";

const handleScroll = () => {
  const progressBar = document.getElementById("progress-bar");
  if (!progressBar) return;

  const winScroll = document.documentElement.scrollTop;
  const height =
    document.documentElement.scrollHeight -
    document.documentElement.clientHeight;
  const scrolled = (winScroll / height) * 100;

  progressBar.style.width = `${scrolled}%`;
};

window.addEventListener("scroll", handleScroll);

const modal = document.getElementById("modalAuth");
const openBtn = document.getElementById("openAuth");
const closeBtn = document.getElementById("closeModal");
const authEmail = document.getElementById("authEmail");
const loginForm = document.getElementById("loginForm");

const toggleModal = (isVisible = true) => {
  if (!modal) return;
  modal.style.display = isVisible ? "flex" : "none";
  if (!isVisible) {
    loginForm?.reset();
    clearErrors(authEmail);
  }
};

openBtn?.addEventListener("click", () => toggleModal(true));
closeBtn?.addEventListener("click", () => toggleModal(false));

authEmail?.addEventListener("blur", () => {
  clearErrors(authEmail);
  if (!validateEmail(authEmail.value)) {
    showError(authEmail, "Введите корректный email-адрес");
    console.error(
      `[Validation Error]: Введен некорректный email: "${authEmail.value}"`,
    );
  }
});

loginForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  clearErrors(authEmail);

  if (validateEmail(authEmail.value)) {
    alert("Успешная авторизация!");
    toggleModal(false);
  } else {
    showError(authEmail, "Ошибка: проверьте данные");
    console.error(
      "[Form Submit]: Отправка заблокирована. Email не прошел валидацию.",
    );
  }
});

document.addEventListener("click", (event) => {
  if (event.target.classList.contains("cite-btn")) {
    const article =
      event.target.closest("article") || event.target.closest(".article-item");

    const title =
      article?.querySelector("h1, h2")?.textContent.trim() ?? "Научная статья";
    const author =
      article?.querySelector('[itemprop="author"]')?.textContent.trim() ??
      "ScienceJournal";
    const year = new Date().getFullYear();

    const citation = `${author}. "${title}", ScienceJournal, ${year}.`;

    navigator.clipboard
      .writeText(citation)
      .then(() => {
        alert(`Цитата успешно скопирована!\n\n${citation}`);
      })
      .catch((err) => {
        console.error("Ошибка Clipboard API:", err);
        alert("Не удалось скопировать автоматически. Цитата:\n" + citation);
      });
  }
});

const footerText = document.querySelector(".footer__text");
if (footerText) {
  footerText.innerHTML +=
    ' <br><small style="opacity: 0.7;">JS Interactive Mode: ON</small>';
}
