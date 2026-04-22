const CACHE_NAME = "science-journal-v1";
const ASSETS = [
  "./",
  "./articles.html",
  "./index.html",
  "./authors.html",
  "./contacts.html",
  "./js/script.js",
  "./js/api/apiService.js",
  "./js/storage/localStorage.js",
  "./js/utils/helpers.js",
];

// 1. Сохраняем файлы в кэш при первой загрузке
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)),
  );
});

// 2. Перехватываем запросы: если сети нет, отдаем файл из кэша
self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then((response) => {
      return response || fetch(event.request);
    }),
  );
});
