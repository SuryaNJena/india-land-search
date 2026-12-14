import {stateSources} from './state-sources.mjs';
import {geographyKey} from './state-geography.mjs';
import {villageSpelling,villageSpellingScore} from './village-matching.mjs';

// District identifiers from the NWDP reference release mapped to the public cadastral directory.
const cgDistricts={
  374:'45',375:'40',376:'61',377:'59',378:'43',379:'54',380:'56',381:'60',
  382:'57',383:'55',384:'53',385:'58',386:'41',387:'44',388:'42',389:'39',
  636:'47',637:'46',642:'48',643:'49',644:'50',645:'51',646:'62',647:'63',
  648:'64',649:'65',650:'52',734:'66'
};
const cgVillages={
  '434821':{district:'41',name:'Tangarghat',levels:['41','08','03','289']},
  '439781':{district:'57',name:'Adhchara',levels:['57','08','01','028']}
};
const cgDistrictNames={
  bastar:'45',bilaspur:'40',dantewada:'61',dhamtari:'59',durg:'43',janjgirchampa:'54',
  jashpur:'56',kanker:'60',kabirdham:'57',korba:'55',korea:'53',mahasamund:'58',raigarh:'41',
  raipur:'44',rajnandgaon:'42',surguja:'39',bijapur:'47',narayanpur:'46',sukma:'48',
  kondagaon:'49',balodabazar:'50',gariyaband:'51',balod:'62',mungeli:'63',surajpur:'64',
  balrampur:'65',bemetara:'52',gaurellapendramarwahi:'66'
};

// Crosswalks from dated atlas district names to observed official menu values.
// NWDP district identifiers must never be submitted as cadastral identifiers.
const districts={
  'Uttar Pradesh':{
    agra:'146',aligarh:'143',ambedkarnagar:'178',amethi:'203',amroha:'137',auraiya:'162',ayodhya:'177',azamgarh:'191',
    baghpat:'139',bahraich:'180',ballia:'193',balrampur:'182',banda:'170',barabanki:'176',bareilly:'150',basti:'185',
    bhadohi:'198',bijnor:'134',budaun:'149',bulandshahr:'142',chandauli:'196',chitrakoot:'171',deoria:'190',etah:'201',
    etawah:'161',farrukhabad:'159',fatehpur:'172',firozabad:'147',gautambuddhanagar:'141',ghaziabad:'140',ghazipur:'195',
    gonda:'183',gorakhpur:'188',hamirpur:'168',hapur:'204',hardoi:'155',hathras:'144',jalaun:'165',jaunpur:'194',
    jhansi:'166',kannauj:'160',kanpurdehat:'163',kanpurnagar:'164',kasganj:'202',kaushambi:'174',kheri:'153',
    kushinagar:'189',lalitpur:'167',lucknow:'157',maharajganj:'187',mahoba:'169',mainpuri:'148',mathura:'145',mau:'192',
    meerut:'138',mirzapur:'199',moradabad:'135',muzaffarnagar:'133',pilibhit:'151',pratapgarh:'173',prayagraj:'175',
    raebareli:'158',rampur:'136',saharanpur:'132',sambhal:'205',santkabeernagar:'186',shahjahanpur:'152',shamli:'206',
    shravasti:'181',siddharthnagar:'184',sitapur:'154',sonbhadra:'200',sultanpur:'179',unnao:'156',varanasi:'197'
  },
  Maharashtra:{
    ahmednagar:'26',akola:'05',amravati:'07',aurangabad:'19',beed:'27',bhandara:'10',buldhana:'04',chandrapur:'13',
    dhule:'02',gadchiroli:'12',gondia:'11',hingoli:'16',jalgaon:'03',jalna:'18',kolhapur:'34',latur:'28',mumbai:'23',
    mumbaisuburban:'22',nagpur:'09',nanded:'15',nandurbar:'01',nashik:'20',osmanabad:'29',palghar:'36',parbhani:'17',
    pune:'25',raigad:'24',ratnagiri:'32',sangli:'35',satara:'31',sindhudurg:'33',solapur:'30',thane:'21',wardha:'08',
    washim:'06',yavatmal:'14'
  }
};
export async function findChildBranch(options,name,children,signal,childCode,review=[]){
  if(!name || !options.length || options.length>12)return;
  let found;
  for(const parent of options){
    signal?.throwIfAborted();
    const rows=await children(parent.code);
    if(!rows?.length)return;
    const matches=rows.filter(row=>matchOfficialLocation([row],childCode,name));
    if(!childCode && !matches.length){
      const suggestions=suggestOfficialLocations(rows,name);
      if(suggestions.length)review.push({...parent,label:parent.label+' · '+suggestions[0].label});
    }
    if(matches.length>1 || matches.length && found)return;
    if(matches.length)found=parent;
  }
  return found;
}

