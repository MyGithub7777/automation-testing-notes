(() => {
  const control = document.querySelector('.ems-note [data-d-component="segmented-control"]');
  if (!control) return;
  const card = control.closest('[data-d-component="card"]');
  card.classList.add('ems-backlog');
  const buttons = [...control.querySelectorAll('[data-d-component="segmented-control-option"]')];
  const rows = [...card.children].filter(el => el.matches('[data-d-component="row"]') && /^P[012]$/.test(el.lastElementChild?.textContent.trim()));
  rows.forEach(row => row.classList.add('ems-backlog-row'));
  const groups = [];
  let group;
  for (let el = control.nextElementSibling; el; el = el.nextElementSibling) {
    if (/^Sprint\s+\d+$/.test(el.textContent.trim())) {
      group = { heading: el, rows: [] }; groups.push(group);
    } else if (rows.includes(el) && group) group.rows.push(el);
  }
  const status = document.createElement('p');
  status.className = 'ems-filter-status';
  status.setAttribute('role', 'status');
  control.after(status);
  const setHidden = (el, hidden) => el.toggleAttribute('data-ems-filter-hidden', hidden);
  function select(button) {
    const priority = button.getAttribute('aria-label');
    for (const candidate of buttons) {
      const selected = candidate === button;
      candidate.setAttribute('aria-checked', String(selected));
      candidate.dataset.state = selected ? 'on' : 'off';
      candidate.tabIndex = selected ? 0 : -1;
    }
    for (const row of rows) setHidden(row, priority !== 'All' && row.lastElementChild.textContent.trim() !== priority);
    for (const section of groups) setHidden(section.heading, section.rows.every(row => row.hasAttribute('data-ems-filter-hidden')));
    const count = rows.filter(row => !row.hasAttribute('data-ems-filter-hidden')).length;
    status.textContent = `Showing ${count} of ${rows.length} backlog items${priority === 'All' ? '' : ` · ${priority}`}`;
  }
  control.querySelector('[role="radiogroup"]').setAttribute('aria-label', 'Filter backlog by priority');
  buttons.forEach((button, index) => {
    button.addEventListener('click', () => select(button));
    button.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % buttons.length;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index + buttons.length - 1) % buttons.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = buttons.length - 1;
      if (next === undefined) return;
      event.preventDefault(); buttons[next].focus(); select(buttons[next]);
    });
  });
  select(buttons.find(button => button.getAttribute('aria-checked') === 'true') || buttons[0]);
})();
