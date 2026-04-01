export const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

export const showError = (element, message) => {
  element.style.borderColor = "red";
  const errorElement = document.createElement("div");
  errorElement.className = "error-message";
  errorElement.textContent = message;
  errorElement.style.cssText =
    "color: red; font-size: 0.8rem; margin-top: 5px;";
  element.parentNode.appendChild(errorElement);
};

export const clearErrors = (element) => {
  if (!element) return;
  element.style.borderColor = "";
  const errorElement = element.parentNode.querySelector(".error-message");
  errorElement?.remove();
};
