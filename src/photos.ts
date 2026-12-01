import {matchesTone} from './tones';
import type { Spec } from './specs';

export interface Crop { zoom: number; x: number; y: number }

/** 创建指定像素尺寸的离屏画布。 */
export function makeCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}
/** 将输入图片解码后再交给画布，避免读取尚未就绪的像素。 */
export async function loadImage(url: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
}
/** 求等比覆盖所需的绘制矩形，并约束平移，防止照片露边。 */
export function cropRect(width:number,height:number,targetWidth:number,targetHeight:number,crop:Crop) {
  const scale = Math.max(targetWidth/width,targetHeight/height) * crop.zoom;
  const w = width * scale, h = height * scale;
  const x = Math.max(targetWidth-w, Math.min(0,(targetWidth-w)/2 + crop.x));
  const y = Math.max(targetHeight-h, Math.min(0,(targetHeight-h)/2 + crop.y));
  return {x,y,w,h};
}
/** 预览和导出共享同一幅无辅助线的照片。 */
export function drawPhoto(canvas:HTMLCanvasElement,image:HTMLImageElement,spec:Spec,crop:Crop,background = '#ffffff'):void {
  canvas.width = spec.width;
  canvas.height = spec.height;
  const ctx = canvas.getContext('2d',{willReadFrequently:true})!;
  ctx.fillStyle = background;
  ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.imageSmoothingQuality = 'high';
  const rect = cropRect(image.naturalWidth,image.naturalHeight,spec.width,spec.height,crop);
  ctx.drawImage(image,rect.x,rect.y,rect.w,rect.h);
  crop.x = rect.x - (spec.width-rect.w)/2;
  crop.y = rect.y - (spec.height-rect.h)/2;
}
/** 利用头部两侧的背景区域初筛偏色、阴影和纹理，仍需人工检查发际线与肩部。 */
export function checkBackground(canvas:HTMLCanvasElement, spec:Spec):boolean {
  const {width,height}=canvas;
  const pixels=canvas.getContext('2d')!.getImageData(0,0,width,height).data;
  let count=0, valid=0, sum=0, squared=0;
  for(let y=0;y<height*.55;y+=5){
    for(let x=0;x<width*.12;x+=5){
      for(const sampleX of [x,width-x-1]){
        const pos=(y*width+sampleX)*4;
        const [r,g,b]=pixels.subarray(pos,pos+3);
        const light=(r+g+b)/3;
        count++;
        sum+=light;
        squared+=light*light;
        if(matchesTone(r,g,b,spec.tone)) valid++;
      }
    }
  }
  const deviation=Math.sqrt(Math.max(0,squared/count-(sum/count)**2));
  return valid/count>.96 && deviation<14;
}
/** 在 JFIF 头中标记打印密度；兼容未输出 JFIF 段的浏览器。 */
export function setDpi(bytes:Uint8Array, dpi:number):Uint8Array<ArrayBuffer> {
  const header=[255,224,0,16,74,70,73,70,0,1,1,1,dpi>>8,dpi&255,dpi>>8,dpi&255,0,0];
  if(bytes[2]===255 && bytes[3]===224 && bytes[6]===74 && bytes[7]===70){
    const result=new Uint8Array(bytes);
    result.set(header.slice(11,16),13);
    return result;
  }
  const result=new Uint8Array(bytes.length+header.length);
  result.set(bytes.subarray(0,2));
  result.set(header,2);
  result.set(bytes.subarray(2),2+header.length);
  return result;
}
/** 按模板编码 JPEG，文件过大时降低质量并再检查实际字节数。 */
export async function encodePhoto(canvas:HTMLCanvasElement,spec:Spec):Promise<Blob>{
  for(const quality of (spec.minBytes ? [1,.98,.96,.91,.85,.77,.67,.55] : [.96,.91,.85,.77,.67,.55])){
    const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/jpeg',quality));
    if(!blob)throw new Error('浏览器导出失败，请重新加载照片。');
    const bytes=setDpi(new Uint8Array(await blob.arrayBuffer()),spec.dpi);
    if(spec.minBytes && bytes.length<spec.minBytes){
      throw new Error('文件小于此渠道要求的下限，请换用细节更清晰的高分辨率原照。');
    }
    if(!spec.maxBytes || bytes.length<=spec.maxBytes)return new Blob([bytes],{type:'image/jpeg'});
  }
  throw new Error('照片文件过大，请重新拍摄后导出。');
}
/** 限制参考图分辨率，并移除原始位置等元数据。 */
export function resizePhoto(image:HTMLImageElement,limit:number):HTMLCanvasElement{
  const scale=Math.min(1,limit/Math.max(image.naturalWidth,image.naturalHeight));
  const canvas=makeCanvas(Math.max(1,Math.round(image.naturalWidth*scale)),Math.max(1,Math.round(image.naturalHeight*scale)));
  const ctx=canvas.getContext('2d')!;
  ctx.fillStyle='#fff';
  ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(image,0,0,canvas.width,canvas.height);
  return canvas;
}
