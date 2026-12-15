(() => {
  const form = document.querySelector('.application-form');
  const receipt = document.getElementById('application-receipt');
  const submit = form.querySelector('button[type="submit"]');
  const error = form.querySelector('.application-error');
  const sourceDialog = form.closest('dialog');
  const submitLabel = submit.textContent;

  receipt.querySelector('.application-close').addEventListener('click', () => receipt.close());

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled) return;

    error.hidden = true;
    error.textContent = '';
    submit.disabled = true;
    submit.textContent = 'Отправляем…';

    try {
      const response = await fetch(form.action, {
        method: form.method.toUpperCase(),
        headers: {Accept: 'application/json'},
        body: new FormData(form)
      });
      if (!response.ok) throw new Error('Form submission failed');
    } catch {
      error.hidden = false;
      error.textContent = 'Не удалось отправить заявку. Попробуйте ещё раз или напишите нам в Telegram.';
      return;
    } finally {
      submit.disabled = false;
      submit.textContent = submitLabel;
    }

    form.reset();
    sourceDialog?.close();
    receipt.showModal();
  });
})();
