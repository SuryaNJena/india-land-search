import {normalize} from './core.mjs';
import {odiaDirectoryText,villageSpelling,villageSpellingScore} from './village-matching.mjs';

const storageKey='india-land-search.selected-villages.v1';
const verified=/^[1-9]\d{0,2}-[1-9]\d{0,2}-[1-9]\d{0,4}$/;
const items=new Map();
export function placeKey(place){
  const state=place.state??'Odisha';
  const id=place.lgd || place.id || place.portalCode;
  if(state==='Odisha')return state+'/'+id;
  // Survey snapshots can repeat a reference ID across administrative areas.
  const locality=[place.district,place.tehsil,place.village].map(value=>encodeURIComponent(normalize(value??'')));
  return [state,...locality,id].join('/');
}
function compact(place) {
  const {id,lgd,village,local,aliases,tehsil,district,ri,state='Odisha',riCode,portalCode,districtCode,center,officialPath}=place;
  return {id,lgd,village,local,aliases,tehsil,district,ri,state,riCode,portalCode,districtCode,center,...(officialPath?{officialPath} : {})};
}
try {
  const current=localStorage.getItem(storageKey);
  const stored=JSON.parse(current??localStorage.getItem('landreview.odisha-villages'));
  if (Array.isArray(stored)) for(const place of stored.slice(0,20)){
    if (!place?.id || !place.village) continue;
    const p=compact({...place,portalCode:place.portalCode || ((!place.state || place.state==='Odisha') && verified.test(place.id)?place.id:undefined)});
    items.set(placeKey(p),p);
  }
} catch { /* This tab can still hold the current selection. */ }
export function selectedPlaces(){return [...items.values()];}
export function rememberPlace(place){
  const previous=selectedPlaces().find(p=>placeKey(p)===placeKey(place) || p.state===(place.state??'Odisha') && place.portalCode && p.portalCode===place.portalCode);
  if (!previous && items.size>=20) throw Error('Choose up to 20 villages at a time.');
  const p=compact({...previous,...place,...(previous?.lgd?{lgd:previous.lgd}:{})});
  if (previous) items.delete(placeKey(previous));
  items.set(placeKey(p),p);persist();return p;
}
export function forgetPlace(key){items.delete(key);persist();}
function persist(){try{localStorage.setItem(storageKey,JSON.stringify(selectedPlaces()));}catch{/* Current tab retains selections. */}}
export function lookupPlace(place){
  if (place?.state && place.state!=='Odisha' || !verified.test(place?.portalCode)) return;
  const [districtCode,tehsilCode,villageCode]=place.portalCode.split('-');
  return {...place,id:place.portalCode,districtCode,tehsilCode,villageCode};
}
const word=s=>normalize(s??'').normalize('NFKC').replace(/[\s.()’'_-]/gu,'');
function latin(s){
  if (/[\u0b01-\u0b7f]/u.test(s)) {
    if(!globalThis.Sanscript)return word(s);
    s=globalThis.Sanscript.t(odiaDirectoryText(s),'oriya','iso');
  }
  return word(s.normalize('NFD').replace(/\p{M}/gu,''));
}
// Names from the district polygons and the LGD snapshot, keyed by Bhulekh district.
const districts=[
  'Baleshwar Balasore','Balangir','Cuttack','Dhenkanal','Ganjam','Kalahandi','Kendujhar Keonjhar',
  'Koraput','Mayurbhanj','Kandhamal Kandhamala','Puri','Sambalpur','Sundargarh Sundaragada',
  'Anugul Angul Anugola','Bargarh Baragada','Bhadrak','Jagatsinghapur','Jajpur','Kendrapara',
  'Khordha','Nuapada','Nabarangpur','Subarnapur Sonepur','Gajapati','Malkangiri','Nayagarh Nayagada',
  'Rayagada','Boudh','Deogarh Debagada','Jharsuguda'
];
export function odishaDistrictCode(name){
  const index=districts.findIndex(group=>group.split(' ').some(alias=>word(alias)===word(name)));
  return index<0?'':String(index+1);
}
export function verifiedReference(place){
  if(place?.state==='Odisha' && place.id==='396406' && word(place.village)==='kapaleswar' &&
      word(place.district)==='kendrapara' && ['kendrapara','kendraparasadar'].includes(word(place.tehsil))){
    return {...place,portalCode:'19-3-79',riCode:'8',ri:'Garapur',local:'କପାଳେଶ୍ଵର'};
  }
  return place;
}
const knownAliases={cuttack:['କଟକ'],anugola:['Angul','ଅନୁଗୋଳ'],talacher:['ତାଳଚେର'],kendrapara:['କେନ୍ଦ୍ରାପଡ଼ା','କେନ୍ଦ୍ରାପଡା'],mahanga:['ମାହାଙ୍ଗା'],derabish:['Derabis','ଡେରାବିଶ']};
function rank(options,names){
  const keys=names.filter(Boolean).flatMap(n=>[n,...(knownAliases[word(n)]??[])]);
  const exact=options.filter(({label})=>keys.some(n=>word(n)===word(label) || latin(n)===latin(label)));
  if (exact.length) return {options:exact,exact:true};
  const spellings=keys.map(key=>villageSpelling(key));
  const ranked=options.map(option=>({option,score:Math.min(...spellings.map(key=>villageSpellingScore(key,villageSpelling(option.label))))}))
    .filter(item=>Number.isFinite(item.score)).sort((a,b)=>a.score-b.score);
  return {options:ranked.map(item=>item.option),exact:false};
}
export async function resolveVillage(place,load,signal){
  place=verifiedReference(place);
  if (lookupPlace(place))return {match:place};
  let branches=[{path:[],exact:true,labels:[]}];
  for(const names of [[place.district],[place.tehsil,place.tehsil?.replace(/\s+Sadar$/iu,'')],[place.village,place.local,...place.aliases??[]]]){
    const next=[];
    for(const branch of branches){
      signal?.throwIfAborted();
      const menu=await load(branch.path.join('-'),signal);
      const district=!branch.path.length && odishaDistrictCode(place.district);
      const known=district && menu.find(item=>item.code===district);
      const ranked=known?{options:[known],exact:true}:rank(menu,names);
      for(const option of ranked.options){
        next.push({path:[...branch.path,option.code],labels:[...branch.labels,option.label],exact:branch.exact&&ranked.exact&&ranked.options.length===1});
      }
    }
    if(next.length>20)return {candidates:[]};
    branches=next;
  }
  const candidates=branches.map(({path,labels})=>({...place,portalCode:path.join('-'),officialLabel:labels.join(' · ')}));
  return branches.length===1&&branches[0].exact ? {match:candidates[0]} : {candidates};
}
export async function resolveRI(place,load,signal,metadata){
  if (place.riCode)return place;
  const codes=lookupPlace(place);
  if(!codes)return;
  const prefix=codes.districtCode+'-'+codes.tehsilCode;
  if(metadata){
    const hints=await metadata(place.portalCode,signal);
    if(hints?.length===1){
      const [hint]=hints;
      const menu=await load(prefix+'-'+hint.code,signal);
      if(menu.some(v=>String(v.code)===codes.villageCode))return {...place,riCode:hint.code,ri:hint.label};
    }
  }
  const circles=await load(prefix,signal);
  if(circles.length>24)return;
  const found=[];
  for(const circle of circles){
    signal?.throwIfAborted();
    const villages=await load(prefix+'-'+circle.code,signal);
    if (villages.some(v=>String(v.code)===codes.villageCode)) found.push(circle);
  }
  if (found.length===1)return {...place,riCode:found[0].code,ri:found[0].label};
}


const termKey='india-land-search.map-terms';
export function setMapTerms(names){try{sessionStorage.setItem(termKey,JSON.stringify(names));}catch{/* Browser storage is optional. */}}
export function mapTerms(){try{return JSON.parse(sessionStorage.getItem(termKey))??[];}catch{return [];}}
