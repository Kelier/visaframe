import {loadImage,resizePhoto} from './photos';
import type {Spec} from './specs';
interface ImageBlock {type:string; data?:string; mime_type?:string}
interface Interaction {steps?:{type:string;content?:ImageBlock[]}[];error?:{message?:string}}

/** 直接调用 Google 原生图像接口，密钥仅在请求头中使用。 */
export async function generatePhoto(key:string,image:HTMLImageElement,spec:Spec,prompt:string,signal:AbortSignal):Promise<HTMLImageElement>{
  const data=resizePhoto(image,1536).toDataURL('image/jpeg',.92).split(',')[1];
  const instruction='Generate a photographic composition reference of the same adult or child as the supplied photograph. Preserve identity, facial proportions, age, and skin texture. Front-facing neutral expression, visible shoulders, even lighting, uniform solid background in '+spec.fill+'. No text, stamps or border. Target country '+spec.name+'; intended crop '+spec.width+' x '+spec.height+' pixels. Additional lighting and framing preferences: '+prompt;
  const response=await fetch('https://generativelanguage.googleapis.com/v1beta/interactions',{
    method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key,'Api-Revision':'2026-05-20'},signal,
    body:JSON.stringify({model:'gemini-nano-banana-2.1',store:false,input:[{type:'text',text:instruction},{type:'image',mime_type:'image/jpeg',data}],response_format:{type:'image',aspect_ratio:spec.width===spec.height?'1:1':'3:4'}})
  });
  if(!response.ok){
    const errors:Record<number,string>={400:'请求未通过，请检查密钥、模型权限或更换参考照片。',401:'密钥无效，请重新配置。',403:'密钥无权使用此模型，请检查 Google 项目权限、账单或地区。',429:'Google 配额已用尽或请求过于频繁，请稍后再试。'};
    throw new Error(errors[response.status]??'Google 服务暂时不可用，请稍后重试。');
  }
  const result:Interaction=await response.json();
  const blocks=result.steps?.filter(step=>step.type==='model_output').flatMap(step=>step.content??[]);
  const output=blocks?.filter(block=>block.type==='image' && block.data).at(-1);
  if(!output?.data)throw new Error('Google 未返回图片，请调整描述或更换参考照片。');
  const mime=output.mime_type??'image/png';
  if(!['image/jpeg','image/webp','image/png'].includes(mime))throw new Error('返回的图片格式暂不支持。');
  return loadImage('data:'+mime+';base64,'+output.data);
}
