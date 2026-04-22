export default class ApiService {
  constructor(baseUrl = "https://api.crossref.org") {
    this.baseUrl = baseUrl;
  }

  async get(endpoint, params = {}) {
    try {
      const queryParams = new URLSearchParams(params).toString();
      const url = `${this.baseUrl}${endpoint}?${queryParams}`;

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(
          `Ошибка API: ${response.status} ${response.statusText}`,
        );
      }

      return await response.json();
    } catch (error) {
      console.error("[ApiService Error]:", error);
      throw error;
    }
  }
}
