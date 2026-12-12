import test from 'node:test';
import assert from 'node:assert/strict';
import {validPhoto,mockRecognition} from '../../apps/api/src/media.ts';
import {spec} from '../../apps/api/src/openapi.ts';
const photo='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
test('reject truncated, relabeled, oversized and non-image data',()=>{
  assert.equal(validPhoto(photo),true);
  for(const bad of [photo.slice(0,-4),photo.replace('png','jpeg'),'data:image/png;base64,SGVsbG8=',photo+'a'.repeat(1600000),'demo-photo'])assert.equal(validPhoto(bad),false);
});
test('mock prediction stays inside the configured material catalog',async()=>{
  const materials=[{id:9,rate:60,name:'Giấy'},{id:12,rate:20,name:'Lon'}];
  const match=await mockRecognition.classify(photo,materials);
  assert.deepEqual(match,await mockRecognition.classify(photo,materials));
  assert.ok(materials.some(m=>m.id===match.material_id));
  assert.ok(match.confidence>0&&match.confidence<=1);
  assert.equal(match.provider,'mock');
  await assert.rejects(mockRecognition.classify(photo,[]));
});
test('API spec declares parameters and bearer or cookie on protected paths',()=>{
  assert.ok(Object.keys(spec.paths).length>=70);
  for(const [path,verbs] of Object.entries(spec.paths))for(const op of Object.values(verbs)){
    assert.deepEqual([...path.matchAll(/\{(\w+)\}/g)].map(m=>m[1]),op.parameters.map(p=>p.name));
    if(!path.startsWith('/api/auth/')&&path!=='/health') assert.ok(op.security.length);
  }
});
