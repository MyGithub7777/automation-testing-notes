(() => {
  const note = document.querySelector('.playwright-ai-note');
  if (!note) return;
  const checks = [...note.querySelectorAll('[role="checkbox"]')];
  const reset = [...note.querySelectorAll('button')].find(b => b.textContent.trim() === 'Reset checklist');
  const card = reset?.parentElement;
  function update() {
    const count = checks.filter(b => b.getAttribute('aria-checked') === 'true').length;
    if (!card) return;
    card.querySelector('.p-149 strong').textContent = count;
    card.querySelector('.p-151 strong').textContent = Math.round(count / checks.length * 100);
    card.querySelector('.p-154').style.width = `${count / checks.length * 100}%`;
    const bar = card.querySelector('[role="progressbar"]');
    if (bar) bar.setAttribute('aria-valuenow', String(count / checks.length * 100));
  }
  function set(button, checked) {
    button.setAttribute('aria-checked', String(checked));
    button.dataset.state = checked ? 'checked' : 'unchecked';
  }
  checks.forEach(button => button.addEventListener('click', () => { set(button, button.getAttribute('aria-checked') !== 'true'); update(); }));
  reset?.addEventListener('click', () => { checks.forEach(b => set(b, false)); update(); });
  note.querySelectorAll('button').forEach(button => {
    if (button.textContent.trim() !== 'Copy prompt') return;
    button.addEventListener('click', async () => {
      const card = button.closest('[data-d-component="card"]') || button.parentElement;
      await navigator.clipboard.writeText(card.innerText.replace(/Copy prompt\s*$/, '').trim());
      const label = button.querySelector('span') || button;
      const old = label.textContent; label.textContent = 'Copied';
      setTimeout(() => { label.textContent = old; }, 1500);
    });
  });
  note.querySelectorAll('pre').forEach(pre => {
    const block = pre.closest('[data-d-component="code_block"]');
    const button = block?.querySelector('button[aria-label="Copy"]') || document.createElement('button');
    const toolbar = document.createElement('div');
    toolbar.className = 'code-toolbar';
    const language = document.createElement('span');
    language.textContent = block?.querySelector('.p-39')?.textContent.trim() || 'Code';
    toolbar.append(language, button);
    block?.querySelector('.p-38')?.remove();
    if (block) block.prepend(toolbar);
    else pre.before(toolbar);
    button.classList.add('code-copy-button');
    button.setAttribute('aria-label', 'Copy code');
    button.type = 'button'; button.textContent = 'Copy code';
    button.addEventListener('click', async () => {
      await navigator.clipboard.writeText(pre.textContent);
      button.textContent = 'Copied';
      setTimeout(() => { button.textContent = 'Copy code'; }, 1500);
    });
  });
})();
