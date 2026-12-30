import { validateEmail } from "./email-validation.js";

const form = document.getElementById("accessForm");
const email = document.getElementById("email");
const message = document.getElementById("message");
const inputGroup = email.closest(".input");

function renderFeedback({ state, message: text }) {
  const invalid = state === "error";

  email.setAttribute("aria-invalid", String(invalid));
  inputGroup.classList.toggle("has-error", invalid);
  message.dataset.state = state;
  message.textContent = text;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const result = validateEmail(email.value, email.validity.typeMismatch);
  renderFeedback(result);

  if (result.state === "error") {
    email.focus();
  }
});

email.addEventListener("input", () => {
  // Feedback belongs to the previous submission, not the edited value.
  renderFeedback({ state: "idle", message: "" });
});
