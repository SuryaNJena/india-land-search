// Opt-in source discovery: public viewer UI and request metadata only.
import {pathToFileURL} from 'node:url';

const viewers={
  Assam:'https://bhunaksha.assam.gov.in/',
  Maharashtra:'https://mahabhunakasha.mahabhumi.gov.in/27/',
  Punjab:'https://jamabandi.punjab.gov.in/CadastralMap.aspx',
  Manipur:'https://gisvillages.elandmanipur.mn.gov.in/'
};
const denied=/(?:login|logout|auth|captcha|otp|password|credential|registration|signin|signup)/i;
export function publicViewerRequest(origin,address,type,method) {
  const url=new URL(address);
  if(url.protocol!=='https:'||url.username||url.password||denied.test(url.pathname)) return false;
  if(!['GET','POST'].includes(method)) return false;
  if(url.origin===origin) return ['document','script','stylesheet','xhr','fetch'].includes(type);
  // The Assam viewer uses ESRI modules. No map tiles, feature or token services.
  return origin===new URL(viewers.Assam).origin && url.origin==='https://js.arcgis.com' &&
    method==='GET' && ['script','stylesheet'].includes(type);
}
export function requestShape(address) {
  const url=new URL(address);
  return {
    path:url.pathname.split('/').map(segment=>segment.length>30?':opaque':segment).join('/'),
    queryKeys:[...new Set(url.searchParams.keys())].sort()
  };
}
async function inspect(browser,state,address) {
  const context=await browser.newContext({ignoreHTTPSErrors:false});
  const origin=new URL(address).origin;
  let requests=0, dataRequests=0;
  const pending=[];
  const seen=new Set();
  await context.route('**/*',async route=>{
    const request=route.request();
    const target=new URL(request.url());
    if(request.resourceType()==='image'&&target.origin===origin&&/(?:wms|MapInfo|tile)/i.test(target.pathname)){
      const shape=requestShape(request.url());
      const key=JSON.stringify(shape);
      if(!seen.has(key)&&seen.size<40){seen.add(key);console.log(JSON.stringify({state,stage:'map-image-request',...shape}));}
    }
    if(requests>=130||!publicViewerRequest(origin,request.url(),request.resourceType(),request.method())) return route.abort();
    const isData=['xhr','fetch'].includes(request.resourceType());
    if(isData&&dataRequests>=30) return route.abort();
    if(isData) dataRequests++;
    requests++;
    return route.continue();
  });
  const page=await context.newPage();
  page.on('response',response=>{
    const request=response.request();
    if(new URL(request.url()).origin!==origin||!['xhr','fetch','document'].includes(request.resourceType())) return;
    const shape=requestShape(request.url());
    let bodyKeys=[], locationFields={};
    try {
      const raw=request.postDataJSON();
      if(raw&&typeof raw==='object'&&!Array.isArray(raw)) {
        bodyKeys=Object.keys(raw).sort();
        for(const [key,value] of Object.entries(raw)) {
          if(/^(?:state(?:code)?|level(?:s|code|no|val|values)?|gis(?:code)?|dist_code|circle_code|location|district(?:code)?|taluka(?:code)?|village(?:code)?|loc(?:ation)?code|selectedlevels|codes|logedlevels|srs|kide|plotno|plotid)$/i.test(key)&&
            /^(?:[a-z0-9_,/:-]{1,120})$/i.test(String(value))) locationFields[key]=value;
        }
      }
    } catch {}
    const key=JSON.stringify([request.method(),shape,response.status(),bodyKeys,locationFields]);
    if(seen.has(key)||seen.size>=40) return;
    seen.add(key);
    console.log(JSON.stringify({state,stage:'request',method:request.method(),status:response.status(),...shape,
      type:(response.headers()['content-type']??'').split(';')[0],bodyKeys,locationFields}));
    if(response.ok()&&/json/i.test(response.headers()['content-type']??'')&&
      /(?:district|circle|village|mouza|ListsAfterLevelGeoref|LevelLabels|MapInfo|geometry|parcels|getAllDagsFromDharitree|kidelistFromGisCodeMH)/i.test(shape.path)&&
      !/(?:owner|detail|plotinfo|daginfo)/i.test(shape.path)) {
      pending.push((async()=>{
        try {
          const size=Number(response.headers()['content-length']??0);
          if(!size||size>2*1024*1024) return;
          const data=await response.json();
          const arr=Array.isArray(data)?data:Object.values(data??{}).find(Array.isArray);
          const first=arr?.[0];
          const fields=first&&typeof first==='object'?Object.keys(first):[];
          console.log(JSON.stringify({state,stage:'response-shape',path:shape.path,keys:Object.keys(data??{}).slice(0,20),count:arr?.length??null,firstFields:fields,
            attributeFields:Object.keys(first?.attributes??first?.properties??{}),geometryType:first?.geometry?.type??null,
            locationSample:/(?:districts|circles|villages|ListsAfterLevelGeoref)$/i.test(shape.path)?Array.isArray(first)?first.slice(0,2):first&&typeof first==='object'?{code:first.code,value:first.value}:null:undefined,
            listSample:/(?:getAllDagsFromDharitree|kidelistFromGisCodeMH)$/i.test(shape.path)&&Array.isArray(arr)?arr.slice(0,2).map(item=>typeof item==='object'?Object.keys(item??{}):typeof item):undefined}));
        } catch {}
      })());
    }
  });
  try {
    await page.goto(address,{waitUntil:'domcontentloaded',timeout:20000});
    await page.waitForTimeout(2500);
    if(await page.locator('input[type=password], input[name*=captcha i], input[id*=captcha i], input[name*=otp i], input[id*=otp i]').count()) {
      console.log(JSON.stringify({state,stage:'verification-required'}));return;
    }
    const control=page.getByText(/Location Selector/i).first();
    if(await control.isVisible()) await control.click({timeout:2000});
    await page.waitForTimeout(1000);
    const menus=await page.locator('select').evaluateAll(nodes=>nodes.map(el=>({id:el.id,name:el.name,
      label:el.labels?.[0]?.textContent?.trim()??'',options:el.options.length})));
    const combos=await page.getByRole('combobox').count();
    console.log(JSON.stringify({state,stage:'location-controls',menus,combos}));
    // One actual district/category choice through normal public controls.
    const select=page.locator('select').filter({has:page.locator('option')});
    for(let index=0;index<Math.min(await select.count(),5);index++) {
      const field=select.nth(index);
      if(!await field.isVisible()||await field.isDisabled()) continue;
      const choices=await field.locator('option').evaluateAll(nodes=>nodes.map(el=>({value:el.value,text:el.textContent.trim(),disabled:el.disabled})));
      if(choices.length<2) continue;
      const options=choices.filter(x=>x.value&&!x.disabled&&!/select|choose|--/i.test(x.text));
      if(!options.length) continue;
      const chosen=(state==='Maharashtra'&&index===1&&process.argv.includes('--rural')?options.find(x=>x.value==='R'):undefined)??options.find(x=>x.value!==undefined&&x.value!==null&&x.value!==''&&x.value!==options[0].value)??options[0];
      await field.selectOption(chosen.value,{timeout:2500});
      await page.waitForTimeout(1500);
      console.log(JSON.stringify({state,stage:'location-selected',field:index,optionCount:options.length,selection:{value:chosen.value,label:chosen.text},
        menus:await page.locator('select').evaluateAll(nodes=>nodes.map(el=>({id:el.id,name:el.name,options:el.options.length})))}));
      // Continue only for public location setup; do not select a plot or open owner details.
      if(state==='Punjab'&&index>=1) break;
    }
    if(state==='Maharashtra'&&process.argv.includes('--detail')) {
      const plots=page.locator('#surveyNumber');
      if(await plots.isVisible()&&!await plots.isDisabled()) {
        const options=await plots.locator('option').evaluateAll(nodes=>nodes.map(el=>({value:el.value,text:el.textContent.trim()})));
        const plot=options.find(x=>x.value&&/^\d+(?:\/\d+)*$/.test(x.text));
        if(plot) {await plots.selectOption(plot.value,{timeout:2500});await page.waitForTimeout(2000);
          console.log(JSON.stringify({state,stage:'public-plot-selected',plot:plot.text}));}
      }
    }
    if(!menus.length&&combos) {
      for(let index=0;index<Math.min(combos,4);index++) {
        const field=page.getByRole('combobox').nth(index);
        if(!await field.isVisible()||await field.isDisabled()) break;
        await field.click({timeout:2500});
        await page.waitForTimeout(800);
        const options=page.getByRole('option');
        const count=await options.count();
        console.log(JSON.stringify({state,stage:'custom-location-control',field:index,options:count}));
        if(!count) break;
        const choice=options.first();
        const label=await choice.textContent();
        await choice.click({timeout:2500});
        console.log(JSON.stringify({state,stage:'custom-location-selected',field:index,label}));
        await page.waitForTimeout(1500);
      }
    }
    if(state==='Assam'&&process.argv.includes('--detail')) {
      const search=page.getByText(/Search Dags/i).first();
      if(await search.isVisible()) await search.click({timeout:2000});
      await page.waitForTimeout(1000);
      console.log(JSON.stringify({state,stage:'dag-controls',combos:await page.getByRole('combobox').count(),
        inputs:await page.locator('input:not([type=hidden])').evaluateAll(nodes=>nodes.map(el=>({type:el.type,placeholder:el.placeholder,role:el.getAttribute('role')})).slice(0,16))}));
      // Select at most one publicly displayed Dag from the existing search menu.
      const dag=page.getByRole('combobox').last();
      if(await page.getByRole('combobox').count()>combos&&await dag.isVisible()&&!await dag.isDisabled()){
        await dag.click({timeout:2000});const options=page.getByRole('option');const count=await options.count();
        if(count){await options.first().click({timeout:2000});await page.waitForTimeout(1000);
          const info=page.getByRole('button',{name:/View Dag Info/i}).first();
          if(await info.isVisible()&&!await info.isDisabled()) await info.click({timeout:2000});
          await page.waitForTimeout(2000);}
      }
    }
  } catch(error) {
    console.log(JSON.stringify({state,stage:'browser-probe',error:error.name}));
  } finally {await Promise.allSettled(pending);await context.close();}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href) {
  const {chromium}=await import(pathToFileURL(process.env.LANDREVIEW_PLAYWRIGHT).href);
  const browser=await chromium.launch({headless:true});
  try {
    const names=process.argv.slice(2).filter(arg=>!arg.startsWith('--')); const entries=Object.entries(viewers).filter(([name])=>!names.length||names.includes(name));
    for(let i=0;i<entries.length;i+=2) await Promise.all(entries.slice(i,i+2).map(([state,address])=>inspect(browser,state,address)));
  }
  finally {await browser.close();}
}

