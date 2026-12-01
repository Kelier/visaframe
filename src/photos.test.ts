import { cropRect, setDpi } from './photos';
import { SPECS } from './specs';

describe('裁切与打印密度',()=>{
  test.each(SPECS)('$name 的输出区域完全由原照片覆盖',spec=>{
    const rect=cropRect(1600,1000,spec.width,spec.height,{zoom:1.25,x:9999,y:-9999});
    expect(rect.x).toBeLessThanOrEqual(0);
    expect(rect.y).toBeLessThanOrEqual(0);
    expect(rect.x+rect.w).toBeGreaterThanOrEqual(spec.width);
    expect(rect.y+rect.h).toBeGreaterThanOrEqual(spec.height);
    expect(rect.w/rect.h).toBeCloseTo(1.6);
  });
  test('补写与更新 JFIF 密度均保留 JPEG 内容',()=>{
    const original=new Uint8Array([255,216,255,219,1,2,3,255,217]);
    const tagged=setDpi(original,300);
    expect([...tagged.slice(13,18)]).toEqual([1,1,44,1,44]);
    expect([...tagged.slice(20)]).toEqual([...original.slice(2)]);
    const updated=setDpi(tagged,290);
    expect(updated.length).toBe(tagged.length);
    expect([...updated.slice(13,18)]).toEqual([1,1,34,1,34]);
  });
});
