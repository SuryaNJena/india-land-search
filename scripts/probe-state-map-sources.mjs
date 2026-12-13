// Optional public-viewer diagnostic. Run only during source integration.
const candidates = [
  ['Maharashtra','https://mahabhunakasha.mahabhumi.gov.in/27/index.jsp'],
  ['Goa','https://bhunaksha.goa.gov.in/bhunaksha/'],
  ['Gujarat','https://bhunaksha.gujarat.gov.in/'],
  ['Kerala','https://emaps.kerala.gov.in/bhunaksha/kl/homenew.html'],
  ['Jharkhand','https://jharbhunaksha.jharkhand.gov.in/'],
  ['Rajasthan','https://bhunaksha.rajasthan.gov.in/Viewmap/'],
  ['Assam','https://bhunaksha.assam.gov.in/']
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
    if (state==='Goa' && status===200 && !login) {
      const menus = [...text.matchAll(/<select\b[^>]*\bid=["']level_\d+["'][^>]*>[\s\S]*?<\/select>/gi)]
        .slice(0,4).map(match=>match[0].replace(/\s+/g,' ').slice(0,750));
      const stateCodes = [...hints.matchAll(/\b(?:state|stateCode|statecode)\s*[:=]\s*["']?\d{2}\b/gi)].map(match=>match[0]);
      const endpoints = ['ScalarDatahandler','getVVVVExtentGeoref','getVillageGeoJSon','getPlotInfo','getPlotByPlotNo','WMS'];
      const contracts = endpoints.flatMap(keyword=>{
        const i = client.toLowerCase().indexOf(keyword.toLowerCase());
        return i<0?[]:[{keyword,excerpt:client.slice(Math.max(0,i-100),i+220).replace(/\s+/g,' ')}];
      });
      console.log(JSON.stringify({state,menus,stateCodes:[...new Set(stateCodes)].slice(0,12),contracts}));
    }
  } catch (error) {
    console.log(JSON.stringify({state,error:error.name,detail:error.cause?.code??error.message}));
  }
}

// A maximum of two concurrent states, and at most one public script per state.
const selected = process.argv.length>2?candidates.filter(([state])=>process.argv.slice(2).includes(state)):candidates;
for (let i=0;i<selected.length;i+=2) await Promise.all(selected.slice(i,i+2).map(probe));
