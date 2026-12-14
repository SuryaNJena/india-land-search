import {loadBhulekhLocations,requestBhulekh} from './odisha-live-search.mjs';
import {mountDirectoryFilter} from './state-map-location.mjs';
import {odiaDirectoryText} from './village-matching.mjs';
import {lookupPlace,rememberPlace,selectedPlaces,odishaDistrictCode} from './shared-villages.mjs';

const fields = ['district','tehsil','village'];
const labels = {district:'District',tehsil:'Tehsil',village:'Village'};
const script = /[\u0b01-\u0b7f]/u;
const readable = label => {
  if (!globalThis.Sanscript || !script.test(label)) return label;
  const latin = globalThis.Sanscript.t(odiaDirectoryText(label),'oriya','iso').normalize('NFD').replace(/\p{M}/gu,'').replace(/[:\u00b7]/g,'');
  return `${label} · ${latin}`;
};
export function mountOdishaScope(root,escape,onEdit,onConfirm) {
  const branch={};
  let pending;
  root.innerHTML=`<summary>Browse the official Bhulekh directory</summary><div class="search-fields">${fields.map((field,i)=>`<label class="label">${labels[field]}<select id="directory-${field}" ${i?'disabled':''}><option value="">Choose ${labels[field].toLowerCase()}</option></select></label>`).join('')}</div><div class="actions"><button class="button secondary" type="button" id="add-live-village" disabled>Add village</button><button class="plain-link" type="button" id="retry-place-list" hidden>Retry loading locations</button></div><p role="status" id="directory-status" class="muted"></p><div id="picked-villages"></div>`;
  const select = field=>root.querySelector(`#directory-${field}`);
  const resetFilter=mountDirectoryFilter(root.querySelector('.search-fields'),
    fields.map(field=>({label:labels[field],select:select(field)})));
  const status=root.querySelector('#directory-status');
  const add=root.querySelector('#add-live-village');
  const retry=root.querySelector('#retry-place-list');
  const option = field=>{
    const choice=select(field).selectedOptions[0];
    return choice?.value?{code:choice.value,label:choice.dataset.label}:null;
  };

  async function load(field,selection) {
    const index=fields.indexOf(field);
    const key=fields.slice(0,index).map(field=>branch[field].code).join('-');
    pending?.abort();
    const abort=new AbortController();
    pending=abort;
    retry.hidden=true;
    status.textContent=`Loading ${labels[field].toLowerCase()} choices…`;
    try {
      const choices=await loadBhulekhLocations(key,abort.signal);
      if (abort.signal.aborted || !root.isConnected) return;
      select(field).innerHTML=`<option value="">Choose ${labels[field].toLowerCase()}</option>${choices.map(({code,label})=>`<option value="${escape(code)}" data-label="${escape(label)}">${escape(readable(label))} (${escape(code)})</option>`).join('')}`;
      select(field).disabled=false;
      const code=selection?.[field+'Code'];
      if(code && !choices.some(item=>item.code===code)){
        root.open=true;
        status.textContent='The selected '+field+' is missing from the current Bhulekh menu. Review the location.';
        return;
      }
      if(code){
        select(field).value=code;
        branch[field]=option(field);
        if(fields[index+1])return load(fields[index+1],selection);
        add.disabled=true;
      }
      status.textContent=choices.length?'': 'Bhulekh returned no locations for this selection.';
    } catch(error) {
      if (abort.signal.aborted) return;
      status.textContent=error.message;
      retry.hidden=false; retry.onclick=()=>load(field,selection);
    } finally {
      if (pending===abort) pending=undefined;
    }
  }

  fields.forEach((field,i)=>{
    select(field).onchange=()=>{
      branch[field]=option(field);
      pending?.abort(); status.textContent=''; retry.hidden=true;
      for (const next of fields.slice(i+1)) {
        branch[next]=null;
        select(next).innerHTML=`<option value="">Choose ${labels[next].toLowerCase()}</option>`;
        select(next).disabled=true;
      }
      add.disabled=!branch.village;
      if (branch[field] && fields[i+1]) void load(fields[i+1]);
    };
  });
  function selectedVillage() {
    const parts=fields.map(field=>branch[field]);
    if (parts.some(value=>!value)) return;
    const [district,tehsil,village]=parts.map(item=>item.label);
    return {id:parts.map(item=>item.code).join('-'),district,tehsil,village};
  }
  add.onclick=()=>{
    const place=selectedVillage();
    if (!place) return;
    try {
      if(onConfirm?.(place.id))return;
      rememberPlace({...place,portalCode:place.id,state:'Odisha'});
      add.disabled=true;
      status.textContent=place.village+' added.';
      onEdit();
    }catch(error){status.textContent=error.message;}
  };
  root.ontoggle=()=>{if (root.open && select('district').options.length<=1 && !pending) void load('district');};
  return {
    prefill(place){
      resetFilter();
      pending?.abort();
      for(const field of fields){
        branch[field]=null;
        select(field).replaceChildren(new Option('Choose '+field,''));
        select(field).disabled=true;
      }
      add.disabled=true;status.textContent='';retry.hidden=true;
      if(place || root.open)void load('district',lookupPlace(place)??{districtCode:odishaDistrictCode(place?.district)});
    },
    focusLocation() {
      root.open=true;
      const next=select(fields.find(field=>!branch[field]) ?? 'village');
      (next.disabled ? root.querySelector('summary') : next).focus();
    },
    targets() {
      const picked=selectedPlaces().map(lookupPlace).filter(Boolean);
      return picked.length ? picked : selectedVillage() ? [selectedVillage()] : [];
    },
    tehsil() {
      const {district,tehsil}=branch;
      if (district && tehsil) return {id:district.code+'-'+tehsil.code,district:district.label,tehsil:tehsil.label};
    }
  };
}

