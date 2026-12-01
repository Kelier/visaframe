import './style.css';
import { renderIcons } from './icons';
import { SPECS, type Spec } from './specs';
import { checkBackground, drawPhoto, encodePhoto, loadImage, makeCanvas, type Crop } from './photos';
import { generatePhoto } from './google';

/** 根据页面中固定的标识查找控件。 */
function el<T extends HTMLElement=HTMLElement>(id:string):T{return document.getElementById(id) as T;}
const CANVAS=el<HTMLCanvasElement>('canvas');
const DIALOG=el<HTMLDialogElement>('dialog');
const FILE=el<HTMLInputElement>('file');
const COUNTRY=el<HTMLSelectElement>('country');
const ZOOM=el<HTMLInputElement>('zoom');
const OPTIONS=SPECS.map(spec=>'<option value="'+spec.code+'">'+spec.flag+'　'+spec.name+' · '+spec.english+'</option>').join('');
let spec=SPECS[0],mode:'standard'|'ai'='standard';
let sample:HTMLImageElement|null=null,original:HTMLImageElement|null=null,white:HTMLImageElement|null=null,generated:HTMLImageElement|null=null;
let crop:Crop={zoom:1,x:0,y:0},fileName='',apiKey='',toastTimer=0,revision=0,fileJob=0;
let cameraStream:MediaStream|null=null,dialogSession=0,generation:AbortController|null=null,working=false;

