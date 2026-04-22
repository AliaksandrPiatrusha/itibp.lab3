import { validateEmail, showError, clearErrors } from "./utils/helpers.js";
import ApiService from "./api/apiService.js";
import LocalStorageService from "./storage/localStorage.js";

// --- Инициализация сервисов ---
const api = new ApiService();
const storage = new LocalStorageService();

// --- Элементы DOM ---
const progressBar = document.getElementById("progress-bar");
const modal = document.getElementById("modalAuth");
const openBtn = document.getElementById("openAuth");
const closeBtn = document.getElementById("closeModal");
const authEmail = document.getElementById("authEmail");
const loginForm = document.getElementById("loginForm");
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const bookmarksBtn = document.getElementById("bookmarks-btn");
const articlesContainer = document.getElementById("articles-container");

let isBookmarksVisible = false;

/**
 * Прогресс-бар прокрутки
 */
const handleScroll = () => {
  if (!progressBar) return;
  const winScroll = document.documentElement.scrollTop;
  const height =
    document.documentElement.scrollHeight -
    document.documentElement.clientHeight;
  const scrolled = height > 0 ? (winScroll / height) * 100 : 0;
  progressBar.style.width = `${scrolled}%`;
};

window.addEventListener("scroll", handleScroll);

/**
 * Управление модальным окном авторизации
 */
const toggleModal = (isVisible = true) => {
  if (!modal) return;
  modal.style.display = isVisible ? "flex" : "none";
  if (!isVisible && loginForm) {
    loginForm.reset();
    clearErrors(authEmail);
  }
};

openBtn?.addEventListener("click", () => toggleModal(true));
closeBtn?.addEventListener("click", () => toggleModal(false));

authEmail?.addEventListener("blur", () => {
  clearErrors(authEmail);
  if (authEmail.value && !validateEmail(authEmail.value)) {
    showError(authEmail, "Введите корректный email-адрес");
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
  }
});

/**
 * Логика цитирования (Исправлено: берет год из статьи)
 */
document.addEventListener("click", (event) => {
  if (event.target.classList.contains("cite-btn")) {
    const articleItem = event.target.closest(".article-item, article");
    const title =
      articleItem?.querySelector("h1, h2")?.textContent.trim() ??
      "Научная статья";
    const author =
      articleItem?.querySelector('[itemprop="author"]')?.textContent.trim() ??
      "ScienceJournal";

    // Пытаемся найти дату в атрибутах или тексте
    const dateEl = articleItem?.querySelector("time");
    const year = dateEl
      ? new Date(
          dateEl.getAttribute("datetime") || dateEl.textContent,
        ).getFullYear()
      : new Date().getFullYear();

    const citation = `${author}. "${title}", ScienceJournal, ${year}.`;

    navigator.clipboard.writeText(citation).then(() => {
      alert(`Цитата скопирована!\n\n${citation}`);
    });
  }
});

/**
 * Поиск статьи в локальном хранилище по DOI
 */
function findArticleAnywhere(doi) {
  const bookmarks = storage.get("bookmarks", []);
  let found = bookmarks.find((b) => b.DOI === doi);
  if (found) return found;

  // Также ищем в кэшированных результатах поиска
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key.startsWith("search_")) {
      const cached = storage.get(key);
      if (Array.isArray(cached)) {
        found = cached.find((item) => item.DOI === doi);
        if (found) return found;
      }
    }
  }
  return null;
}

/**
 * Отрисовка списка статей
 */
