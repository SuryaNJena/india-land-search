import test from 'node:test';
import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';
import {makeLandReviewWorker} from '../worker/odisha.mjs';

test('Sites serves compressed static maps byte-for-byte with consistent HEAD headers', async()=>{
  const data=JSON.stringify({labels:['ଜମି','जमीन'],map:'x'.repeat(64*1024)});
  const worker=makeLandReviewWorker({assets:{
    '/atlas.json':{type:'application/json; charset=utf-8',gzip:gzipSync(data).toString('base64')},
    '/small.mjs':{type:'text/javascript',text:'export const ready=true;'}
  }});
  const response=await worker.fetch(new Request('https://example.test/atlas.json'));
  assert.equal(response.status,200);
  assert.equal(response.headers.get('content-type'),'application/json; charset=utf-8');
  assert.equal(await response.text(),data);
  const head=await worker.fetch(new Request('https://example.test/atlas.json',{method:'HEAD'}));
  assert.equal(head.headers.get('content-type'),response.headers.get('content-type'));
  assert.equal(await head.text(),'');
  assert.equal(await (await worker.fetch(new Request('https://example.test/small.mjs'))).text(),'export const ready=true;');
});

