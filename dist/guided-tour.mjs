// A separate demo document keeps the visitor's current search and workspace intact.
export function mountTour(button){
  let dialog,frame,step=0,active,selectedPlot;
  const steps=[
    ['Find a village','Select Anandapur Sample or choose Next to use this fictional village.','#village-finder'],
    ['Review the names','Review Odia spellings for Asha Jena and Gopal Yena. Next searches the sample records.','#home-name-review'],
    ['Check the matches','Compare plot and khata numbers, then open the matches on the map.','#home-search-results'],
    ['Inspect the map','Select a plot to see its khata in Plot Info.','#workspace-sheet'],
    ['Download a sample RoR','Choose one or both khatas. The PDF includes front and back pages for each.','#ror-selection']
  ];
  function isolate(target){
    const doc=frame.contentDocument;
    doc.querySelectorAll('[data-tour-inert]').forEach(el=>{el.inert=false;el.removeAttribute('data-tour-inert');});
    active?.classList.remove('tour-target');
    active=target;
    if(!active)return;
    active.classList.add('tour-target');
    for(let el=target;el&&el!==doc.body;el=el.parentElement){
      for(const sib of el.parentElement.children)if(sib!==el&&!sib.inert){sib.inert=true;sib.dataset.tourInert='';}
    }
    frame.contentWindow.scrollTo({top:0,behavior:'instant'});
  }
  function display(){
    const [title,help,selector]=steps[step],doc=frame.contentDocument;
    const get=selector=>doc.querySelector(selector);
    isolate(null);
    // Use the same search, plot highlights and holding selection as the standalone demo.
    if(step<=2 || (step===3 && !get('#workspace-sheet'))){
      if(!get('#home-search-form'))get('[data-view="overview"]').click();
      if(step===0)get('#demo-place').click();
      if(step===1 && !get('#home-name-review [data-spelling]'))get('#demo-names').click();
      if(step>=2 && !get('[data-result-map]'))get('#home-search-form').requestSubmit();
      if(step===3)get('[data-result-map]')?.click();
    }
    if(step===3 && selectedPlot)get('[data-demo-plot="'+CSS.escape(selectedPlot)+'"]')?.click();
    if(step===4 && !get('#ror-selection')){
      (get('[data-demo-ror]') || get('[data-view="ror"]')).click();
    }
    isolate(get(selector));
    dialog.querySelector('h2').textContent=title;
    const noHits=step===2 && !get('[data-result-map]');
    dialog.querySelector('p').textContent=(step+1)+' of '+steps.length+' · '+
      (noHits?'Go back and select the Odia spellings for the sample names. Use Select all to try both.':help);
    dialog.querySelector('[data-next]').disabled=noHits;
    dialog.querySelector('[data-back]').disabled=step===0;
    dialog.querySelector('[data-next]').textContent=step===steps.length-1?'Finish':'Next';
  }
  button.onclick=()=>{
    if(dialog?.open)return;
    step=0;selectedPlot=undefined;dialog=document.createElement('dialog');dialog.className='tour-dialog';dialog.setAttribute('aria-labelledby','tour-title');
    dialog.innerHTML='<div class="tour-bar"><div><h2 id="tour-title">Guided family search</h2><p aria-live="polite">Loading the fictional workspace…</p></div><div class="actions"><button class="button secondary" data-back disabled>Back</button><button class="button primary" data-next disabled>Next</button><button class="button secondary" data-end>End tour</button></div></div><iframe title="Interactive fictional land records"></iframe>';
    frame=dialog.querySelector('iframe');document.body.append(dialog);dialog.showModal();
    dialog.onclose=()=>{dialog.remove();active=undefined;button.focus();};
    dialog.querySelector('[data-end]').onclick=()=>dialog.close();
    dialog.querySelector('[data-back]').onclick=()=>{step--;display();};
    function advance(){
      if(step===steps.length-1){dialog.close();return;}
      if(step===3)selectedPlot=active.querySelector('[data-demo-plot][aria-pressed=true]')?.dataset.demoPlot;
      step++;display();
    }
    dialog.querySelector('[data-next]').onclick=advance;
    frame.onload=()=>{
      const doc=frame.contentDocument;
      // Keep the result inside the tour instead of opening a second modal.
      doc.addEventListener('click',event=>{
        const plot=event.target.closest('[data-search-plot]');
        if(step!==2 || !plot)return;
        event.stopPropagation();
        selectedPlot=plot.textContent.trim();
        advance();
      },true);
      doc.addEventListener('click',event=>{
        if((step===2 && event.target.closest('[data-result-map]')) ||
           (step===3 && event.target.closest('[data-demo-ror]'))){
          advance();
        }
      });
      doc.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();dialog.close();}});
      const prepare=()=>{
        if(!dialog.open||!doc.querySelector('#demo-place'))return false;
        display();dialog.querySelector('[data-next]').disabled=false;return true;
      };
      if(!prepare()){const obs=new MutationObserver(()=>{if(prepare()||!dialog.open)obs.disconnect();});obs.observe(doc.body,{childList:true,subtree:true});}
    };
    frame.src=new URL('?demo=1&tour=1',location.href).href;
  };
}