/** 显示可被辅助技术读取的操作反馈。 */
function notify(message:string):void{
  clearTimeout(toastTimer);
  el('toast').textContent=message;
  el('toast').classList.add('show');
  toastTimer=window.setTimeout(()=>el('toast').classList.remove('show'),4500);
}
/** 返回当前模式下正在预览的照片。 */
function currentImage(){return (mode==='ai'?generated:white)??original??sample;}
/** 还原到原始比例下的中心构图。 */
function resetCrop():void{crop={zoom:1,x:0,y:0};ZOOM.value='1';el('zoomText').textContent='100%';}
/** 根据目的地及图源更新规格、画布和操作状态。 */
function render():void{
  el('flag').textContent=spec.flag;
  el('countryText').textContent=spec.name;
  el('countryEnglish').textContent=spec.english;
  el('mm').textContent=spec.mmWidth+' × '+spec.mmHeight+' mm';
  el('bgSpec').textContent=spec.background;
  el('widthLabel').textContent=spec.mmWidth+' mm';
  el('heightLabel').textContent=spec.mmHeight+' mm';
  el('stageCode').textContent=spec.code;
  el('pixels').textContent=spec.width+' × '+spec.height+' px';
  el('presetTag').textContent=spec.name+'签证照';
  document.querySelector<HTMLElement>('.photo-area')!.style.setProperty('--ratio',String(spec.width/spec.height));
  const image=currentImage();
  if(image)drawPhoto(CANVAS,image,spec,crop);
  el('edit').hidden=!original;
  el('aiBox').hidden=mode!=='ai';
  el('privacy').hidden=mode==='ai';
  el('whiten').hidden=mode==='ai';
  el('whiten').lastChild!.textContent=white?'恢复原背景':'换白底';
  el('sourceLabel').textContent=mode==='ai'?'参考照片':'照片来源';
  el('ai').setAttribute('aria-pressed',String(mode==='ai'));
  el('standard').setAttribute('aria-pressed',String(mode==='standard'));
  el('fileName').textContent=fileName;
  const label=!original?'示例照片':mode==='ai'?(generated?'AI 参考样张':'参考原图'):white?'换底样张':'原始照片';
  el('status').querySelector('span')!.textContent=label;
  CANVAS.classList.toggle('editing',!!original);
  el<HTMLButtonElement>('generate').disabled=working;
  el('generate').querySelector('span')!.textContent=working?'正在生成…':apiKey?'生成参考照片':'配置密钥并生成';
  el<HTMLButtonElement>('whiten').disabled=working;
}
/** 切换输入或模式时取消旧请求，避免覆盖新状态。 */
function invalidate():void{
  revision++;
  generation?.abort();
  generation=null;
  working=false;
}
/** 关闭摄像头并释放本次弹窗拥有的资源。 */
function stopCamera():void{
  cameraStream?.getTracks().forEach(track=>track.stop());
  cameraStream=null;
}
/** 打开共享弹窗并返回可用于异步操作的会话序号。 */
function showDialog(title:string,html:string):number{
  stopCamera();
  dialogSession++;
  el('dialogTitle').textContent=title;
  el('dialogBody').innerHTML=html;
  if(!DIALOG.open)DIALOG.showModal();
  return dialogSession;
}
/** 关闭当前工具弹窗。 */
function closeDialog():void{stopCamera();dialogSession++;DIALOG.close();}
/** 设置新的原图，并清空与旧图关联的派生结果。 */
function applySource(image:HTMLImageElement,name:string):void{
  invalidate();
  original=image;white=null;generated=null;fileName=name;
  resetCrop();render();
}
/** 验证用户选择的文件后在本机解码。 */
async function takeFile(file?:File):Promise<void>{
  if(!file)return;
  const job=++fileJob;
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)){notify('请选择 JPG、PNG 或 WebP 图片。');return;}
  if(file.size>20*1024*1024){notify('文件超过 20 MB，请选择较小的图片。');return;}
  const url=URL.createObjectURL(file);
  try{
    const image=await loadImage(url);
    if(job!==fileJob)return;
    applySource(image,file.name);
    notify('照片已载入，可拖动预览调整位置。');
  }catch{if(job===fileJob)notify('无法读取这张照片，请重新选择。');}
  finally{URL.revokeObjectURL(url);}
}
/** 切换工作模式，原图始终保留。 */
function setMode(next:'standard'|'ai'):void{
  if(mode===next)return;
  invalidate();mode=next;resetCrop();render();
}
/** 弹出 Google 密钥设置，密钥只保存在当前页面内存中。 */
function settings():void{
  showDialog('API 设置','<p>AI 生图使用你自己的 Google Gemini API key，费用由对应的 Google 项目承担。</p><label class="field-title" for="key">Google API key</label><input class="key-input" id="key" type="password" autocomplete="off" spellcheck="false" placeholder="粘贴你的 API key"><p class="muted">密钥仅保存在当前页面内存中，刷新页面后清除。</p><a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer">前往 Google AI Studio 获取密钥 ↗</a><p class="msg" id="keyError" role="alert"></p><div class="dialog-actions"><button class="outline" id="clearKey">清除密钥</button><button class="primary" id="saveKey">保存设置</button></div>');
  const input=el<HTMLInputElement>('key');
  input.value=apiKey;
  el('clearKey').onclick=()=>{apiKey='';closeDialog();render();notify('密钥已清除。');};
  el('saveKey').onclick=()=>{
    const value=input.value.trim();
    if(!value || /\s/.test(value)){el('keyError').textContent='请输入完整的 Google API key。';input.focus();return;}
    apiKey=value;closeDialog();render();notify('Google 密钥已配置。');
  };
}
/** 查看各国模板的适用范围、图像参数及官方原文。 */
function guide():void{
  showDialog('签证照片规格指南','<label class="field-title" for="guideCountry">目的地国家</label><select class="dialog-select" id="guideCountry">'+OPTIONS+'</select><div id="guideDetails"></div>');
  const select=el<HTMLSelectElement>('guideCountry');select.value=spec.code;
  /** 更新选中目的地的官方信息。 */
  function showSpec():void{
    const item=SPECS.find(entry=>entry.code===select.value)!;
    el('guideDetails').innerHTML='<h3>'+item.scope+'</h3><div class="detail"><div><span>照片尺寸</span><b>'+item.mmWidth+' × '+item.mmHeight+' mm</b></div><div><span>本工具导出</span><b>'+item.width+' × '+item.height+' px · JPG</b></div><div><span>背景要求</span><b>'+item.background+'</b></div></div><p>'+item.notes+'</p><p class="notice">申请类别和递交方式会影响要求。提交前请核对受理使领馆的最新说明。</p><a href="'+item.url+'" target="_blank" rel="noopener noreferrer">查看官方要求 ↗</a>';
  }
  select.onchange=showSpec;showSpec();
}
/** 请求实时摄像头；若权限被拒则保留文件导入入口。 */
async function camera():Promise<void>{
  const session=showDialog('拍摄照片','<p id="cameraMessage">请允许使用摄像头，并在均匀照明的浅色背景前正对镜头。</p><video class="camera-view" id="video" autoplay muted playsinline hidden></video><div class="dialog-actions"><button id="useFile" class="outline">选择本机照片</button><button id="shutter" class="primary" disabled>拍摄照片</button></div>');
  el('useFile').onclick=()=>{closeDialog();FILE.click();};
  try{
    if(!navigator.mediaDevices?.getUserMedia)throw new Error();
    const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:1600},height:{ideal:1200}},audio:false});
    if(session!==dialogSession||!DIALOG.open){stream.getTracks().forEach(track=>track.stop());return;}
    cameraStream=stream;
    const video=el<HTMLVideoElement>('video');video.srcObject=stream;video.hidden=false;
    await video.play();
    if(session!==dialogSession)return;
    el<HTMLButtonElement>('shutter').disabled=false;
    el('shutter').onclick=async()=>{
      if(!video.videoWidth)return;
      const frame=makeCanvas(video.videoWidth,video.videoHeight);frame.getContext('2d')!.drawImage(video,0,0);
      const image=await loadImage(frame.toDataURL('image/jpeg',.97));
      if(session!==dialogSession)return;
      fileJob++;applySource(image,'摄像头拍摄');closeDialog();notify('已拍摄，可调整构图后导出。');
    };
  }catch{
    if(session===dialogSession){stopCamera();el('cameraMessage').textContent='摄像头未能开启。请检查浏览器权限和设备连接，或选择本机照片。';}
  }
}
/** 运行本地换底，并保留随时返回原片的能力。 */
async function whiten():Promise<void>{
  if(!original||working)return;
  if(white){white=null;render();return;}
  const token=revision;
  working=true;render();el('whiten').lastChild!.textContent='正在换底…';
  try{
    const {whitenBackground}=await import('./background');
    const result=await whitenBackground(original);
    if(token===revision){white=result;notify('已换为白底，请检查头发和肩部边缘。');}
  }catch(error){if(token===revision)notify(error instanceof Error && error.message.includes('轮廓')?error.message:'本机人像分割失败，请换用清晰正面照或在白墙前重新拍摄。');}
  finally{if(token===revision){working=false;render();}}
}
/** 生成参考照片，使用请求代号和中止信号避免过时的结果影响界面。 */
async function generate():Promise<void>{
  if(working)return;
  if(!apiKey){settings();return;}
  if(!original){notify('请先上传或拍摄一张参考照片。');el('upload').focus();return;}
  const prompt=el<HTMLTextAreaElement>('prompt').value.trim();
  if(!prompt){notify('请填写生成描述，例如希望的背景或光线。');el('prompt').focus();return;}
  const token=revision,controller=new AbortController();
  generation=controller;working=true;render();
  const timer=window.setTimeout(()=>controller.abort(),180000);
  try{
    let result=await generatePhoto(apiKey,original,spec,prompt,controller.signal);
    if(token!==revision)return;
    const draft=makeCanvas(spec.width,spec.height);
    drawPhoto(draft,result,spec,{zoom:1,x:0,y:0});
    const {inspectBackground,whitenBackground}=await import('./background');
    if(!await inspectBackground(draft,spec))result=await whitenBackground(result);
    if(token===revision){generated=result;resetCrop();notify('参考照片已生成，可调整构图并导出。');}
  }catch(error){
    if(token===revision)notify(controller.signal.aborted?'生成超时，请稍后重试。':error instanceof TypeError?'无法连接 Google，请检查网络后重试。':error instanceof Error?error.message:'生成失败，请重试。');
  }finally{clearTimeout(timer);if(token===revision){working=false;generation=null;render();}}
}
/** 导出前复核自动检查和人工核验项目，使用实际画布生成文件。 */
async function exportPhoto():Promise<void>{
  if(!currentImage()){notify('正在载入照片，请稍后重试。');return;}
  const isSample=!original;
  const altered=mode==='ai'?!!generated:!!white;
  let pass=checkBackground(CANVAS,spec);
  let inspectionFailed=false;
  if(pass && !isSample && !altered){
    const session=showDialog('检查照片背景','<p role="status">正在本机检查人物轮廓外的背景颜色和均匀度…</p>');
    try{
      const {inspectBackground}=await import('./background');
      pass=await inspectBackground(CANVAS,spec);
    }catch{pass=false;inspectionFailed=true;}
    if(session!==dialogSession||!DIALOG.open)return;
  }
  const isReference=isSample||altered||!pass;
  const tag=isSample?'示例照片':altered?'参考样张':!pass?'待复核照片':'签证照片';
  const note=isSample?'当前预览为示例人像。你可以下载示例，或关闭此窗口后上传自己的照片。':altered?'这张照片经过数字处理，仅供参考。正式申请请使用符合受理机构要求的近期原片。':inspectionFailed?'未能完成本机背景检测，请复核背景后重拍或保存待复核样张。':pass?'已检查识别出的背景区域，底色和均匀度通过初筛。请核对整幅照片的背景、头部比例、表情和拍摄日期。':'背景检测未通过。建议在规定颜色的纯色背景前重新拍摄。本次可保存待复核样张。';
  showDialog('导出'+tag,'<div class="detail"><div><span>目的地</span><b>'+spec.name+' · '+spec.scope+'</b></div><div><span>电子文件</span><b>'+spec.width+' × '+spec.height+' px · JPG</b></div><div><span>打印尺寸</span><b>'+spec.mmWidth+' × '+spec.mmHeight+' mm</b></div></div><p class="notice">'+note+'</p><p>'+spec.notes+'</p><a href="'+spec.url+'" target="_blank" rel="noopener noreferrer">核对官方照片要求 ↗</a>'+(!isReference?'<label class="check"><input type="checkbox" id="confirmExport">我已核对整张照片的背景及人物构图。</label>':'')+'<div class="dialog-actions"><button class="outline" id="cancelExport">返回调整</button><button class="primary" id="download" '+(!isReference?'disabled':'')+'>下载'+tag+'</button></div><p class="msg" id="exportError" role="alert"></p>');
  el('cancelExport').onclick=closeDialog;
  const button=el<HTMLButtonElement>('download');
  if(!isReference)el<HTMLInputElement>('confirmExport').onchange=(event)=>{button.disabled=!(event.target as HTMLInputElement).checked;};
  button.onclick=async()=>{
    button.disabled=true;
    try{
      const blob=await encodePhoto(CANVAS,spec);
      const href=URL.createObjectURL(blob),anchor=document.createElement('a');
      anchor.href=href;
      anchor.download=['VisaFrame',spec.code,tag,spec.width+'x'+spec.height].join('-')+'.jpg';
      document.body.append(anchor);anchor.click();anchor.remove();
      window.setTimeout(()=>URL.revokeObjectURL(href),60000);
      closeDialog();notify('照片已导出为 JPG。');
    }catch{el('exportError').textContent='照片编码失败，请重新载入照片后重试。';button.disabled=false;}
  };
}
/** 绑定拖动及键盘微调，坐标始终转换为输出照片的像素。 */
function bindCrop():void{
  let drag:{id:number;x:number;y:number}|null=null;
  CANVAS.onpointerdown=event=>{
    if(!original)return;
    drag={id:event.pointerId,x:event.clientX,y:event.clientY};
    CANVAS.setPointerCapture(event.pointerId);
  };
  CANVAS.onpointermove=event=>{
    if(!drag||drag.id!==event.pointerId)return;
    const scale=spec.width/CANVAS.getBoundingClientRect().width;
    crop.x+=(event.clientX-drag.x)*scale;crop.y+=(event.clientY-drag.y)*scale;
    drag.x=event.clientX;drag.y=event.clientY;render();
  };
  CANVAS.onlostpointercapture=()=>{drag=null;};
  CANVAS.onkeydown=event=>{
    if(!original||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.key))return;
    event.preventDefault();
    crop.x+=event.key==='ArrowLeft'?-2:event.key==='ArrowRight'?2:0;
    crop.y+=event.key==='ArrowUp'?-2:event.key==='ArrowDown'?2:0;render();
  };
  ZOOM.oninput=()=>{crop.zoom=Number(ZOOM.value);el('zoomText').textContent=Math.round(crop.zoom*100)+'%';render();};
}
/** 启动制作台。 */
async function start():Promise<void>{
  renderIcons();COUNTRY.innerHTML=OPTIONS;
  COUNTRY.onchange=()=>{invalidate();spec=SPECS.find(item=>item.code===COUNTRY.value)!;generated=null;resetCrop();render();};
  el('workspace').onclick=()=>window.scrollTo({top:0,behavior:'smooth'});
  el('guide').onclick=guide;el('settings').onclick=settings;
  el('close').onclick=closeDialog;
  DIALOG.oncancel=()=>{stopCamera();dialogSession++;};
  DIALOG.onclick=event=>{if(event.target===DIALOG){const rect=DIALOG.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)closeDialog();}};
  el('standard').onclick=()=>setMode('standard');el('ai').onclick=()=>setMode('ai');
  el('upload').onclick=()=>FILE.click();
  FILE.onchange=()=>{void takeFile(FILE.files?.[0]);FILE.value='';};
  const zone=el('upload');
  zone.ondragover=event=>{event.preventDefault();zone.classList.add('drag');};
  zone.ondragleave=()=>zone.classList.remove('drag');
  zone.ondrop=event=>{event.preventDefault();zone.classList.remove('drag');void takeFile(event.dataTransfer?.files[0]);};
  el('camera').onclick=camera;el('whiten').onclick=whiten;el('generate').onclick=generate;
  el('reset').onclick=()=>{resetCrop();render();};el('export').onclick=exportPhoto;
  el('expand').onclick=()=>{if(currentImage()){showDialog('放大预览','<img class="large-preview" id="largePhoto" alt="当前构图的照片">');el<HTMLImageElement>('largePhoto').src=CANVAS.toDataURL('image/jpeg',.96);}};
  el('help').onclick=()=>showDialog('使用帮助','<h3>制作签证照片</h3><p>选择目的地，上传正面照或使用摄像头拍摄。拖动预览调整位置，用缩放控件调整头部大小。预览尺标和蓝色裁切线只用于校对。</p><h3>拍摄与打印</h3><p>请站在均匀照明的纯色墙面前，正对镜头。导出时核对目的地要求。打印请使用页面所示尺寸并关闭自动缩放。</p><h3>AI 生成 Beta</h3><p>在 API 设置中填写 Google 密钥。选择参考照片，描述背景与光照后生成。AI 图像及数字换底样张仅供构图参考。</p>');
  window.addEventListener('pagehide',()=>{stopCamera();generation?.abort();});
  bindCrop();render();
  try{sample=await loadImage('/sample-portrait.webp');render();}catch{notify('示例照片未能载入，仍可上传自己的照片。');}
}
void start();
