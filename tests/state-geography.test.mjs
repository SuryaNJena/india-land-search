import assert from 'node:assert/strict';
import test from 'node:test';
import {placeKey,lookupPlace} from '../dist/shared-villages.mjs';
import {readVillageDirectory,geographyFor} from '../dist/state-geography.mjs';

test('shared village identity and Odisha portal codes stay scoped to the source state',()=>{
  const odisha={id:'100',state:'Odisha',portalCode:'3-11-102'};
  const cg={...odisha,state:'Chhattisgarh'};
  assert.notEqual(placeKey(odisha),placeKey(cg));
  assert.notEqual(placeKey({...cg,tehsil:'One',village:'A'}),placeKey({...cg,tehsil:'Two',village:'A'}));
  assert.equal(lookupPlace(odisha).villageCode,'102');
  assert.equal(lookupPlace(cg),undefined);
});

test('discovery loads a state catalog and attributes it independently of the Odisha catalog',async()=>{
  assert.ok(geographyFor('Chhattisgarh').districts);
  assert.ok(geographyFor('Uttar Pradesh').districts);
  assert.equal(geographyFor('Chhattisgarh').districts,'region-cg-districts.json');
  const loads=[];
  const payload=await readVillageDirectory('Chhattisgarh',filename=>{
    loads.push(filename);
    return {rows:[['439781','Adhchara','Kabirdham','Pandariya','382',816874,221450]]};
  });
  assert.deepEqual(loads,['region-cg-villages.json']);
  assert.equal(payload.rows[0].state,'Chhattisgarh');
  assert.equal(payload.rows[0].districtCode,'382');
  assert.equal(payload.rows[0].village,'Adhchara');
  assert.match(payload.source,/Survey of India/);
});

test('the README lists every supported jurisdiction and every advertised district asset exists',async()=>{
  const {readFile}=await import('node:fs/promises');
  const {portals}=await import('../dist/portals.mjs');
  assert.equal(portals.length,36);
  assert.equal(new Set(portals.map(p=>p.name)).size,36);
  assert.ok(portals.filter(p=>p.map).length>=22);
  assert.ok(portals.every(p=>!p.record.includes('/State-RoR-Web')),'Every jurisdiction points to a government service or authority');
  const readme=await readFile(new URL('../README.md',import.meta.url),'utf8');
  const listed=[...readme.matchAll(/^\| ([^|]+?) \| (?:Yes|—) \|/gm)].map(match=>match[1]);
  assert.deepEqual(listed.slice(0,3),['Odisha','Chhattisgarh','Bihar']);
  assert.deepEqual([...listed].sort(),portals.map(p=>p.name).sort());
  await Promise.all(portals.map(async ({name})=>{
    const config=geographyFor(name);
    const district=JSON.parse(await readFile(new URL('../dist/'+config.districts,import.meta.url),'utf8'));
    assert.ok(district.length,'No reference districts for '+name);
    if (config.catalog) {
      await readFile(new URL('../dist/'+config.catalog,import.meta.url));
    }
  }));
});


test('each new reference village layer has a district index and decodes real village shapes',async()=>{
  const {readFile}=await import('node:fs/promises');
  const {boundaryPlace}=await import('../dist/odisha-boundaries.mjs');
  for (const state of ['Bihar','Jharkhand','Rajasthan','Uttar Pradesh']) {
    const config=geographyFor(state);
    assert.equal(config.outlines,true,state);
    const read=async file=>JSON.parse(await readFile(new URL('../dist/'+file,import.meta.url),'utf8'));
    const outlineDistricts=await read('region-'+config.code+'-outline-index.json');
    assert.ok(outlineDistricts.length>1,state);
    const districts=await read(config.districts);
    for (const code of outlineDistricts) {
      assert.ok(districts.some(d=>d.code===code),state+' '+code);
      const rows=await read('region-'+config.code+'-boundaries-'+code+'.json');
      assert.ok(rows.length>0);
      assert.equal(new Set(rows.map(row=>JSON.stringify(row.slice(0,3)))).size,rows.length,'Multipart villages share one boundary record');
      const village=boundaryPlace(rows[0],'District',state,code);
      assert.equal(village.state,state);
      assert.ok(village.polygons[0][0].length>=4);
      assert.deepEqual(village.polygons[0][0][0],village.polygons[0][0].at(-1));
      assert.ok(village.polygons[0][0].every(([lon,lat])=>lon>65&&lon<100&&lat>5&&lat<40));
    }
  }
});
