(() => {
  const note = document.querySelector('.retrieval-note');
  if (!note) return;
  const { templates, docs, questions } = window.CONTEXT_RETRIEVAL;
  const fragment = html => {
    const template = document.createElement('template');
    template.innerHTML = html;
    return template.content.firstElementChild;
  };
  const status = document.createElement('span');
  status.dataset.liveStatus = '';
  status.setAttribute('role','status');
  note.append(status);
  // Use the same word filters, related terms, scoring, and ordering as the source.
  const input = note.querySelector('input');
  const search = input.closest('[data-d-component=card]');
  search.dataset.search = '';
  const label = search.querySelector('label');
  label.htmlFor = input.id;
  const modes = [...search.querySelectorAll('[role=radio]')];
  const resultRow = [...search.children].find(e => e.getAttribute('data-d-component') === 'row');
  const count = resultRow.querySelector('[data-d-component=caption]');
  const caption = search.lastElementChild;
  const initialCards = [...search.children].filter(e => e.getAttribute('data-d-component') === 'box');
  const paymentCard = fragment(templates.payment);
  const resultTemplates = new Map([...initialCards, ...paymentCard.querySelectorAll(':scope > [data-d-component=box]')].map(e => [e.querySelector('strong').textContent,e.cloneNode(true)]));
  const empty = fragment(templates.empty).querySelector(':scope > [data-d-component=box]');
  let mode = 'semantic';
  const renderSearch = () => {
    let sibling = resultRow.nextElementSibling;
    while (sibling && sibling !== caption) { const next = sibling.nextElementSibling; sibling.remove(); sibling = next; }
    const query = input.value.toLowerCase();
    const words = query.split(/\W+/).filter(word => word.length > 2 && !['the','and','can','how','what','are','when','does'].includes(word));
    const results = docs.map(doc => ({...doc,score:mode === 'keyword' ? words.filter(word => doc.text.toLowerCase().split(/\W+/).includes(word)).length : doc.terms.filter(term => query.includes(term)).length})).filter(doc => doc.score > 0).sort((a,b) => b.score-a.score);
    count.textContent = `${results.length} documents`;
    if (results.length) results.forEach(doc => caption.before(resultTemplates.get(doc.id).cloneNode(true)));
    else caption.before(empty.cloneNode(true));
    modes.forEach((button,i) => {const selected = (i === 0 ? 'keyword' : 'semantic') === mode;button.setAttribute('aria-checked',String(selected));button.dataset.state = selected ? 'on' : 'off';button.tabIndex = selected ? 0 : -1;});
    status.textContent = `${results.length} documents`;
  };
  input.addEventListener('input',renderSearch);
  modes.forEach((button,i) => {
    const select = index => {mode = index === 0 ? 'keyword' : 'semantic';renderSearch();};
    button.addEventListener('click',() => select(i));
    button.addEventListener('keydown',event => {if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)){event.preventDefault();select(1-i);modes[1-i].focus();}});
  });
  renderSearch();
  const checks = [...note.querySelectorAll('[role=checkbox]')];
  const checklist = checks[0].closest('[data-d-component=card]');
  const checkCount = checklist.querySelector('[data-d-component=caption]');
  const progress = checklist.children[1];
  progress.dataset.checkProgress = '';
  progress.firstElementChild.dataset.checkFill = '';
  progress.setAttribute('role','progressbar');
  progress.setAttribute('aria-label','Practical checklist completion');
  progress.setAttribute('aria-valuemin','0');progress.setAttribute('aria-valuemax',String(checks.length));
  const checkedIcon = fragment(templates.checklist).querySelector('[role=checkbox][aria-checked=true]').innerHTML;
  const updateChecklist = () => {
    const completed = checks.filter(button => button.getAttribute('aria-checked') === 'true').length;
    checkCount.textContent = `${completed} of ${checks.length} completed`;
    progress.firstElementChild.style.width = `${completed/checks.length*100}%`;
    progress.setAttribute('aria-valuenow',String(completed));
    checks.forEach(button => {const selected = button.getAttribute('aria-checked') === 'true';button.dataset.state = selected ? 'checked' : 'unchecked';button.innerHTML = selected ? checkedIcon : '';});
  };
  checks.forEach(button => {
    const label = checklist.querySelector(`label[for="${button.id}"]`);
    label.id = button.id + '-label';button.setAttribute('aria-labelledby',label.id);
    button.addEventListener('click',() => {button.setAttribute('aria-checked',String(button.getAttribute('aria-checked') !== 'true'));updateChecklist();});
  });
  [...checklist.querySelectorAll('button')].find(e => e.textContent.trim() === 'Reset checklist').addEventListener('click',() => {checks.forEach(button => button.setAttribute('aria-checked','false'));updateChecklist();});
  updateChecklist();
  const retry = [...note.querySelectorAll('button')].find(e => e.textContent.trim() === 'Retry quiz');
  const quiz = retry.closest('[data-d-component=card]');
  const quizCount = quiz.querySelector('[data-d-component=caption]');
  const originals = [...quiz.children].filter(e => e.getAttribute('data-d-component') === 'box').map(e => e.outerHTML);
  const completion = fragment(templates.complete);
  const scoreTemplate = [...completion.children].find(e => /^H[1-3]$/.test(e.tagName));
  const scoreLabelTemplate = scoreTemplate.nextElementSibling;
  let answers = {};
  const updateScore = () => {
    const answered = Object.keys(answers).length;
    quizCount.textContent = `${answered}/${questions.length} answered`;
    quiz.querySelectorAll('[data-final-score]').forEach(e => e.remove());
    if (answered === questions.length) {
      const score = scoreTemplate.cloneNode(true), label = scoreLabelTemplate.cloneNode(true);
      score.dataset.finalScore = '';label.dataset.finalScore = '';
      score.textContent = `${questions.filter((question,i) => answers[i] === question.a).length} / ${questions.length}`;
      retry.before(score,label);
    }
  };
  function bindQuestion(element,i) {
    const buttons = [...element.querySelectorAll('button')];
    buttons.forEach((button,j) => {
      button.setAttribute('aria-pressed',String(answers[i] === j));
      button.addEventListener('click',() => {
        answers[i] = j;
        const next = fragment(templates.questions[i][j]);
        element.replaceWith(next);bindQuestion(next,i);
        next.querySelectorAll('button')[j].focus();updateScore();
        status.textContent = next.lastElementChild.textContent;
      });
    });
  }
  [...quiz.children].filter(e => e.getAttribute('data-d-component') === 'box').forEach(bindQuestion);
  retry.addEventListener('click',() => {
    answers = {};
    [...quiz.children].filter(e => e.getAttribute('data-d-component') === 'box').forEach((element,i) => {const next = fragment(originals[i]);element.replaceWith(next);bindQuestion(next,i);});
    updateScore();status.textContent = '0/6 answered';
  });
  updateScore();
})();