export function officialVillagePath(place) {
  const code=districts[place?.state]?.[geographyKey(place?.district)];
  if(code)return place.state==='Maharashtra'?['',code]:[code];
  if (place?.state!=='Chhattisgarh') return [];
  const district=place.districtCode?cgDistricts[place.districtCode]:cgDistrictNames[geographyKey(place.district)];
  const village=cgVillages[place.lgd??place.id];
  if (!district) return [];
  if (village?.district===district && geographyKey(village.name)===geographyKey(place.village)) return [...village.levels];
  return [district];
}

export function savedDirectoryCode(place,state,parents){
  const path=place?.officialPath;
  if(place?.state!==state || !Array.isArray(path) || path.length!==stateSources[state]?.levels?.length ||
    !path.every(code=>typeof code==='string' && /^[a-z0-9]{1,18}$/i.test(code)) ||
    !parents.every((code,i)=>path[i]===code))return;
  return path[parents.length];
}

const labels=item=>[item.label,...(item.aliases??[])].map(s=>s.replace(/\(\d+\)$/u,''));
const roman=s=>/^[a-z]+$/i.test(s);
export function matchOfficialLocation(options,code,label,transliterator=globalThis.Sanscript){
  if(code){
    const exact=options.filter(item=>item.code===code);
    return exact.length===1?exact[0]:undefined;
  }
  if(!label)return;
  const query=villageSpelling(label,transliterator);
  // Only equate different scripts, never merge two similar Latin spellings.
  const matches=options.filter(item=>labels(item).some(value=>{
    const candidate=villageSpelling(value,transliterator);
    return query.original && query.original===candidate.original ||
      Math.min(query.folded.length,candidate.folded.length)>=4 &&
      (query.folded===candidate.folded || query.alternate===candidate.folded || candidate.alternate===query.folded) &&
      roman(query.original)!==roman(candidate.original);
  }));
  return matches.length===1?matches[0]:undefined;
}

export function suggestOfficialLocations(options,label,transliterator=globalThis.Sanscript){
  const query=villageSpelling(label,transliterator);
  if(!query.original)return [];
  return options.map(item=>({item,score:Math.min(...labels(item).map(value=>villageSpellingScore(query,villageSpelling(value,transliterator))))}))
    .filter(result=>Number.isFinite(result.score)).sort((a,b)=>a.score-b.score).slice(0,5).map(result=>result.item);
}

// Search only menus already opened by this directory. Selections follow the
// same change handler as the native dropdown, including descendant resets.
export function mountDirectoryFilter(root,fields){
  const panel=document.createElement('details');
  panel.dataset.directoryFilter='';
  panel.innerHTML='<summary>Find in the official directory</summary><label class="label">Filter loaded choices<input type="search" maxlength="80" placeholder="English or local spelling"></label><div class="actions" role="status"></div>';
  root.after(panel);
  const input=panel.querySelector('input'), output=panel.querySelector('[role=status]');
  function reset(){input.value='';output.replaceChildren();}
  for(const {select} of fields)select.addEventListener('change',reset);
  input.oninput=()=>{
    output.replaceChildren();
    if(input.value.trim().length<2)return;
    for(const {select,label,menu} of fields){
      if(select.disabled || select.parentElement.hidden)continue;
      const options=menu?.()??Array.from(select.options).filter(o=>o.value).map(o=>({code:o.value,label:o.dataset.label||o.textContent}));
      for(const row of suggestOfficialLocations(options,input.value)){
        const button=document.createElement('button');
        button.type='button';button.className='button secondary';
        button.textContent=label+' · '+row.label+' ('+row.code+')';
        button.onclick=()=>{
          select.value=row.code;
          if(select.value)select.dispatchEvent(new Event('change',{bubbles:true}));
          select.focus();
        };
        output.append(button);
      }
    }
    if(!output.childElementCount)output.textContent='No close match in the loaded choices. Check the parent location.';
  };
  return reset;
}
