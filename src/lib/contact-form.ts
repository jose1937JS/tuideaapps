export interface ValidationMessages {
  nameRequired: string;
  emailRequired: string;
  emailInvalid: string;
  appTypeRequired: string;
  targetAudienceRequired: string;
  monetizationRequired: string;
  messageRequired: string;
  messageTooShort: string;
}

/**
 * Extracts validation messages from form data attributes (i18n)
 */
export function getValidationMessages(form: HTMLFormElement): ValidationMessages {
  return {
    nameRequired:           form.dataset.valNameRequired          ?? 'Name is required.',
    emailRequired:          form.dataset.valEmailRequired         ?? 'Email is required.',
    emailInvalid:           form.dataset.valEmailInvalid          ?? 'Invalid email.',
    appTypeRequired:        form.dataset.valAppTypeRequired       ?? 'Project type is required.',
    targetAudienceRequired: form.dataset.valTargetRequired        ?? 'Target audience is required.',
    monetizationRequired:   form.dataset.valMonetizationRequired  ?? 'Monetization is required.',
    messageRequired:        form.dataset.valMessageRequired       ?? 'Message is required.',
    messageTooShort:        form.dataset.valMessageTooShort       ?? 'Message is too short.',
  };
}

/**
 * Sets validation error message and ARIA invalid state for a named field
 */
export function setFieldError(name: string, msg: string, form: HTMLFormElement): void {
  const input = form.querySelector(`[name="${name}"]`) as HTMLElement | null;
  if (!input) return;
  let errorEl = input.parentElement?.querySelector('[role="alert"]') as HTMLElement | null;
  if (!errorEl) {
    errorEl = document.createElement('p');
    errorEl.setAttribute('role', 'alert');
    errorEl.className = 'text-xs text-destructive mt-1';
    input.parentElement?.appendChild(errorEl);
  }
  errorEl.textContent = msg;
  errorEl.classList.remove('hidden');
  input.setAttribute('aria-invalid', 'true');
}

/**
 * Displays error message on an element with a specific ID
 */
export function showErrorById(id: string, msg: string): void {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
}

/**
 * Clears all error alerts and ARIA invalid states in the form
 */
export function clearErrors(form: HTMLFormElement): void {
  form.querySelectorAll('[role="alert"]').forEach((el) => {
    (el as HTMLElement).textContent = '';
    (el as HTMLElement).classList.add('hidden');
  });
  form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
}

/**
 * Displays form submission feedback message (success or error)
 */
export function showMessage(el: HTMLElement, text: string, type: 'success' | 'error'): void {
  el.textContent = text;
  el.className   = type === 'success' ? 'text-sm text-success-strong' : 'text-sm text-destructive';
  el.classList.remove('hidden');
}
