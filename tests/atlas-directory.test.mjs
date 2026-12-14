import assert from 'node:assert/strict';
import test from 'node:test';
import {createRequire} from 'node:module';
import {resolveVillage,resolveRI} from '../dist/shared-villages.mjs';
import {officialVillagePath,findChildBranch} from '../dist/state-map-location.mjs';
import {makeBhulekhReader,makeLandReviewWorker} from '../worker/odisha.mjs';

globalThis.Sanscript=createRequire(import.meta.url)('../dist/vendor/sanscript.js');
const kap={state:'Odisha',id:'396406',district:'Kendrapara',tehsil:'Kendrapara Sadar',village:'Kapaleswar'};
test('only the verified Kapaleswar gets its complete map path',async()=>{
  const empty=async()=>[];
  const {match}=await resolveVillage(kap,empty);
  assert.equal(match.portalCode,'19-3-79');
  assert.equal(match.riCode,'8');
  assert.equal((await resolveVillage({...kap,district:'Cuttack'},empty)).match,undefined);
  assert.equal((await resolveVillage({...kap,id:'397804'},empty)).match,undefined);
});
test('a survey qualifier can resolve via an Odia revenue hierarchy',async()=>{
  const menus={'':[{code:'19',label:'କେନ୍ଦ୍ରାପଡ଼ା'}],19:[{code:'3',label:'କେନ୍ଦ୍ରାପଡା'}],'19-3':[{code:'80',label:'ଗରାପୁର'}]};
  const {match}=await resolveVillage({...kap,id:'other',village:'Garapur',local:'ଗରାପୁର'},async key=>menus[key]);
  assert.equal(match?.portalCode,'19-3-80');
});
test('RI metadata is checked against the cadastral village menu',async()=>{
  const calls=[];
  const place=await resolveRI({...kap,portalCode:'19-3-79'},async key=>{
    calls.push(key);return key==='19-3-8'?[{code:'79',label:'Kapaleswar'}]:[];
  },undefined,async()=>[{code:'8',label:'Garapur'}]);
  assert.equal(place?.riCode,'8');
  assert.deepEqual(calls,['19-3-8']);
});
test('reference districts and official codes are distinct, retaining leading zeros',()=>{
  assert.deepEqual(officialVillagePath({state:'Uttar Pradesh',district:'Agra',districtCode:'118'}),['146']);
  assert.equal(officialVillagePath({state:'Maharashtra',district:'Akola'})[1],'05');
});
test('a missing intermediate level requires a unique child and complete coverage',async()=>{
  const options=[{code:'01',label:'A'},{code:'02',label:'B'}];
  const load=async code=>[{code:'03',label:code==='02'?'Narpatganj':'Other'}];
  assert.equal((await findChildBranch(options,'Narpatganj',load))?.code,'02');
  assert.equal(await findChildBranch(options,'Narpatganj',()=>load('02')),undefined);
  assert.equal(await findChildBranch(Array(50).fill(options[0]),'Other',load),undefined);
});
test('tenant browsing is explicit, bounded, no-store and separate from directory metadata',async()=>{
  const origin='https://test.example';
  const worker=makeLandReviewWorker({assets:{},readTenants:async(_,{directory})=>directory?
    {level:'ri',options:[{code:'8',label:'North'}]}:
    {tenants:Array.from({length:27},(_,i)=>({name:'Sample '+i,khata:String(i+1)}))}});
  const post=(path,body)=>worker.fetch(new Request(origin+'/api/odisha/'+path,{method:'POST',
    headers:{origin,'content-type':'application/json'},body:JSON.stringify({location:'19-3-79',...body})}));
  assert.equal((await (await post('locations',{})).json()).level,'ri');
  for(const body of [{},{page:-1},{page:1.5},{page:0,names:['x']},{page:0,location:'19'}]){
    assert.equal((await post('tenant-search',body)).status,400);
  }
  const response=await post('tenant-search',{page:0});
  assert.equal(response.headers.get('cache-control'),'no-store');
  const first=await response.json();
  assert.equal(first.entries.length,25);
  assert.deepEqual(first.entries[0],{tenant:'Sample 0',khata:'1'});
  assert.equal((await (await post('tenant-search',{page:1})).json()).entries.length,2);
});

test('Bhulekh RI lookup stops at the village postback before tenant mode',async()=>{
  const events=[];
  const menus=[['ddlDistrict','19'],['ddlTahsil','3'],['ddlVillage','79'],['ddlRI','08']];
  const read=makeBhulekhReader(async(_,request)=>{
    const [field,code]=menus[events.length];
    events.push(new URLSearchParams(request.body).get('__EVENTTARGET')?.split('$').at(-1));
    return new Response('<input type="hidden" name="__VIEWSTATE" value="test">'+
      '<select name="ctl00$ContentPlaceHolder1$'+field+'"><option selected value="'+code+'">Sample</option></select>');
  },async()=>{});
  const result=await read({districtCode:'19',tehsilCode:'3',villageCode:'79'},{directory:true});
  assert.deepEqual(result,{level:'ri',options:[{code:'8',label:'Sample'}]});
  assert.deepEqual(events,[undefined,'ddlDistrict','ddlTahsil','ddlVillage']);
});

test('a similar child proposes its parent without selecting a local-script guess',async()=>{
  const review=[];
  const match=await findChildBranch([{code:'04',label:'North'}],'Tangerghat',
    async()=>[{code:'289',label:'टांगरघाट'}],undefined,undefined,review);
  assert.equal(match,undefined);
  assert.deepEqual(review,[{code:'04',label:'North · टांगरघाट'}]);
});

const bali={state:'Odisha',id:'412563',district:'Ganjam',tehsil:'Kukudakhandi',village:'Balipada'};
const ganjam={
  '':[{code:'5',label:'ଗଂଜାମ'}],
  '5':[{code:'23',label:'କୁକୁଡ଼ାଖଣ୍ଡି'}],
  '5-23':[{code:'26',label:'ବାଲିପଡ଼ା'}]
};
test('Balipada resolves without a second choice for either Odia nukta encoding',async()=>{
  for(const form of ['NFD','NFC','raw']){
    const {match}=await resolveVillage(bali,async key=>ganjam[key].map(row=>({
      ...row,label:form==='raw'?row.label:row.label.normalize(form)
    })));
    assert.equal(match?.portalCode,'5-23-26');
    assert.equal(match?.id,bali.id);
  }
});
test('cross-script equality is general and cannot silently break a tie',async()=>{
  const place={...bali,id:'example',village:'Badapada'};
  const load=async key=>key==='5-23'?[{code:'35',label:'ବଡ଼ପଡ଼ା'}]:ganjam[key];
  assert.equal((await resolveVillage(place,load)).match?.portalCode,'5-23-35');
  const conflict=await resolveVillage(bali,async key=>key==='5-23'?
    [...ganjam[key],{code:'27',label:'ବାଲିପଡା'}]:ganjam[key]);
  assert.equal(conflict.match,undefined);
  assert.equal(conflict.candidates.length,2);
  assert.equal((await resolveVillage({...bali,village:'Balipuda'},async key=>ganjam[key])).match,undefined);
});
