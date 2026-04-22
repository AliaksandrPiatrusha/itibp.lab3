/**
 * @param {string} email
 * @returns {boolean}
 */
export const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

/**
 * @param {HTMLElement} element
 * @param {string} message
 */
export const showError = (element, message) => {
  element.style.borderColor = "red";

  const errorElement = document.createElement("div");
  errorElement.className = "error-message";
  errorElement.textContent = message;

  errorElement.style.cssText =
    "color: red; font-size: 0.8rem; margin-top: 5px; font-weight: 500;";

  element.parentNode.appendChild(errorElement);
};

/**
 * @param {HTMLElement} element
 */
export const clearErrors = (element) => {
  if (!element) return;

  element.style.borderColor = "";

  const errorElement = element.parentNode.querySelector(".error-message");
  if (errorElement) {
    errorElement.remove();
  }
};
