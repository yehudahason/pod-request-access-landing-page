const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(value, typeMismatch = false) {
  const email = value.trim();

  if (!email) {
    return { state: "error", message: "Oops! Please add your email" };
  }

  if (typeMismatch || !EMAIL_PATTERN.test(email)) {
    return { state: "error", message: "Oops! Please check your email" };
  }

  return { state: "success", message: "Thanks! We'll be in touch soon." };
}
