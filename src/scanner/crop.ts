import {loadImage} from '../photos';
import {findCorners,fullFrame,validCorners,type Corners,type Point} from './imaging';

/** 打开四角校正器；所有坐标都相对于未旋转的原始照片。 */
export async function editCorners(url:string,initial:Corners,onApply:(corners:Corners)=>void):Promise<void>{
  const image=await loadImage(url);
  const dialog=document.createElement('dialog');
  dialog.className='scan-dialog';
  dialog.setAttribute('aria-label','校正证件四角');
  dialog.innerHTML='<div class="dialog-head"><h2>校正证件四角</h2><button class="outline crop-close">关闭</button></div><p>拖动四个角点贴合证件边缘。也可聚焦角点后使用方向键微调。</p><div class="crop-stage"><img alt="原始照片"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon/></svg></div><div class="dialog-actions"><button class="outline" data-crop="reset">保留整图</button><button class="outline" data-crop="detect">查找边缘</button><button class="primary" data-crop="apply">应用校正</button></div>';
  document.body.append(dialog);
  const stage=dialog.querySelector<HTMLElement>('.crop-stage')!;
  stage.style.aspectRatio=image.naturalWidth+'/'+image.naturalHeight;
  stage.style.width='min(100%, '+(image.naturalWidth/image.naturalHeight*48)+'dvh)';
  stage.querySelector('img')!.src=url;
  let points=initial.map(p=>({...p})) as Corners;
  const handles:HTMLButtonElement[]=[];
  /** 重新绘制顶点及半透明的保留区域。 */
  function paint():void{
    stage.querySelector('polygon')!.setAttribute('points',points.map(p=>p.x*100+','+p.y*100).join(' '));
    handles.forEach((button,i)=>{button.style.left=points[i].x*100+'%';button.style.top=points[i].y*100+'%';});
  }
  /** 仅接收边界内的有效四边形。 */
  function move(index:number,p:Point):void{
    const next=points.slice() as Corners;
    next[index]={x:Math.min(1,Math.max(0,p.x)),y:Math.min(1,Math.max(0,p.y))};
    if(validCorners(next)){points=next;paint();}
  }
  ['左上','右上','右下','左下'].forEach((name,i)=>{
    const handle=document.createElement('button');
    handle.type='button';handle.className='crop-handle';handle.setAttribute('aria-label','调整'+name+'角');
    stage.append(handle);handles.push(handle);
    handle.onpointerdown=e=>{handle.setPointerCapture(e.pointerId);};
    handle.onpointermove=e=>{
      if(!handle.hasPointerCapture(e.pointerId))return;
      const rect=stage.getBoundingClientRect();
      move(i,{x:(e.clientX-rect.left)/rect.width,y:(e.clientY-rect.top)/rect.height});
    };
    handle.onkeydown=e=>{
      const offsets:Record<string,Point>={ArrowLeft:{x:-.003,y:0},ArrowRight:{x:.003,y:0},ArrowUp:{x:0,y:-.003},ArrowDown:{x:0,y:.003}};
      const offset=offsets[e.key];if(!offset)return;
      e.preventDefault();move(i,{x:points[i].x+offset.x,y:points[i].y+offset.y});
    };
  });
  dialog.querySelector<HTMLButtonElement>('.crop-close')!.onclick=()=>dialog.close();
  dialog.querySelector<HTMLButtonElement>('[data-crop=reset]')!.onclick=()=>{points=fullFrame();paint();};
  dialog.querySelector<HTMLButtonElement>('[data-crop=detect]')!.onclick=()=>{points=findCorners(image);paint();};
  dialog.querySelector<HTMLButtonElement>('[data-crop=apply]')!.onclick=()=>{onApply(points);dialog.close();};
  dialog.onclose=()=>dialog.remove();paint();dialog.showModal();
}
