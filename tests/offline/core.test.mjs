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
import {guides,stepsFor,placement,guideKey} from '../../apps/mobile/features/household/guides.ts';
test('all 27 steps are unique, contextual and scoped by account',()=>{
 assert.equal(new Set(guides.map(g=>g.id)).size,27);
 assert.deepEqual(stepsFor('008').map(g=>g.id),['G01','G02','G03','G27']);
 assert.deepEqual(stepsFor('012').map(g=>g.id),['G04','G09']);
 assert.notEqual(guideKey(1),guideKey(2));
});
test('tooltip switches sides and respects system insets',()=>{
 assert.equal(placement(180,178,884,230,44,24),374);
 assert.ok(placement(770,80,884,230,44,24)+230<770);
 assert.ok(placement(90,155,360,230,20,20)>=32);
});
