// Opt-in source discovery: public viewer UI and request metadata only.
import {pathToFileURL} from 'node:url';

const viewers={
  Assam:'https://bhunaksha.assam.gov.in/',
  Maharashtra:'https://mahabhunakasha.mahabhumi.gov.in/27/'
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
  let requests=0;
  const seen=new Set();
  await context.route('**/*',async route=>{
    const request=route.request();
    if(requests>=80||!publicViewerRequest(origin,request.url(),request.resourceType(),request.method())) return route.abort();
    requests++;
    return route.continue();
  });
  const page=await context.newPage();
  page.on('response',response=>{
    const request=response.request();
    if(new URL(request.url()).origin!==origin||!['xhr','fetch','document'].includes(request.resourceType())) return;
    const shape=requestShape(request.url());
    const key=JSON.stringify([request.method(),shape,response.status()]);
    if(seen.has(key)||seen.size>=40) return;
    seen.add(key);
    console.log(JSON.stringify({state,stage:'request',method:request.method(),status:response.status(),...shape,
      type:(response.headers()['content-type']??'').split(';')[0]}));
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
    for(let index=0;index<Math.min(await select.count(),4);index++) {
      const field=select.nth(index);
      if(!await field.isVisible()||await field.isDisabled()) continue;
      const choices=await field.locator('option').evaluateAll(nodes=>nodes.map(el=>({value:el.value,text:el.textContent.trim(),disabled:el.disabled})));
      if(choices.length<2) continue;
      const options=choices.filter(x=>x.value&&!x.disabled&&!/select|choose|--/i.test(x.text));
      if(!options.length) continue;
      await field.selectOption(options[0].value,{timeout:2500});
      await page.waitForTimeout(1500);
      console.log(JSON.stringify({state,stage:'location-selected',field:index,optionCount:options.length,
        menus:await page.locator('select').evaluateAll(nodes=>nodes.map(el=>({id:el.id,name:el.name,options:el.options.length})))}));
      // Continue only for public location setup; do not select a plot or open owner details.
      if(index>=2) break;
    }
    if(!menus.length&&combos) {
      const field=page.getByRole('combobox').first();
      if(await field.isVisible()) {
        await field.click({timeout:2500});
        await page.waitForTimeout(1000);
        console.log(JSON.stringify({state,stage:'custom-location-control',options:await page.getByRole('option').count()}));
      }
    }
  } catch(error) {
    console.log(JSON.stringify({state,stage:'browser-probe',error:error.name}));
  } finally {await context.close();}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href) {
  const {chromium}=await import(pathToFileURL(process.env.LANDREVIEW_PLAYWRIGHT).href);
  const browser=await chromium.launch({headless:true});
  try {await Promise.all(Object.entries(viewers).map(([state,address])=>inspect(browser,state,address)));}
  finally {await browser.close();}
}

