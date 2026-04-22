/**
 * js/storage/localStorage.js
 */
export default class LocalStorageService {
  constructor() {
    this.storage = window.localStorage;

    // 1. Пытаемся применить стили сразу при загрузке (если они есть в памяти)
    this.applyCSS();

    // 2. Если интернет есть, обновляем/сохраняем стили в память на будущее
    if (navigator.onLine) {
      this.saveCSS();
    }
  }

  /**
   * Метод для скачивания и сохранения CSS в localStorage
   */
  async saveCSS() {
    // Указываем путь к вашему CSS.
    // Поскольку fetch работает относительно страницы, путь 'css/style.css' верный.
    const cssPath = "css/style.css";

    try {
      const response = await fetch(cssPath);
      if (response.ok) {
        const cssText = await response.text();
        this.set("cached_styles", cssText);
        console.log(
          "%c[LocalStorageService]: CSS успешно сохранен в память!",
          "color: green; font-weight: bold;",
        );
      }
    } catch (error) {
      console.log(
        "%c[LocalStorageService]: Не удалось обновить CSS (оффлайн режим)",
        "color: orange;",
      );
    }
  }

  /**
   * Метод для внедрения CSS из localStorage прямо в HTML
   */
  applyCSS() {
    const cachedCSS = this.get("cached_styles");

    if (cachedCSS) {
      // Создаем тег <style>, если его еще нет
      if (!document.getElementById("injected-styles")) {
        const styleTag = document.createElement("style");
        styleTag.id = "injected-styles";
        styleTag.textContent = cachedCSS;
        document.head.appendChild(styleTag);
        console.log(
          "%c[LocalStorageService]: Стили применены из памяти!",
          "color: blue; font-weight: bold;",
        );
      }
    } else {
      console.log(
        "%c[LocalStorageService]: В памяти нет сохраненных стилей. Зайдите с интернетом.",
        "color: red;",
      );
    }
  }

  // --- Стандартные методы ---

  set(key, value) {
    try {
      const item = {
        value: value,
        timestamp: new Date().getTime(),
      };
      this.storage.setItem(key, JSON.stringify(item));
    } catch (e) {
      console.error("Ошибка записи в LocalStorage", e);
    }
  }

  get(key, defaultValue = null, maxAge = null) {
    try {
      const itemStr = this.storage.getItem(key);
      if (!itemStr) return defaultValue;

      const item = JSON.parse(itemStr);
      const now = new Date().getTime();

      if (maxAge && now - item.timestamp > maxAge) {
        this.remove(key);
        return defaultValue;
      }
      return item.value;
    } catch (e) {
      return defaultValue;
    }
  }

  remove(key) {
    this.storage.removeItem(key);
  }
}