export function mountTenantBrowser(root,places){
  root.innerHTML='<details class="live-location"><summary>Browse village tenants · Bhulekh</summary>'+
    '<div class="actions"><label class="label">Selected village<select></select></label>'+
    '<button class="button secondary" type="button" data-browse>Show tenants</button></div>'+
    '<p role="status">Choose a village to view 25 official entries at a time. A person can appear more than once.</p>'+
    '<div class="table-scroll"></div><div class="actions" hidden><button type="button" class="button secondary">Previous</button>'+
    '<button type="button" class="button secondary">Next</button></div></details>';
  const picker=root.querySelector('select'), status=root.querySelector('[role=status]');
  const list=root.querySelector('.table-scroll'),details=root.querySelector('details');
  const [show,previous,next]=root.querySelectorAll('button');
  picker.replaceChildren(...places.map(p=>new Option([p.village,p.tehsil,p.district].join(' · '),p.portalCode)));
  picker.selectedIndex=places.length-1;
  let pending,page=0;
  function clear(){
    pending?.abort();list.replaceChildren();previous.parentElement.hidden=true;
    status.textContent='';show.disabled=false;
  }
  async function browse(index){
    clear();const controller=pending=new AbortController();
    show.disabled=true;status.textContent='Loading tenant entries…';
    try{
      const data=await requestBhulekh('tenant-search',{location:picker.value,page:index},controller.signal);
      if(controller.signal.aborted || !details.isConnected)return;
      page=index;
      status.textContent=data.total?('Entries '+(page*25+1)+'–'+(page*25+data.entries.length)+' of '+data.total+' · Bhulekh'):'No tenant entries returned.';
      const table=document.createElement('table');
      table.innerHTML='<thead><tr><th>Tenant as recorded</th><th>Khata</th></tr></thead>';
      const body=table.createTBody();
      for(const entry of data.entries){
        const row=body.insertRow();
        row.insertCell().textContent=entry.tenant;
        row.insertCell().textContent=entry.khata||'—';
      }
      if(data.entries.length)list.append(table);
      previous.parentElement.hidden=data.total<=25;
      previous.disabled=page===0;next.disabled=(page+1)*25>=data.total;
    }catch(error){if(!controller.signal.aborted)status.textContent=error.message;}
    finally{if(pending===controller)show.disabled=false;}
  }
  picker.onchange=clear;details.ontoggle=()=>{if(!details.open)clear();};
  show.onclick=()=>browse(0);previous.onclick=()=>browse(page-1);next.onclick=()=>browse(page+1);
}
