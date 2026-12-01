'use strict';
const form = document.querySelector('form');
const input = form.querySelector('input');
const submit = form.querySelector('button');
const errorText = form.querySelector('[role="alert"]');
const token = location.hash.slice(1);
input.maxLength = Curb.LIMITS.intent;

function send(payload) {
  return chrome.runtime.sendMessage({ type: 'INLINE_INTENT', token, ...payload });
}

async function init() {
  if (!token || window.top === window) return;
  try {
    const result = await send();
    if (!result?.data) return;
    input.value = result.data.draft;
    input.disabled = submit.disabled = false;
  } catch {
    errorText.textContent = 'Reload YouTube to enter your intent.';
  }
}

form.addEventListener('input', () => {
  input.setCustomValidity('');
  void send({ intent: input.value }).catch(() => {});
});
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (!event.isTrusted || submit.disabled) return;
  if (Curb.clean(input.value).length < 3) {
    input.setCustomValidity('Enter at least 3 characters.');
    input.reportValidity();
    return;
  }
  submit.disabled = true;
  errorText.textContent = '';
  try {
    const result = await send({ intent: input.value, submit: true });
    if (!result?.data?.saved) errorText.textContent = 'Could not save your intent. Try again.';
  } catch {
    errorText.textContent = 'Could not save your intent. Try again.';
  } finally {
    submit.disabled = false;
  }
});

void init();
