// Optional public-viewer diagnostic. Run only during source integration.
import {makeStateMapReader} from '../worker/odisha.mjs';
const candidates = [
  ['Maharashtra','https://mahabhunakasha.mahabhumi.gov.in/27/'],
  ['Goa','https://bhunaksha.goa.gov.in/bhunaksha/'],
  ['Gujarat','https://bhunaksha.gujarat.gov.in/'],
  ['Kerala','https://emaps.kerala.gov.in/bhunaksha/kl/homenew.html'],
  ['Jharkhand','https://jharbhunaksha.jharkhand.gov.in/'],
  ['Rajasthan','https://bhunaksha.rajasthan.gov.in/Viewmap/'],
  ['Assam','https://bhunaksha.assam.gov.in/'],
  ['Uttarakhand','https://bhunaksha.uk.gov.in/05/index.html'],
  ['Punjab','https://jamabandi.punjab.gov.in/CadastralMap.aspx'],
  ['Madhya Pradesh','https://mpbhulekh.gov.in/'],
  ['Himachal Pradesh','https://bhunakshahp.nic.in/'],
  ['Nagaland','https://www.lrsror.nagaland.gov.in/'],
  ['Manipur','https://gisvillages.elandmanipur.mn.gov.in/']
];

async function publicPage(address) {
  const url = new URL(address);
  const response = await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(12000),
    headers:{'User-Agent':'India Land Search source integration check'}});
  if (!response.ok) {
    await response.body?.cancel();
    return {status:response.status,text:''};
  }
  const reader = response.body.getReader();
  const chunks = [];
  let bytes = 0;
  while (true) {
    const {value,done} = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > 1024*1024) {
      await reader.cancel();
      throw Error('Public page exceeds the diagnostic size limit');
    }
    chunks.push(value);
  }
  return {status:response.status,text:Buffer.concat(chunks).toString('utf8')};
}

