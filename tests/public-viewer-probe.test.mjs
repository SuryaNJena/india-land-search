import test from 'node:test';
import assert from 'node:assert/strict';
import {publicViewerRequest,requestShape} from '../scripts/probe-public-viewer.mjs';

const origin='https://bhunaksha.assam.gov.in';
test('public viewer discovery cannot follow private, cross-origin or authenticated requests',()=>{
  assert.equal(publicViewerRequest(origin,origin+'/api/districts','xhr','GET'),true);
  assert.equal(publicViewerRequest(origin,origin+'/api/dags','fetch','POST'),true);
  assert.equal(publicViewerRequest(origin,origin+'/api/login','fetch','POST'),false);
  assert.equal(publicViewerRequest(origin,'https://127.0.0.1/api/districts','xhr','GET'),false);
  assert.equal(publicViewerRequest(origin,origin+'/tiles/2/1/2','image','GET'),false);
  assert.equal(publicViewerRequest(origin,origin+'/api/districts','xhr','DELETE'),false);
});
test('discovery logs query keys, not values, and removes opaque path segments',()=>{
  assert.deepEqual(requestShape(origin+'/api/districts?token=secret&district=10'),{
    path:'/api/districts',queryKeys:['district','token']
  });
  assert.equal(requestShape(origin+'/api/abcdefghijklmnopqrstuvwxyz1234567890/dags').path,'/api/:opaque/dags');
});

