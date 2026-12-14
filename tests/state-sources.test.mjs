import test from 'node:test';
import assert from 'node:assert/strict';
import {makeStateMapReader} from '../worker/odisha.mjs';
import {stateSources} from '../dist/state-sources.mjs';
import {portals} from '../dist/portals.mjs';

test('configured states provide HTTPS links to the official lookup and map',()=>{
  assert.deepEqual(Object.keys(stateSources),['Chhattisgarh','Bihar','Jharkhand','Rajasthan','Uttar Pradesh','Andhra Pradesh','Goa','Assam','Maharashtra']);
  for (const source of Object.values(stateSources)) {
    assert.match(source.records,/^https:\/\//);
    assert.match(source.map,/^https:\/\//);
  }
});

test('Andhra Pradesh opens the current citizen viewer and requires official verification',async()=>{
  const source=stateSources['Andhra Pradesh'];
  assert.equal(source.map,'https://bhunaksha.ap.gov.in/bhunakshalpm/28/index.jsp');
  assert.equal(portals.find(p=>p.name==='Andhra Pradesh').map,source.map);
  assert.match(source.reason,/OTP.*CAPTCHA/i);
  assert.equal(source.mapState,undefined);
  const read=makeStateMapReader(()=>{throw Error('An authenticated portal must not be queried by the public relay');});
  await assert.rejects(()=>read({state:'Andhra Pradesh',levels:[]}),{status:400});
});

test('live map directory keeps leading zeroes and scopes requests to a fixed host',async()=>{
  const requests=[];
  const read=makeStateMapReader(async (url,init)=>{
    requests.push([url,init]);
    return new Response('<select id="level_2"><option value="">Select</option><option value="08">08 Tehsil</option></select>');
  });
  assert.deepEqual(await read({state:'Chhattisgarh',levels:['43']}),{options:[{code:'08',label:'Tehsil'}]});
  assert.equal(requests[0][0].href,'https://bhunaksha.cg.nic.in/bhunaksha/ScalarDatahandler');
  assert.equal(requests[0][1].body.get('selections'),'43,');
  for (const input of [{state:'https://example.org'},{state:'Chhattisgarh',levels:['../']}]) {
    await assert.rejects(()=>read(input),{status:400});
  }
  assert.equal(requests.length,1);
});

test('map loading uses the source gis identifier and validates parcel geometry',async()=>{
  const geometry={type:'Polygon',coordinates:[[[0,0],[1,0],[1,1],[0,0]]]};
  const requests=[];
  const read=makeStateMapReader(async (url,{body})=>{
    requests.push([url.pathname,Object.fromEntries(body)]);
    if (url.pathname.endsWith('getVVVVExtentGeoref')) return Response.json({gisCode:'570801.028'});
    return Response.json({features:[
      {properties:{id:'123',kide:'1/2',giscode:'570801.028'},geometry},
      {properties:{id:'124',kide:'3',giscode:'another'},geometry},
      {properties:{id:'125',kide:'4'},geometry:{type:'Polygon',coordinates:[[[0,0],['oops',0],[1,1],[0,0]]]}}
    ]});
  });
  const data=await read({state:'Chhattisgarh',levels:['57','08','01','028'],map:true});
  assert.equal(requests[0][1].gisLevels,'57,08,01,028,');
  assert.equal(requests[1][1].giscode,'570801.028');
  assert.deepEqual(data,{gis:'570801.028',features:[{properties:{id:'123',kide:'1/2'},geometry}]});
});

test('the state map relay preserves a source rate limit without retrying',async()=>{
  let called=0;
  const read=makeStateMapReader(async ()=>{called++;return new Response('',{status:429,headers:{'Retry-After':'75'}});});
  await assert.rejects(()=>read({state:'Chhattisgarh',levels:['43']}),{status:429,retryAfter:75});
  assert.equal(called,1);
});

test('UP resolves native map extent and verifies the exact plot before reading details',async()=>{
  const requests=[];
  const read=makeStateMapReader(async (url,init)=>{
    requests.push(url.pathname);
    if (url.pathname.endsWith('levelvalue')) return Response.json([{code:'00766',value:'Agra'}]);
    if (url.pathname.endsWith('getVVVVExtentGeoref')) {
      assert.equal(init.body.get('gisLevels'),'146,00766,124649,');
      return Response.json({gisCode:'14600766124649',crs:'EPSG:32644',xmin:1,ymin:2,xmax:31,ymax:62});
    }
    if (url.pathname.endsWith('getPlotByPlotNo')) {
      assert.equal(init.body.get('giscode'),'14600766124649');
      return Response.json(init.body.get('plotno')==='261'?{id:12345,kide:'261'}:{});
    }
    assert.deepEqual(JSON.parse(init.body),{gisCode:'14600766124649',plotNo:'261'});
    return new Response('Official Plot Info');
  });
  assert.deepEqual(await read({state:'Uttar Pradesh',levels:['146']}),{options:[{code:'00766',label:'Agra'}]});
  const search={state:'Uttar Pradesh',levels:['146','00766','124649']};
  assert.deepEqual(await read({...search,map:true}),{gis:'14600766124649',crs:'EPSG:32644',
    bbox:[1,2,31,62],width:360,height:720});
  assert.deepEqual(await read({...search,plot:'261'}),{gis:'14600766124649',id:'12345',plot:'261',
    info:'Official Plot Info',record:'https://upbhulekh.gov.in/'});
  await assert.rejects(()=>read({...search,plot:'262'}),{status:404});
  assert.equal(requests.filter(path=>path.endsWith('getPlotInfo')).length,1);
});

test('Chhattisgarh Plot Info links to the exact official khasra record',async()=>{
  const read=makeStateMapReader(async (url)=>{
    assert.equal(url.searchParams.get('levels'),'57,08,01,028,');
    return Response.json({has_data:'Y',plotNo:'1/2',gisCode:'570801.028',ID:123,info:'Plot Info<br>Area'});
  });
  const record=await read({state:'Chhattisgarh',levels:['57','08','01','028'],plot:'1/2'});
  const link=new URL(record.record);
  assert.equal(link.hostname,'revenue.cg.nic.in');
  assert.equal(link.searchParams.get('villno'),'570801.028');
  assert.equal(link.searchParams.get('khasrano'),'1/2');
  assert.equal(record.info,'Plot Info\nArea');
});

test('state map transport uses Worker-compatible redirect handling without following redirects',async()=>{
  let calls=0;
  const read=makeStateMapReader(async (url,init)=>{
    calls++;
    assert.equal(init.redirect,'manual');
    return new Response(null,{status:302,headers:{Location:'https://example.invalid/'}});
  });
  await assert.rejects(()=>read({state:'Chhattisgarh',levels:['43']}),{status:502});
  assert.equal(calls,1);
});

test('Goa uses trailing location selections and verifies the exact nested parcel',async()=>{
  const gis='013001000240113000000VILLAGE';
  const levels=['01','30010002','40113000','000VILLAGE'];
  const requests=[];
  const record=(id,overrides={})=>({has_data:'Y',plotNo:'337/1',ID:id,gisCode:gis,info:'Parcel area<br>Verified',...overrides});
  const read=makeStateMapReader(async(url,init)=>{
    requests.push([url,init]);
    if(init.method==='POST')return new Response('<select id="level_2"><option value="30010002">30010002 BARDEZ</option></select>');
    return Response.json({has_data:'Y',count:4,plots:[
      record('parcel-a'),record('parcel-b'),record('wrong-village',{gisCode:'another'}),
      record('wrong-number',{plotNo:'337/2'})
    ]});
  });
  assert.deepEqual(await read({state:'Goa',levels:['01']}),{options:[{code:'30010002',label:'BARDEZ'}]});
  assert.equal(requests[0][0].href,'https://bhunaksha.goa.gov.in/bhunaksha/ScalarDatahandler');
  assert.equal(requests[0][1].body.get('selections'),'01,');
  const search={state:'Goa',levels,plot:'337/1'};
  await assert.rejects(()=>read(search),{status:409});
  assert.deepEqual(await read({...search,parcelId:'parcel-b'}),{
    gis,id:'parcel-b',plot:'337/1',info:'Parcel area\nVerified',record:''
  });
  assert.equal(requests.at(-1)[0].searchParams.get('levels'),levels.join(',')+',');
  for(const parcelId of ['wrong-village','wrong-number','missing']) {
    await assert.rejects(()=>read({...search,parcelId}),{status:404});
  }
  const before=requests.length;
  await assert.rejects(()=>read({...search,parcelId:'../bad'}),{status:400});
  assert.equal(requests.length,before);
});

// The Assam public directory and Dag list have a separate JSON contract.
test('Assam resolves exact hierarchical locations and lists Dags without claiming geometry',async()=>{
  const requests=[];
  const read=makeStateMapReader(async (url,init)=>{
    requests.push([url.pathname,init.method??'GET',init.body?JSON.parse(init.body):null]);
    assert.equal(url.origin,'https://bhunaksha.assam.gov.in');
    if(url.pathname.endsWith('/districts')) return Response.json([{code:'02',value:'ধুবুৰী ( DHUBRI )'}]);
    if(url.pathname.endsWith('/circles')) return Response.json([{code:'020101',value:'DHUBRI'},{code:'030101',value:'Other'}]);
    if(url.pathname.endsWith('/villages')) return Response.json([{code:'020101010810001',value:'ROUWA 1M KHAND'}]);
    return Response.json({status:true,data:[{dag_no:'1',patta_number:'25',dag_area_bigha:'2',dag_area_katha:'1',dag_area_lessa:'5',patta_type:'Periodic',land_class:'Agricultural'},{dag_no:'2',patta_number:'19'}]});
  });
  assert.deepEqual(await read({state:'Assam',levels:[]}),{options:[{code:'02',label:'ধুবুৰী ( DHUBRI )',aliases:['DHUBRI','ধুবুৰী']}]});
  assert.deepEqual(await read({state:'Assam',levels:['02']}),{options:[{code:'020101',label:'DHUBRI'}]});
  const levels=['02','020101','020101010810001'];
  assert.deepEqual(await read({state:'Assam',levels:levels.slice(0,2)}),{options:[{code:levels[2],label:'ROUWA 1M KHAND'}]});
  const result=await read({state:'Assam',levels,map:true});
  assert.equal(result.gis,levels[2]);assert.equal(result.plots.length,2);assert.equal(result.plots[0].plot,'1');assert.match(result.plots[0].info,/Patta: 25/);assert.equal(result.features,undefined);
  assert.deepEqual(requests.map(r=>r.slice(1)),[['GET',null],['POST',{dist_code:'02'}],['POST',{circle_code:'020101'}],['POST',{dist_code:'02',location:levels[2]}]]);
  const before=requests.length;
  await assert.rejects(()=>read({state:'Assam',levels:['02','030101','030101010810001'],map:true}),{status:400});
  assert.equal(requests.length,before);
});

// Maharashtra's public NIC viewer issues an ordinary anonymous session before its REST calls.
test('Maharashtra uses a bounded same-origin public session, nested hierarchy and exact parcel identity',async()=>{
  const levels=['U','05','01','000000000000000502'],gis='UCM'+levels.slice(1).join(''),requests=[];
  const read=makeStateMapReader(async(url,init)=>{
    assert.equal(url.origin,'https://mahabhunakasha.mahabhumi.gov.in');
    requests.push([url.pathname,init]);
    const cookie=new Headers(init.headers).get('cookie');
    if(url.pathname==='/27/') return cookie?new Response('<html>Public viewer</html>'):
      new Response('',{status:302,headers:{Location:'/27/','Set-Cookie':'PUBLICSESSION=fixture; Secure; HttpOnly'}});
    assert.equal(cookie,'PUBLICSESSION=fixture');
    const fields=Object.fromEntries(init.body);
    if(url.pathname.endsWith('ListsAfterLevelGeoref')) {assert.equal(fields.codes,'U,');return Response.json([[{code:'05',value:'Akola'}],[]]);}
    if(url.pathname.endsWith('getVVVVExtentGeoref')) {assert.equal(fields.giscode,gis);return Response.json({gisCode:gis,xmin:1,xmax:2,ymin:1,ymax:2});}
    if(url.pathname.endsWith('getVillageGeoJSon')) return Response.json({features:[{properties:{id:'exact-id',kide:'1',giscode:gis},geometry:{type:'Polygon',coordinates:[[[0,0],[1,0],[1,1],[0,0]]]}}]});
    assert.equal(fields.plotno,'1');return Response.json({giscode:gis,plotno:'1',plotid:'exact-id',info:'Fixture plot information'});
  });
  assert.deepEqual(await read({state:'Maharashtra',levels:['U']}),{options:[{code:'05',label:'Akola'}]});
  const map=await read({state:'Maharashtra',levels,map:true});assert.equal(map.gis,gis);assert.equal(map.features[0].properties.id,'exact-id');
  assert.equal((await read({state:'Maharashtra',levels,plot:'1',parcelId:'exact-id'})).info,'Fixture plot information');
  await assert.rejects(()=>read({state:'Maharashtra',levels,plot:'1',parcelId:'different'}),{status:409});
  const blocked=makeStateMapReader(async()=>new Response('',{status:302,headers:{location:'https://example.invalid/login'}}));
  await assert.rejects(()=>blocked({state:'Maharashtra',levels:[]}),{status:403});
});

test('Maharashtra rural GIS prefix and exact identity do not require an owner text field',async()=>{
  const levels=['R','07','09','270700090076960000'],gis='RVM'+levels.slice(1).join('');
  const read=makeStateMapReader(async(url,init)=>{
    if(url.pathname==='/27/')return new Response('<html>Public viewer</html>');
    assert.equal(Object.fromEntries(init.body).giscode,gis);
    return Response.json({giscode:gis,plotno:'1',plotid:'rural-id',info:'',formatedArea:'1.23 ha'});
  });
  const detail=await read({state:'Maharashtra',levels,plot:'1',parcelId:'rural-id'});
  assert.equal(detail.gis,gis);
  assert.match(detail.info,/1.23 ha/);
  assert.match(detail.info,/Owner details were not returned/);
});

test('UP image taps require matching village, valid coordinates and a numbered parcel',async()=>{
  const gis='14600766124649', point=[210027.39,3002291.97];
  const query={state:'Uttar Pradesh',levels:['146','00766','124649'],point};
  let parcel={bhucode:gis,id:'sample_ID-1',kide:'261'},calls=0,details=0;
  const read=makeStateMapReader(async(url,init)=>{
    calls++;
    if(url.pathname.endsWith('/getPlotAtXY')){
      assert.deepEqual(Object.fromEntries(init.body),{giscode:gis,x:String(point[0]),y:String(point[1]),plotno:''});
      return Response.json(parcel);
    }
    assert.ok(url.pathname.endsWith('/getPlotInfo'));
    assert.deepEqual(JSON.parse(init.body),{gisCode:gis,plotNo:'261'});
    details++;
    return new Response('Sample area');
  });
  for(const invalid of [{point:null},{point:[1]},{point:[NaN,3]},{point:['2',4]},{map:true},{plot:'261'},
    {levels:['146']},{state:'Chhattisgarh',levels:['57','08','01','028']}]){
    await assert.rejects(()=>read({...query,...invalid}),{status:400});
  }
  assert.equal(calls,0);
  assert.deepEqual(await read(query),{gis,id:parcel.id,plot:'261',info:'Sample area',record:'https://upbhulekh.gov.in/'});
  for(const bad of [{...parcel,bhucode:'another'},{...parcel,kide:'?'},{...parcel,id:''},{},null]){
    parcel=bad;
    await assert.rejects(()=>read(query),{status:404});
  }
  assert.equal(details,1);
});