function renderArticles(articles, isBookmarksView = false) {
  if (!articlesContainer) return;

  if (!articles || articles.length === 0) {
    articlesContainer.innerHTML =
      '<p style="text-align: center; padding: 2rem 0;">Ничего не найдено или список пуст.</p>';
    return;
  }

  const savedBookmarks = storage.get("bookmarks", []);
  articlesContainer.innerHTML = "";

  articles.forEach((article) => {
    const isSaved = savedBookmarks.some((b) => b.DOI === article.DOI);
    const title = article.title ? article.title[0] : "Без названия";
    const authorStr = article.author
      ? article.author
          .map((a) => `${a.given || ""} ${a.family || ""}`.trim())
          .filter(Boolean)
          .join(", ")
      : "Неизвестный автор";

    const dateParts = article["published-print"]?.["date-parts"]?.[0] ||
      article["published"]?.["date-parts"]?.[0] || [new Date().getFullYear()];
    const dateStr = dateParts.join("-");
    const year = dateParts[0];

    let abstractStr = article.abstract
      ? article.abstract.replace(/<[^>]*>?/gm, "").substring(0, 250) + "..."
      : "Аннотация отсутствует.";

    const articleEl = document.createElement("article");
    articleEl.className = "article-item";
    articleEl.style.cssText =
      "border-bottom: 1px solid #eee; padding: 1.5rem 0;";

    const actionButton = isBookmarksView
      ? `<button class="delete-btn" style="background: #ff4d4d; color: white; border: none; padding: 6px 14px; border-radius: 4px; cursor: pointer;">Удалить</button>`
      : `<button class="bookmark-action-btn" data-doi="${article.DOI}" style="background: ${isSaved ? "var(--color-accent)" : "#f0f0f0"}; color: ${isSaved ? "white" : "black"}; border: 1px solid ${isSaved ? "var(--color-accent)" : "#ccc"}; padding: 6px 14px; border-radius: 4px; cursor: pointer;">${isSaved ? "В закладках ★" : "Сохранить ☆"}</button>`;

    articleEl.innerHTML = `
      <h2 class="article__subtitle" style="margin-top: 0;">
        <a href="?doi=${article.DOI}" class="read-link" style="color: var(--color-primary); text-decoration: none;">${title}</a>
      </h2>
      <div class="article__meta" style="margin-bottom: 1rem;">
        <span itemprop="author">${authorStr}</span> | <time datetime="${dateStr}">${year}</time>
      </div>
      <p class="article__text">${abstractStr}</p>
      <div style="display: flex; gap: 10px; margin-top: 15px;">
        <button class="cite-btn" style="background: #f0f0f0; border: 1px solid #ccc; padding: 6px 14px; border-radius: 4px; cursor: pointer;">Цитировать</button>
        ${actionButton}
      </div>
    `;

    articleEl.querySelector(".read-link").addEventListener("click", (e) => {
      e.preventDefault();
      openOfflineRead(article);
    });

    if (isBookmarksView) {
      articleEl
        .querySelector(".delete-btn")
        .addEventListener("click", () => removeBookmark(article.DOI));
    } else {
      articleEl
        .querySelector(".bookmark-action-btn")
        .addEventListener("click", (e) => toggleBookmark(article, e.target));
    }

    articlesContainer.appendChild(articleEl);
  });
}

/**
 * Открытие статьи для чтения (Offline-режим)
 */
function openOfflineRead(article) {
  window.history.pushState({}, "", `articles.html?doi=${article.DOI}`);

  const title = article.title ? article.title[0] : "Без названия";
  const authorStr = article.author
    ? article.author
        .map((a) => `${a.given || ""} ${a.family || ""}`.trim())
        .join(", ")
    : "Неизвестный автор";
  const abstractFull = article.abstract
    ? article.abstract.replace(/<[^>]*>?/gm, "")
    : "Полный текст аннотации отсутствует.";

  articlesContainer.innerHTML = `
        <div class="offline-read-view">
            <button id="back-to-list" style="margin-bottom: 1.5rem; background: #eee; border: 1px solid #ccc; padding: 8px 16px; border-radius: 4px; cursor: pointer; font-weight: bold;">← Назад</button>
            <h1 class="article__title" style="margin-bottom: 1rem;">${title}</h1>
            <div class="article__meta" style="margin-bottom: 1.5rem; color: #666;">
                <strong>Авторы:</strong> ${authorStr} | <strong>DOI:</strong> ${article.DOI}
            </div>
            <div class="article__content">
                <h2 class="article__subtitle">Аннотация</h2>
                <p class="article__text" style="line-height: 1.8; font-size: 1.15rem;">${abstractFull}</p>
            </div>
            <div style="margin-top: 3rem; padding-top: 1.5rem; border-top: 1px solid #eee;">
                <p style="font-size: 0.95rem; color: #888; margin-bottom: 10px;">Статья доступна в оффлайн-режиме из ваших закладок.</p>
                <a href="${article.URL}" target="_blank" style="color: var(--color-primary); font-weight: bold;">Оригинал на сайте издателя</a>
            </div>
        </div>
    `;

  document.getElementById("back-to-list").addEventListener("click", () => {
    const urlParams = new URLSearchParams(window.location.search);
    // Если мы пришли из закладок, возвращаемся в них
    if (isBookmarksVisible) {
      showBookmarks();
    } else {
      resetToInitialState();
    }
  });
}

