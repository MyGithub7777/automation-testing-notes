const root=document.querySelector('.git-workflow-note');
const text=n=>n.textContent.trim();
root.querySelectorAll('pre').forEach(pre=>{let box=pre.parentElement;while(box&&!box.querySelector('button'))box=box.parentElement;const button=box?.querySelector('button');button?.addEventListener('click',async()=>{await navigator.clipboard.writeText(pre.textContent);button.title='Copied';});});
const checks=[...root.querySelectorAll('[role="checkbox"]')];
const inputs=[...root.querySelectorAll('input[type="checkbox"]:not(:disabled)')];
const update=()=>{const count=inputs.filter(c=>c.checked).length;for(const n of root.querySelectorAll('p,span,h1')){if(/^\d+\s*\/\s*17$/.test(text(n)))n.textContent=`${count} / 17`;if(/^\d+\s*% completed$/.test(text(n)))n.textContent=`${Math.round(count/17*100)}% completed`;}};
inputs.forEach(c=>c.addEventListener('change',update));
checks.forEach(c=>{c.tabIndex=0;const toggle=()=>{const on=c.getAttribute('aria-checked')!=='true';c.setAttribute('aria-checked',String(on));c.style.outline=on?'3px solid #16a34a':'';};c.addEventListener('click',toggle);c.addEventListener('keydown',e=>{if(e.key===' '){e.preventDefault();toggle();}});});
for(const button of root.querySelectorAll('button')){
 if(text(button)==='Reset checklist')button.addEventListener('click',()=>{inputs.forEach(c=>c.checked=false);update();checks.forEach(c=>{c.setAttribute('aria-checked','false');c.style.outline='';});});
}
const questions=[...root.querySelectorAll('button[aria-labelledby]')].filter(b=>/^\d+\. What|^\d+\. (Can|Why)/.test(document.getElementById(b.getAttribute('aria-labelledby'))?.textContent.trim()||''));
const answers=questions.map(b=>{const press=b.closest('[data-d-component="pressable"]');let wrapper=press;while(wrapper&&!wrapper.nextElementSibling)wrapper=wrapper.parentElement;const answer=wrapper?.nextElementSibling;if(answer){b.setAttribute('aria-expanded','true');b.addEventListener('click',()=>{answer.hidden=!answer.hidden;b.setAttribute('aria-expanded',String(!answer.hidden));});}return answer;}).filter(Boolean);
const show=[...root.querySelectorAll('button')].find(b=>['Show all','Hide all'].includes(text(b)));
show?.addEventListener('click',()=>{const hide=answers.some(a=>!a.hidden);answers.forEach(a=>a.hidden=hide);show.textContent=hide?'Show all':'Hide all';});