async function probe([state,address]) {
  try {
    const {status,text} = await publicPage(address);
    const login = /<input[^>]*(?:captcha|password|otp)|CitizenLogin/i.test(text);
    const selectors = [...text.matchAll(/<select\b[^>]*(?:id|name)=["']([^"']+)["']/gi)]
      .map(match=>match[1]).slice(0,16);
    const origin = new URL(address).origin;
    const scripts = [...text.matchAll(/<script\b[^>]*src=["']([^"']+)["']/gi)]
      .map(match=>new URL(match[1],address)).filter(url=>url.origin===origin && url.protocol==='https:');
    let hints = text;
    let client = '';
    if (!login && status===200) {
      const script = scripts.find(url=>/(?:bhunaksha|mapinfo|(?:^|\/)index|(?:^|\/)home)[^/]*\.js$/i.test(url.pathname));
      if (script) {
        const result = await publicPage(script.href);
        client = result.text;
        hints += client;
      }
    }
    const endpointHints = ['ScalarDatahandler','getVVVVExtentGeoref','getVillageGeoJSon','getPlotInfo','masterdata/levelvalue','getPlotByPlotNo']
      .filter(keyword=>hints.toLowerCase().includes(keyword.toLowerCase()));
    console.log(JSON.stringify({state,status,login,selectors,scripts:scripts.map(url=>url.pathname).slice(0,20),endpointHints}));
    if (state==='Assam' && status===200 && !login && client) {
      const urls = [...client.matchAll(/https:\/\/[^"'`\s<>\\]{3,220}/g)].flatMap(match=>{
        try {
          const url=new URL(match[0]);
          if (/(?:\.gov\.in|\.nic\.in)$/.test(url.hostname) &&
              /(?:FeatureServer|MapServer|MapInfo|\/api\/|\/rest\/services)/i.test(url.pathname)) return [url.origin+url.pathname];
        } catch {}
        return [];
      });
      const paths=[...client.matchAll(/["'](\/(?:api|rest)\/[A-Za-z0-9_.\/-]{2,120})["']/g)].map(match=>match[1]);
      console.log(JSON.stringify({state,stage:'public-interface-hints',officialServicePaths:[...new Set([...urls,...paths])].slice(0,25)}));
    }
    if (state==='Goa' && status===200 && !login) {
      const menus = [...text.matchAll(/<select\b[^>]*\bid=["']level_\d+["'][^>]*>[\s\S]*?<\/select>/gi)]
        .slice(0,4).map(match=>match[0].replace(/\s+/g,' ').slice(0,750));
      const stateCodes = [...hints.matchAll(/\b(?:state|stateCode|statecode)\s*[:=]\s*["']?\d{2}\b/gi)].map(match=>match[0]);
      const endpoints = ['ScalarDatahandler','getVVVVExtentGeoref','getVillageGeoJSon','getPlotInfo','getPlotByPlotNo','WMS'];
      const contracts = endpoints.flatMap(keyword=>{
        const i = client.toLowerCase().indexOf(keyword.toLowerCase());
        return i<0?[]:[{keyword,excerpt:client.slice(Math.max(0,i-100),i+(keyword==='ScalarDatahandler'?2800:220)).replace(/\s+/g,' ')}];
      });
      const locations = ['selectedLevels','loadVilLevel','SERVICE_PATH'].map(name=>{
        const i=client.indexOf('function '+name);
        return {name,excerpt:i<0?'':client.slice(i,i+700).replace(/\s+/g,' ')};
      });
      console.log(JSON.stringify({state,menus,stateCodes:[...new Set(stateCodes)].slice(0,12),contracts,locations}));
      if(process.argv.includes('--goa-live')) await verifyGoa(address,client);
    }
  } catch (error) {
    console.log(JSON.stringify({state,error:error.name,detail:error.cause?.code??error.message}));
  }
}

async function verifyGoa(map,client) {
  const state='Goa';
  // The public client declares state 30 and passes selectedLevels() to
  // ScalarDatahandler and the MapInfo service. Test that exact source separately.
  const declared=client.match(/function selectedLevels\s*\([^)]*\)\s*\{[\s\S]{0,900}/)?.[0]??'';
  const trailing=/\+\s*["'],["']|["'],["']\s*\+/.test(declared);
  const read=makeStateMapReader(async(url,init)=>{
    await new Promise(resolve=>setTimeout(resolve,500));
    const response=await fetch(url,init);
    console.log(JSON.stringify({state,request:url.pathname,method:init.method??'GET',status:response.status}));
    if(url.searchParams.get('OP')==='5' && response.ok) {
      try {
        const body=await response.clone().json();
        console.log(JSON.stringify({state,stage:'plot-response-shape',keys:Object.keys(body),hasData:body.has_data,
          plotNo:body.plotNo,ID:body.ID,gisCode:body.gisCode,infoType:typeof body.info,
          infoLength:typeof body.info==='string'?body.info.length:0,
          plotCount:Array.isArray(body.plots)?body.plots.length:0,
          nested:Array.isArray(body.plots)?body.plots.slice(0,3).map(plot=>({keys:Object.keys(plot),plotNo:plot.plotNo,ID:plot.ID,
            gisCode:plot.gisCode,infoType:typeof plot.info,infoLength:typeof plot.info==='string'?plot.info.length:0})):[]}));
      } catch { console.log(JSON.stringify({state,stage:'plot-response-shape',format:'non-JSON'})); }
    }
    return response;
  });
  try {
    const districts=(await read({state,levels:[]})).options;
    console.log(JSON.stringify({state,districtCount:districts.length,trailing}));
    for(const district of districts.filter(item=>['01','02'].includes(item.code))) {
      const levels=[district.code],labels=[district.label];
      for(let index=1;index<4;index++) {
        const options=(await read({state,levels})).options;
        if(!options.length) throw Error('No next location options');
        if(district.code==='02' && (index===1||index===2)) console.log(JSON.stringify({state,stage:'south-location-options',index,options:options.slice(0,10)}));
        const chosen=district.code==='02' && index===1?(options[1]??options[0]):options[0];
        levels.push(chosen.code);labels.push(chosen.label);
      }
      const data=await read({state,levels,map:true});
      console.log(JSON.stringify({state,stage:'geometry',levels,labels,gis:data.gis,parcelCount:data.features.length}));
      const parcels=data.features.filter(({properties})=>/^\d{1,12}(?:\/\d{1,12}){0,5}$/.test(properties.kide));
      for(const parcel of parcels.slice(0,2)) {
        try {
          const detail=await read({state,levels,plot:parcel.properties.kide,parcelId:parcel.properties.id});
          const exactPlot=detail.gis===data.gis && detail.id===parcel.properties.id && detail.plot===parcel.properties.kide;
          console.log(JSON.stringify({state,stage:'plot-info',levels,plot:parcel.properties.kide,exactPlot,infoPresent:Boolean(detail.info)}));
          if(exactPlot) break;
        } catch(error) { console.log(JSON.stringify({state,stage:'plot-info',levels,plot:parcel.properties.kide,error:error.message})); }
      }
    }
  } catch(error) {
    console.log(JSON.stringify({state,stage:'live-contract',error:error.message}));
  }
}

// A maximum of two concurrent states, and at most one public script per state.
const selected = process.argv.length>2?candidates.filter(([state])=>process.argv.slice(2).includes(state)):candidates;
for (let i=0;i<selected.length;i+=2) await Promise.all(selected.slice(i,i+2).map(probe));