/**
 * Переключение состояния закладки
 */
function toggleBookmark(article, btnElement) {
  let bookmarks = storage.get("bookmarks", []);
  const index = bookmarks.findIndex((b) => b.DOI === article.DOI);

  if (index >= 0) {
    bookmarks.splice(index, 1);
    btnElement.style.background = "#f0f0f0";
    btnElement.style.color = "black";
    btnElement.textContent = "Сохранить ☆";
  } else {
    bookmarks.push(article);
    btnElement.style.background = "var(--color-accent)";
    btnElement.style.color = "white";
    btnElement.textContent = "В закладках ★";
  }
  storage.set("bookmarks", bookmarks);
}

/**
 * Удаление закладки из списка закладок
 */
function removeBookmark(doi) {
  let bookmarks = storage.get("bookmarks", []);
  bookmarks = bookmarks.filter((b) => b.DOI !== doi);
  storage.set("bookmarks", bookmarks);
  showBookmarks();
}

/**
 * Отображение экрана закладок (с сохранением состояния в URL)
 */
function showBookmarks() {
  window.history.pushState({}, "", "articles.html?view=bookmarks");
  isBookmarksVisible = true;
  const bookmarks = storage.get("bookmarks", []);
  renderArticles(bookmarks, true);
}

/**
 * Сброс к начальному состоянию
 */
function resetToInitialState() {
  window.history.pushState({}, "", "articles.html");
  isBookmarksVisible = false;
  if (searchInput) searchInput.value = "";
  if (articlesContainer) {
    articlesContainer.innerHTML = `
      <p style="text-align: center; color: var(--text-muted); padding: 2rem 0;">
        Введите запрос для поиска научных статей.
      </p>
    `;
  }
}

/**
 * Поиск статей через API
 */
async function fetchArticles(query) {
  articlesContainer.innerHTML =
    '<p style="text-align: center; padding: 2rem 0;">Идет поиск статей...</p>';
  const cacheKey = `search_${query.toLowerCase()}`;

  // 1. Проверяем кэш (даже если есть интернет, для скорости)
  const cachedData = storage.get(cacheKey, null, 3600000); // кэш на 1 час

  if (cachedData && navigator.onLine) {
    renderArticles(cachedData);
    return;
  }

  // 2. Если интернета нет — ищем в кэше без учета времени жизни
  if (!navigator.onLine) {
    const offlineData = storage.get(cacheKey, null);
    if (offlineData) {
      renderArticles(offlineData);
    } else {
      articlesContainer.innerHTML =
        '<p style="text-align: center; color: #d32f2f; padding: 2rem 0;">Нет соединения с интернетом. Поиск невозможен.</p>';
    }
    return;
  }

  // 3. Запрос к API
  try {
    const data = await api.get("/works", {
      query: query,
      select: "DOI,title,author,published-print,published,abstract,URL",
      rows: 10,
    });
    const articles = data.message.items;
    storage.set(cacheKey, articles);
    renderArticles(articles);
  } catch (error) {
    articlesContainer.innerHTML = `<p style="text-align: center; color: #d32f2f; padding: 2rem 0;">Ошибка при загрузке: ${error.message}</p>`;
  }
}

/**
 * Инициализация при загрузке страницы
 */
function init() {
  const urlParams = new URLSearchParams(window.location.search);
  const doi = urlParams.get("doi");
  const view = urlParams.get("view");

  if (doi) {
    const article = findArticleAnywhere(doi);
    if (article) {
      openOfflineRead(article);
      return;
    }
  }

  if (view === "bookmarks") {
    showBookmarks();
    return;
  }

  // Настройка обработчиков форм
  if (searchForm) {
    searchForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const query = searchInput.value.trim();
      if (query) {
        isBookmarksVisible = false;
        await fetchArticles(query);
      }
    });

    bookmarksBtn?.addEventListener("click", () => {
      if (isBookmarksVisible) {
        resetToInitialState();
      } else {
        showBookmarks();
      }
    });
  }

  // Если нет специальных параметров в URL — сброс
  if (!doi && !view) {
    resetToInitialState();
  }
}

// Запуск приложения
init();
