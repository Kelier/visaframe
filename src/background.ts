import { ImageSegmenter } from '@mediapipe/tasks-vision';
import wasmLoaderPath from '../node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_nosimd_internal.js?url';
import wasmBinaryPath from '../node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_nosimd_internal.wasm?url';
import {loadImage,makeCanvas,resizePhoto} from './photos';
import type {Spec} from './specs';

/** 获取独立的前景概率图，释放模型和推理结果持有的内存。 */
async function segmentPerson(canvas:HTMLCanvasElement){
  const segmenter=await ImageSegmenter.createFromOptions({wasmLoaderPath,wasmBinaryPath},{
    baseOptions:{modelAssetPath:'/models/selfie.tflite'},runningMode:'IMAGE',outputConfidenceMasks:true,outputCategoryMask:false
  });
  try{
    const result=segmenter.segment(canvas);
    try{
      const mask=result.confidenceMasks?.at(-1);
      if(!mask)throw new Error('未能识别人物轮廓。');
      const confidence=mask.getAsFloat32Array().slice();
      let personPixels=0;
      for(const value of confidence)if(value>.5)personPixels++;
      const fraction=personPixels/confidence.length;
      if(fraction<.025||fraction>.98)throw new Error('人像轮廓不清晰，请使用正面半身照。');
      return {width:mask.width,height:mask.height,confidence};
    }finally{result.close();}
  }finally{segmenter.close();}
}

/** 对高置信度背景区域检测亮度、色偏和均匀性，避开头发及衣领边缘。 */
export async function inspectBackground(canvas:HTMLCanvasElement,spec:Spec):Promise<boolean>{
  const mask=await segmentPerson(canvas);
  const aligned=makeCanvas(mask.width,mask.height);
  const ctx=aligned.getContext('2d')!;
  ctx.drawImage(canvas,0,0,mask.width,mask.height);
  const pixels=ctx.getImageData(0,0,mask.width,mask.height).data;
  const threshold=spec.code==='SG'?240:spec.code==='US'?220:190;
  let total=0,valid=0,sum=0,squares=0;
  for(let i=0;i<mask.confidence.length;i++){
    if(mask.confidence[i]>.04)continue;
    const pos=i*4,r=pixels[pos],g=pixels[pos+1],b=pixels[pos+2];
    const light=(r+g+b)/3;
    total++;sum+=light;squares+=light*light;
    if(light>=threshold && Math.max(r,g,b)-Math.min(r,g,b)<(spec.code==='SG'?14:30))valid++;
  }
  return total>mask.confidence.length*.04 && valid/total>.975 && squares/total-(sum/total)**2<150;
}

/** 使用本机人像分割模型将人物轮廓之外的区域合成为纯白色。 */
export async function whitenBackground(image:HTMLImageElement):Promise<HTMLImageElement>{
  const canvas=resizePhoto(image,1800);
  const mask=await segmentPerson(canvas);
  const alphaCanvas=makeCanvas(mask.width,mask.height);
  const alphaCtx=alphaCanvas.getContext('2d')!;
  const maskPixels=alphaCtx.createImageData(mask.width,mask.height);
  for(let i=0;i<mask.confidence.length;i++){
    // 平滑边缘，同时保留头发和衣领的半透明细节。
    const alpha=Math.max(0,Math.min(1,(mask.confidence[i]-.1)/.8));
    maskPixels.data[i*4+3]=Math.round(255*alpha);
  }
  alphaCtx.putImageData(maskPixels,0,0);
  const ctx=canvas.getContext('2d')!;
  ctx.globalCompositeOperation='destination-in';
  ctx.drawImage(alphaCanvas,0,0,canvas.width,canvas.height);
  ctx.globalCompositeOperation='destination-over';
  ctx.fillStyle='#fff';
  ctx.fillRect(0,0,canvas.width,canvas.height);
  return loadImage(canvas.toDataURL('image/png'));
}
