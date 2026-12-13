// Bounded, opt-in public contract confirmation while evaluating new states.
import {makeStateMapReader} from '../worker/odisha.mjs';
const observed=['02','020101','020101010810001'];
const pause=()=>new Promise(resolve=>setTimeout(resolve,500));
async function assam() {
  const read=makeStateMapReader(async(url,init)=>{await pause();const r=await fetch(url,init);console.log(JSON.stringify({state:'Assam',path:url.pathname,status:r.status}));return r;});
  try {
    for(let i=0;i<3;i++){
      const {options}=await read({state:'Assam',levels:observed.slice(0,i)});
      if(!options.some(option=>option.code===observed[i])) throw Error('Observed location not in public menu');
      console.log(JSON.stringify({state:'Assam',stage:'directory',level:i,options:options.length}));
    }
    const result=await read({state:'Assam',levels:observed,map:true});
    console.log(JSON.stringify({state:'Assam',stage:'Dag list',gisMatches:result.gis===observed[2],count:result.plots.length,sourceCount:result.sourceCount,hasDetails:result.plots.some(p=>p.info)}));
  } catch(error){console.log(JSON.stringify({state:'Assam',stage:'adapter',error:error.message,cause:error.cause?.code}));}
}
const mhBase='https://mahabhunakasha.mahabhumi.gov.in';
const mhCookies=new Map();
function remember(response) {
  for(const cookie of response.headers.getSetCookie()) {
    const pair=cookie.split(';',1)[0],at=pair.indexOf('=');
    if(at>0) mhCookies.set(pair.slice(0,at),pair.slice(at+1));
  }
}
const mhHeaders=()=>mhCookies.size?{Cookie:[...mhCookies].map(([k,v])=>k+'='+v).join('; ')}:{};
async function mhWelcome(){
  let target=new URL('/27/',mhBase);
  for(let i=0;i<3;i++){
    const response=await fetch(target,{redirect:'manual',headers:mhHeaders(),signal:AbortSignal.timeout(12000)});
    remember(response);
    const location=response.headers.get('location');
    const next=location?new URL(location,target):null;
    console.log(JSON.stringify({state:'Maharashtra',stage:'public-session',status:response.status,path:target.pathname,
      redirectPath:next?.origin===mhBase?next.pathname:null,cookieCount:mhCookies.size}));
    if(response.ok){const html=await response.text();if(/<input[^>]*(?:captcha|password|otp)/i.test(html))throw Error('Official verification required');return;}
    await response.body?.cancel();
    if(!next||next.origin!==mhBase||/(?:login|auth|captcha|otp)/i.test(next.pathname))throw Error('Official session redirected outside the public viewer');
    target=next;
  }
  throw Error('Public viewer session did not initialize');
}
async function mh(path,fields,limit=8*1024*1024){
  await pause();
  const r=await fetch(new URL(path,mhBase),{method:'POST',body:new URLSearchParams(fields),headers:mhHeaders(),redirect:'manual',signal:AbortSignal.timeout(12000)});
  remember(r);
  console.log(JSON.stringify({state:'Maharashtra',path,status:r.status,type:r.headers.get('content-type')}));
  if(!r.ok){await r.body?.cancel();return null;}
  const reader=r.body.getReader();let size=0;const chunks=[];
  for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>limit){await reader.cancel();throw Error('Response exceeds the probe limit');}chunks.push(value);}
  try{return JSON.parse(Buffer.concat(chunks).toString('utf8'));}catch{return null;}
}
async function maharashtra(){
  try{
    await mhWelcome();
    const state='27',giscode='UCM0501000000000000000502',srs='4326';
    const menus=await mh('/rest/VillageMapService/ListsAfterLevelGeoref',{state,level:'1',codes:'U,',hasmap:'true'},1024*1024);
    console.log(JSON.stringify({state:'Maharashtra',stage:'directory',groups:Array.isArray(menus)?menus.map(x=>Array.isArray(x)?x.length:null):null}));
    const extent=await mh('/rest/MapInfo/getVVVVExtentGeoref',{state,giscode,srs},128*1024);
    console.log(JSON.stringify({state:'Maharashtra',stage:'extent',gisMatches:extent?.gisCode===giscode,finite:[extent?.xmin,extent?.ymin,extent?.xmax,extent?.ymax].every(Number.isFinite)}));
    const list=await mh('/rest/VillageMapService/kidelistFromGisCodeMH',{state,logedLevels:giscode},1024*1024);
    const first=Array.isArray(list)?list[0]:null;
    console.log(JSON.stringify({state:'Maharashtra',stage:'plot list',keys:Object.keys(list??{}).slice(0,12),count:Array.isArray(list)?list.length:null,firstFields:first&&typeof first==='object'?Object.keys(first):typeof first}));
    const details=await mh('/rest/MapInfo/getPlotInfo',{state,giscode,plotno:'1',srs},128*1024);
    const detail=Array.isArray(details)?details[0]:details;
    const nested=Array.isArray(detail?.plots)?detail.plots[0]:undefined;
    const shape=item=>item?{keys:Object.keys(item),gisCode:item.gisCode??item.giscode,plotNo:item.plotNo??item.plotno??item.kide,id:item.ID??item.id??item.plotid,infoType:typeof item.info,hasData:item.has_data}:null;
    console.log(JSON.stringify({state:'Maharashtra',stage:'plot info',count:Array.isArray(details)?details.length:null,shape:shape(detail),nested:shape(nested)}));
    // Test whether the public NIC vector route used by the other state viewers is implemented here.
    const geometry=await mh('/rest/MapInfo/getVillageGeoJSon',{state,giscode,noCompress:'true'});
    console.log(JSON.stringify({state:'Maharashtra',stage:'geometry',count:geometry?.features?.length??null,
      properties:geometry?.features?.[0]?.properties?Object.keys(geometry.features[0].properties):null,
      geometryType:geometry?.features?.[0]?.geometry?.type??null,
      gisMatches:geometry?.features?.[0]?.properties?.giscode===giscode}));
  }catch(error){console.log(JSON.stringify({state:'Maharashtra',stage:'contract',error:error.message,cause:error.cause?.code}));}
}
async function production(){
  for(const [name,base,origin] of [['Pages','https://api.129.154.35.213.nip.io','https://suryanjena.github.io'],['Sites','https://landreview-odisha.thinwave16.chatgpt.site','https://landreview-odisha.thinwave16.chatgpt.site']]){
    try{
      const r=await fetch(base+'/api/state-maps',{redirect:'error',method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},
        body:JSON.stringify({state:'Goa',levels:['01','30010002','40113000','000VILLAGE'],map:true}),signal:AbortSignal.timeout(25000)});
      const data=r.ok?await r.json():null;
      console.log(JSON.stringify({deployment:name,status:r.status,parcels:data?.features?.length??null,cors:r.headers.get('access-control-allow-origin')}));
    }catch(error){console.log(JSON.stringify({deployment:name,error:error.cause?.code??error.message}));}
  }
}
async function verifyMaharashtraAdapter(levels,expectedId,verifyDirectory=true){
  const read=makeStateMapReader(async(url,init)=>{
    await pause();const r=await fetch(url,init);
    console.log(JSON.stringify({state:'Maharashtra',category:levels[0],path:url.pathname,status:r.status}));
    if(r.ok&&url.pathname.endsWith('getPlotInfo')){
      const data=await r.clone().json();
      console.log(JSON.stringify({state:'Maharashtra',category:levels[0],stage:'plot-shape',exactId:data.plotid===expectedId,
        plotMatches:String(data.plotno)==='1',gisMatches:data.giscode===(levels[0]==='U'?'UCM':'RVM')+levels.slice(1).join(''),infoLength:typeof data.info==='string'?data.info.length:0,areaPresent:Boolean(data.formatedArea??data.area)}));
    }
    return r;
  });
  try {
    for(let i=0;verifyDirectory&&i<levels.length;i++){
      const {options}=await read({state:'Maharashtra',levels:levels.slice(0,i)});
      if(!options.some(option=>option.code===levels[i])) throw Error('Observed location not in public menu at level '+i);
      console.log(JSON.stringify({state:'Maharashtra',stage:'adapter-directory',level:i,options:options.length}));
    }
    const data=await read({state:'Maharashtra',levels,map:true});
    const parcel=data.features.find(item=>item.properties.id===expectedId&&item.properties.kide==='1');
    if(!parcel)throw Error('Observed plot not in returned geometry');
    const detail=await read({state:'Maharashtra',levels,plot:parcel.properties.kide,parcelId:parcel.properties.id});
    console.log(JSON.stringify({state:'Maharashtra',category:levels[0],stage:'adapter-final',parcels:data.features.length,exactPlot:detail.id===parcel.properties.id&&detail.gis===data.gis,infoPresent:Boolean(detail.info)}));
  }catch(error){console.log(JSON.stringify({state:'Maharashtra',stage:'adapter',error:error.message,cause:error.cause?.code}));}
}
await Promise.all([assam(),process.argv.includes('--raw-mh')?maharashtra():(async()=>{await verifyMaharashtraAdapter(['U','05','01','000000000000000502'],'-bO_-4r8Qw-HrvInhLHpcQ',false);await verifyMaharashtraAdapter(['R','07','09','270700090076960000'],'Q164O8WdTCeMlcDaK0XnGQ');})()]);
await production();
