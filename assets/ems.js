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

// Restore browser behavior to the controls in the imported interactive examples.
(() => {
  const note = document.querySelector('.ems-note');
  if (!note) return;
  const departments = {
    IT: ['Developer', 'QA Engineer', 'Team Lead'],
    HR: ['HR Executive', 'Recruiter', 'HR Manager'],
    Finance: ['Accountant', 'Finance Analyst', 'Finance Manager'],
    Sales: ['Sales Executive', 'Sales Manager'],
    Operations: ['Associate', 'Operations Manager'],
  };
  const employmentTypes = ['Full-time', 'Part-time', 'Contract', 'Intern'];
  function options(select, values, placeholder) {
    select.replaceChildren(new Option(placeholder, ''), ...values.map(value => new Option(value, value)));
  }
  const selects = [];
  note.querySelectorAll('[data-d-component="select"]').forEach((wrapper, index) => {
    const trigger = wrapper.firstElementChild;
    const ids = trigger.getAttribute('aria-labelledby')?.split(' ') || [];
    const label = ids.length ? document.getElementById(ids[0])?.textContent.trim() : index === 6 ? 'Records per page' : 'Department';
    const previous = wrapper.textContent.trim();
    const select = document.createElement('select');
    select.className = 'ems-native-select';
    select.id = trigger.id;
    if (ids.length > 1) select.setAttribute('aria-labelledby', ids[0]);
    else select.setAttribute('aria-label', label || 'Department');
    select.dataset.field = label.replace(/\s*\*$/, '');
    const values = /Designation/.test(label) ? [] : /Employment/.test(label) ? employmentTypes : /Status/.test(label) ? ['Active', 'Inactive'] : /Records/.test(label) ? ['10', '25', '50'] : Object.keys(departments);
    options(select, values, /^(All|10)/.test(previous) ? (previous === '10' ? '10' : previous) : previous);
    if (previous === '10') {
      select.options[0].value = '10';
      select.options[1].remove();
    }
    select.disabled = /Designation/.test(label);
    wrapper.replaceChildren(select);
    selects.push(select);
  });
  const department = selects[0], designation = selects[1];
  department.addEventListener('change', () => {
    options(designation, departments[department.value] || [], 'Select designation');
    designation.disabled = !department.value;
  });
  note.querySelectorAll('[data-d-component="date-picker"]').forEach((wrapper, index) => {
    const trigger = wrapper.firstElementChild;
    const input = document.createElement('input');
    input.type = 'date'; input.id = trigger.id;
    input.setAttribute('aria-label', index === 0 ? 'Date of birth' : 'Joining date');
    input.dataset.dComponent = 'input';
    wrapper.replaceChildren(input);
  });
  note.querySelectorAll('[data-d-component="radio-group"]').forEach(group => {
    const radios = [...group.querySelectorAll('[role="radio"]')];
    group.removeAttribute('tabindex');
    function choose(selected) {
      radios.forEach(radio => {
        radio.replaceChildren();
        radio.setAttribute('aria-checked', String(radio === selected));
        radio.dataset.state = radio === selected ? 'checked' : 'unchecked';
        radio.tabIndex = radio === selected ? 0 : -1;
      });
    }
    radios.forEach((radio, index) => {
      radio.addEventListener('click', () => choose(radio));
      radio.addEventListener('keydown', event => {
        if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
        event.preventDefault();
        const next = radios[(index + (['ArrowRight', 'ArrowDown'].includes(event.key) ? 1 : radios.length - 1)) % radios.length];
        choose(next); next.focus();
      });
    });
    const checked = radios.find(radio => radio.getAttribute('aria-checked') === 'true');
    if (checked) choose(checked); else radios[0].tabIndex = 0;
  });
  note.querySelectorAll('[role="checkbox"]').forEach(button => {
    button.addEventListener('click', () => {
      const checked = button.getAttribute('aria-checked') !== 'true';
      button.setAttribute('aria-checked', String(checked));
      button.dataset.state = checked ? 'checked' : 'unchecked';
      button.replaceChildren(document.createTextNode(checked ? '✓' : ''));
      const tracker = button.closest('.ems-backlog');
      if (tracker) {
        const completed = tracker.querySelectorAll('[role="checkbox"][aria-checked="true"]').length;
        tracker.querySelector(':scope > [data-d-component="row"] > [data-d-component="caption"]').textContent = `${completed} / 37 completed`;
        tracker.querySelector(':scope > h1').textContent = `${Math.round(completed / 37 * 100)}%`;
      }
    });
  });
  const formCard = department.closest('[data-d-component="card"]');
  const initialValues = [...formCard.querySelectorAll('input,textarea,select')].map(input => [input, input.value]);
  const initialChecks = [...formCard.querySelectorAll('[role="checkbox"]')].map(button => [button, button.getAttribute('aria-checked')]);
  function resetForm() {
    initialValues.forEach(([input, value]) => { input.value = value; });
    department.dispatchEvent(new Event('change'));
    initialChecks.forEach(([button, checked]) => { button.setAttribute('aria-checked', checked); button.dataset.state = checked === 'true' ? 'checked' : 'unchecked'; button.textContent = checked === 'true' ? '✓' : ''; });
    formCard.querySelectorAll('[data-d-component="radio-group"]').forEach(group => {
      group.querySelectorAll('[role="radio"]').forEach((radio, index) => {
        const checked = radio.value === 'Active';
        radio.setAttribute('aria-checked', String(checked));
        radio.dataset.state = checked ? 'checked' : 'unchecked';
        radio.tabIndex = checked || index === 0 ? 0 : -1;
      });
    });
  }
  function feedback(card, message) {
    let status = card.querySelector('.ems-example-status');
    if (!status) {
      status = document.createElement('p'); status.className = 'ems-example-status'; status.setAttribute('role', 'status'); card.append(status);
    }
    status.textContent = message;
  }
  note.querySelectorAll('[data-d-component="button"]').forEach(button => {
    const text = button.textContent.trim();
    const card = button.closest('[data-d-component="card"]');
    if (['Reset', 'Cancel', 'Save Employee', 'Login'].includes(text)) {
      button.disabled = false; button.removeAttribute('aria-disabled'); button.removeAttribute('data-disabled'); button.tabIndex = 0;
    }
    button.closest('[data-d-component="row"]')?.classList.add('ems-action-row');
    if (text === 'Reset' || (text === 'Cancel' && card === formCard)) button.addEventListener('click', () => { resetForm(); feedback(card, 'Form cleared.'); });
    if (text === 'Save Employee') button.addEventListener('click', () => {
      const fields = [...card.querySelectorAll('input:not(:disabled),textarea,select')].filter(field => {
        const labelId = field.getAttribute('aria-labelledby')?.split(' ')[0];
        const label = labelId && document.getElementById(labelId);
        return field.type === 'date' || label?.textContent.includes('*');
      });
      const empty = fields.find(field => !field.value.trim());
      const gender = card.querySelector('[data-d-component="radio-group"] [aria-checked="true"]');
      if (empty || !gender) { feedback(card, 'Complete the employee fields and select a gender to preview saving.'); empty?.focus(); return; }
      feedback(card, 'Employee details are ready. This SRS preview does not save to a database.');
    });
    if (text === 'Login') button.addEventListener('click', () => {
      const inputs = [...card.querySelectorAll('input')];
      feedback(card, inputs.every(input => input.value.trim()) ? 'Login preview complete. Authentication is not connected in this SRS example.' : 'Enter your email address and password.');
    });
    if (!text && card?.querySelector('input[type="password"]')) {
      button.setAttribute('aria-label', 'Show password');
      button.addEventListener('click', () => {
        const input = card.querySelector('input[type="password"],input[data-ems-password]');
        input.dataset.emsPassword = ''; input.type = input.type === 'password' ? 'text' : 'password';
        button.setAttribute('aria-label', input.type === 'password' ? 'Show password' : 'Hide password');
      });
      button.parentElement.classList.add('ems-password-field');
    }
  });
  // Keep the example directory filters local to their own sample table.
  note.querySelectorAll('[data-d-component="card"]').forEach(card => {
    const table = card.querySelector('table');
    const filters = [...card.querySelectorAll('select')];
    if (!table || !filters.length) return;
    const rows = [...table.querySelectorAll('tbody tr')].slice(1);
    const header = [...table.querySelector('tr').children].map(cell => cell.textContent.trim());
    const search = card.querySelector('input:not([type="hidden"])');
    function apply() {
      for (const row of rows) {
        const text = row.textContent.toLowerCase();
        row.toggleAttribute('data-ems-filter-hidden', filters.some(filter => {
          const column = header.indexOf(filter.dataset.field);
          return filter.value && column >= 0 && row.children[column].textContent.trim() !== filter.value;
        }) || !!(search?.value && !text.includes(search.value.toLowerCase())));
      }
      const count = rows.filter(row => !row.hasAttribute('data-ems-filter-hidden')).length;
      const caption = [...card.querySelectorAll('[data-d-component="caption"]')].find(el => /^\d+ of \d+ sample employees$/.test(el.textContent));
      if (caption) caption.textContent = `${count} of ${rows.length} sample employees`;
    }
    filters.forEach(filter => filter.addEventListener('change', apply));
    search?.addEventListener('input', apply);
    [...card.querySelectorAll('button')].find(button => button.textContent.trim() === 'Clear Filters')?.addEventListener('click', () => {
      filters.forEach(filter => { filter.selectedIndex = 0; }); if (search) search.value = ''; apply();
    });
  });
})();
