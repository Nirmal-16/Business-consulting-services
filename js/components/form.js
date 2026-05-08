import { validateContactForm } from "../utils/validator.js";
import { qs, qsa } from "../utils/helper.js";

export function initContactForm() {
  const form = qs("#contact-form");
  const successMessage = qs("#form-success");

  if (!form || !successMessage) {
    return;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const result = validateContactForm(form);

    renderErrors(form, result.errors);

    if (!result.isValid) {
      const firstInvalidField = qs(".form-field.has-error input, .form-field.has-error select, .form-field.has-error textarea", form);
      firstInvalidField?.focus();
      return;
    }

    form.reset();
    successMessage.hidden = false;
    successMessage.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  qsa("input, select, textarea", form).forEach((field) => {
    field.addEventListener("input", () => clearFieldError(field));
    field.addEventListener("change", () => clearFieldError(field));
  });
}

function renderErrors(form, errors) {
  qsa(".form-field", form).forEach((field) => {
    const control = qs("input, select, textarea", field);
    const error = qs(".field-error", field);
    const message = errors[control.name] || "";

    field.classList.toggle("has-error", Boolean(message));
    control.setAttribute("aria-invalid", String(Boolean(message)));

    if (error) {
      error.textContent = message;
    }
  });
}

function clearFieldError(control) {
  const field = control.closest(".form-field");
  const error = field?.querySelector(".field-error");

  field?.classList.remove("has-error");
  control.setAttribute("aria-invalid", "false");

  if (error) {
    error.textContent = "";
  }
}
