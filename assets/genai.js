(() => {
  const note=document.querySelector('.genai-note'); if(!note) return;
  const cards=[...note.querySelectorAll('[role=radiogroup]')];
  const answers=[1,0,2,0,1,1,2,0,1,1,2,0];
  const selections=[];
  const score=document.createElement('p'); score.setAttribute('role','status');
  cards.at(-1)?.after(score);
  cards.forEach((group,i)=>{
    group.setAttribute('aria-label',`Question ${i+1}`);
    const choices=[...group.querySelectorAll('input[type=radio]')];
    choices.forEach(r=>r.name=`ai-quiz-${i}`);
    const select=j=>{selections[i]=j;choices.forEach((r,k)=>{r.checked=k===j;r.tabIndex=k===j?0:-1;});score.textContent=`${selections.filter((v,k)=>v===answers[k]).length} / 12 correct · ${j===answers[i]?'Correct':'Review your answer'}`;};
    choices.forEach((r,j)=>{r.addEventListener('click',()=>select(j));r.addEventListener('keydown',e=>{if([' ','Enter','ArrowDown','ArrowRight','ArrowUp','ArrowLeft'].includes(e.key)){e.preventDefault();const next=e.key.startsWith('Arrow')?(j+(['ArrowUp','ArrowLeft'].includes(e.key)?-1:1)+choices.length)%choices.length:j;select(next);choices[next].focus();}});});
  });
  note.querySelectorAll('button').forEach(button=>{
    const label=button.textContent.trim()||button.getAttribute('aria-label')||'';
    if(label.startsWith('Copy')) button.addEventListener('click',async()=>{
      let container=button.parentElement;while(container!==note&&!container.querySelector('pre,p'))container=container.parentElement;
      const pre=container.querySelector('pre');
      const text=pre?.textContent||[...container.querySelectorAll('p')].at(-1)?.textContent||container.textContent.replace(label,'').trim();
      await navigator.clipboard.writeText(text);const before=button.textContent;button.textContent='Copied';setTimeout(()=>button.textContent=before,1200);
    });
    if(label.startsWith('Open ')) button.addEventListener('click',()=>button.parentElement.querySelector('img')?.click());
  });
  const nearestCard=e=>e.closest('[data-d-component=card]')||e.parentElement.parentElement;
  note.querySelectorAll('[data-d-component=slider]').forEach((slider,i)=>{
    const thumb=slider.querySelector('[role=slider]');if(!thumb)return;
    const input=document.createElement('input');input.type='range';input.min=thumb.getAttribute('aria-valuemin');input.max=thumb.getAttribute('aria-valuemax');input.step=i===2?'.1':'100';input.value=thumb.getAttribute('aria-valuenow');input.setAttribute('aria-label',['English words','Requirement document size','Temperature'][i]);
    const card=nearestCard(slider);slider.firstElementChild.hidden=true;thumb.removeAttribute('role');thumb.removeAttribute('tabindex');slider.prepend(input);
    const textNodes=[];const walker=document.createTreeWalker(card,NodeFilter.SHOW_TEXT);while(walker.nextNode())textNodes.push(walker.currentNode);
    const updates=i===0?{'1,000':v=>v.toLocaleString(),'1,333':v=>Math.round(v*4/3).toLocaleString()}:i===1?{'40,000':v=>v.toLocaleString(),'20,000':v=>(60000-v).toLocaleString()}:{'0.3':v=>v.toFixed(1)};
    const targets=textNodes.map(n=>({n,key:n.textContent.trim()})).filter(t=>updates[t.key]);
    if(i===1){const history=card.querySelector('.ai-1088');const target=targets.find(t=>t.n.parentElement===history);if(target)targets.splice(targets.indexOf(target),1);}
    input.addEventListener('input',()=>targets.forEach(({n,key})=>n.textContent=n.textContent.replace(n.textContent.trim(),updates[key](Number(input.value)))));
    if(i===2){const output=card.querySelector('ol');const label=card.querySelector('.ai-1231');const initial=[...output.querySelectorAll('li')].map(e=>e.textContent);input.addEventListener('input',()=>{const v=Number(input.value);const items=v<0.5?initial:v<1?['Valid and invalid credentials','Session expiration','Account lockout','Password visibility']:['Simultaneous login attempts','Network interruption','Unicode characters in credentials','Device time changes during authentication'];label.textContent=v<0.5?'Focused output':v<1?'Balanced output':'Exploratory output';output.replaceChildren(...items.map(text=>{const li=document.createElement('li');li.textContent=text;return li;}));});}
  });
  const reset=[...note.querySelectorAll('button')].find(b=>b.textContent.trim()==='Reset');
  const generate=[...note.querySelectorAll('button')].find(b=>b.textContent.trim()==='Generate next token');
  if(reset&&generate){const card=nearestCard(reset);const output=card.querySelector('.ai-768');const counter=card.querySelector('.ai-770');const words=output.textContent.match(/\w+|[^\w\s]/g);let step=words.length;
    reset.addEventListener('click',()=>{step=0;output.textContent='';counter.textContent=`0 / 12 tokens`;generate.disabled=false;generate.setAttribute('aria-disabled','false');});
    generate.addEventListener('click',()=>{step=Math.min(step+1,12);output.textContent=words.slice(0,step).join(' ').replace(/\s+([.,!?])/g,'$1');counter.textContent=`${step} / 12 tokens`;generate.disabled=step>=12;generate.setAttribute('aria-disabled',String(generate.disabled));});
  }
})();
