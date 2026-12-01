import {loadImage,resizePhoto} from './photos';
import type {Spec} from './specs';

interface ImageBlock {type:string; data?:string; mime_type?:string}
interface Interaction {steps?:{type:string;content?:ImageBlock[]}[]}
interface GoogleFailure {error?:{details?:{reason?:string}[]}}
const INTERACTIONS_URL='https://generativelanguage.googleapis.com/v1beta/interactions';
const HTTP_ERRORS:Record<number,string>={
  400:'Google 未接受这次请求，请核对模型权限或更换参考照片。',
  401:'Google 密钥无效，请在 API 设置中重新配置。',
  403:'Google 拒绝访问，请检查此密钥的项目权限、网站限制和适用地区。',
  404:'当前 Google 项目无法访问所选生图模型，请核对模型可用性。',
  429:'Google 配额已用尽或请求过于频繁，请稍后再试。'
};

/** 读取 Google 的结构化错误原因，避免把鉴权失败误判为网络故障。 */
async function googleFailure(response:Response):Promise<Error>{
  let reason:string|undefined;
  try{
    const body:GoogleFailure|GoogleFailure[]=await response.json();
    // Google 网关可能将同一错误封装在单元素数组中。
    const failures=Array.isArray(body)?body:[body];
    reason=failures.flatMap(item=>item.error?.details??[]).find(detail=>detail.reason)?.reason;
  }catch{
    // 网关可能返回空响应或 HTML，此时仍可按 HTTP 状态提示。
  }
  const message=reason==='API_KEY_INVALID'?HTTP_ERRORS[401]:HTTP_ERRORS[response.status];
  return new Error(message??'Google 服务返回 HTTP '+response.status+'，请稍后再试。');
}

/** 通过浏览器支持的跨域请求头调用 Google，使用接口的默认响应版本。 */
export async function generatePhoto(key:string,image:HTMLImageElement,spec:Spec,prompt:string,signal:AbortSignal):Promise<HTMLImageElement>{
  const data=resizePhoto(image,1536).toDataURL('image/jpeg',.92).split(',')[1];
  const instruction='Generate a photographic composition reference of the same adult or child as the supplied photograph. Preserve identity, facial proportions, age, and skin texture. Front-facing neutral expression, visible shoulders, even lighting, uniform solid background in '+spec.fill+'. No text, stamps or border. Target country '+spec.name+'; intended crop '+spec.width+' x '+spec.height+' pixels. Additional lighting and framing preferences: '+prompt;
  const payload={
    model:'gemini-nano-banana-2.1',
    store:false,
    input:[{type:'text',text:instruction},{type:'image',mime_type:'image/jpeg',data}],
    response_format:{type:'image',aspect_ratio:spec.width===spec.height?'1:1':'3:4'}
  };

  let response:Response;
  try{
    // Google 的跨域预检允许这两个头。额外的 Api-Revision 会触发 403。
    response=await fetch(INTERACTIONS_URL,{
      method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},
      signal,body:JSON.stringify(payload)
    });
  }catch(error){
    if(signal.aborted)throw error;
    throw new Error('浏览器未能连接 Google 生图接口，请检查当前网络能否访问 generativelanguage.googleapis.com。');
  }
  if(!response.ok)throw await googleFailure(response);
  const result:Interaction|Interaction[]=await response.json();
  const interactions=Array.isArray(result)?result:[result];
  const blocks=interactions.flatMap(item=>item.steps??[]).filter(step=>step.type==='model_output').flatMap(step=>step.content??[]);
  const output=blocks.filter(block=>block.type==='image' && block.data).at(-1);
  if(!output?.data)throw new Error('Google 未返回图片，请调整描述或更换参考照片。');
  const mime=output.mime_type??'image/png';
  if(!['image/jpeg','image/webp','image/png'].includes(mime))throw new Error('返回的图片格式暂不支持。');
  return loadImage('data:'+mime+';base64,'+output.data);
}
