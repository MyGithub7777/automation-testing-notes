const note = document.querySelector('.jenkins-playwright-note');
note?.querySelectorAll('pre').forEach(pre => {
  let box = pre.parentElement;
  while (box && !box.querySelector('button')) box = box.parentElement;
  const button = box?.querySelector('button');
  if (!button) return;
  button.dataset.noteCopy = '';
  button.title = 'Copy code';
  button.setAttribute('aria-label', 'Copy code');
  const icon = button.querySelector('svg');
  if (icon) icon.innerHTML = '<path d="M6 3h7v9H6zM3 6v8h7" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>';
  let reset;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(pre.textContent);
      button.dataset.codeCopyState = 'copied';
      button.title = 'Copied';
      button.setAttribute('aria-label', 'Copied');
      clearTimeout(reset);
      reset = setTimeout(() => {
        button.dataset.codeCopyState = 'idle';
        button.title = 'Copy code';
        button.setAttribute('aria-label', 'Copy code');
      }, 1500);
    } catch {
      button.title = 'Copy failed. Select and copy the code manually.';
    }
  });
});
