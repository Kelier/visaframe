import './style.css';
import {loadImage,makeCanvas} from '../photos';
import {recognizeScan,releaseScanOcr} from '../scan-ocr';
import {editCorners} from './crop';
import {findCorners,flatten,fullFrame,type Corners} from './imaging';
import {arrange,classify,KINDS,PAPER,type Kind,type Layout,type ScanImage} from './layout';

type Stage='queued'|'preparing'|'waiting'|'recognizing'|'done'|'unreadable'|'ocrError';
interface DocumentPhoto extends ScanImage{
  source:string;name:string;corners:Corners|null;turns:number;revision:number;
  stage:Stage;text:string;manualKind:boolean;percent:number;
}
const STAGE_LABELS:Record<Stage,string>={
  queued:'等待处理',preparing:'正在校正',waiting:'等待 OCR',recognizing:'识别中',done:'识别完成',
  unreadable:'图片无法读取，请移除后重新导入',ocrError:'识别失败，可重试或导出影印件'
};
const TEMPLATE='<section class="scan-heading"><div class="scan-kicker">DOCUMENT SCANNER</div><h1>证件扫描工作台</h1><p>批量导入手拍照片，校正边缘、识别文字并拼成 A4 扫描件。</p></section>'+
  '<div class="scan-columns"><section class="panel"><div class="panel-heading"><h2>扫描材料</h2><span class="status" id="scanCount">0 张</span></div>'+
  '<button class="drop scan-drop" id="scanUpload"><strong>选择或拖入多张证件照片</strong><small>JPG、PNG、WebP · 每张最大 20 MB</small></button><input id="scanFiles" type="file" multiple accept="image/jpeg,image/png,image/webp" hidden>'+
  '<p class="muted">支持身份证双面、户口本各页、护照资料页。首次识别会加载本机 OCR 引擎。</p>'+
  '<div id="scanRows" class="scan-rows"></div><div id="scanNotice" class="scan-message" role="status"></div>'+
  '</section><section class="panel scan-preview"><div class="panel-heading"><h2>A4 拼版预览</h2><span id="scanPages" class="status">0 页</span></div>'+
  '<label class="field-title" for="scanLayout">排版方式</label><select id="scanLayout" class="dialog-select"><option value="auto">按证件类型自动拼版</option><option value="single">每页一张</option><option value="double">每页两张 · 上下拼接</option></select>'+
  '<p id="scanLayoutHint" class="muted"></p><div class="scan-board"><div id="scanPaper" class="scan-paper" aria-label="当前 A4 页预览"></div></div>'+
  '<div class="scan-pager"><button class="outline" id="scanPrev">上一页</button><span id="scanPageNumber">0 / 0</span><button class="outline" id="scanNext">下一页</button></div>'+
  '<label class="check"><input id="scanTextLayer" type="checkbox" checked>将已识别文字嵌入 PDF，可搜索与复制</label>'+
  '<button class="primary" id="scanExport" disabled>导出 PDF</button><div class="privacy">照片与识别文字只在当前页面处理，刷新后清除。</div></section></div>';

/** 挂载一次工作台；同一页面内往返两个板块会保留批次。 */
export function mountScanner(root:HTMLElement):void{
  if(root.dataset.mounted)return;
  root.dataset.mounted='true';root.innerHTML=TEMPLATE;
  const items:DocumentPhoto[]=[];
  let nextId=1,pageIndex=0,preparing=false,recognizing=false,exporting=false;
  /** 查找当前板块的控件。 */
  function part<T extends HTMLElement=HTMLElement>(id:string):T{return root.querySelector<T>('#'+id)!;}
  const rows=part('scanRows'),paper=part('scanPaper'),files=part<HTMLInputElement>('scanFiles');
  const layout=part<HTMLSelectElement>('scanLayout'),exportButton=part<HTMLButtonElement>('scanExport');
  /** 显示当前批次的操作结果。 */
  function message(text:string):void{part('scanNotice').textContent=text;}
  /** 仅接受仍存在且未被旋转或重新裁切的任务结果。 */
  function current(item:DocumentPhoto,version:number):boolean{return items.includes(item)&&item.revision===version;}
  /** 创建批次操作按钮并提供对应材料名称以便读屏。 */
  function action(label:string,item:DocumentPhoto,fn:()=>void,disabled=false):HTMLButtonElement{
    const button=document.createElement('button');button.type='button';button.textContent=label;
    button.className='scan-action';button.disabled=disabled||exporting;
    button.setAttribute('aria-label',label+' · '+item.name);button.onclick=fn;return button;
  }
  /** 将已经校正的材料按当前模板分页。 */
  function sheets(){return arrange(items.filter(item=>item.url),layout.value as Layout);}
  /** 根据同一份毫米坐标绘制页面缩略图。 */
  function preview():void{
    const pages=sheets();pageIndex=Math.max(0,Math.min(pageIndex,pages.length-1));
    paper.replaceChildren();
    if(!pages.length){
      const empty=document.createElement('div');empty.className='empty-paper';
      empty.innerHTML='<b>A4</b><span>导入照片后预览拼版</span>';paper.append(empty);
    }
    for(const placement of pages[pageIndex]??[]){
      const img=document.createElement('img');img.src=placement.item.url;img.alt=KINDS[placement.item.kind];
      img.style.left=placement.x/PAPER.width*100+'%';img.style.top=placement.y/PAPER.height*100+'%';
      img.style.width=placement.w/PAPER.width*100+'%';img.style.height=placement.h/PAPER.height*100+'%';paper.append(img);
    }
    part('scanPages').textContent=pages.length+' 页';
    part('scanPageNumber').textContent=(pages.length?pageIndex+1:0)+' / '+pages.length;
    part<HTMLButtonElement>('scanPrev').disabled=pageIndex===0;
    part<HTMLButtonElement>('scanNext').disabled=pageIndex>=pages.length-1;
    const hints:Record<string,string>={auto:'相邻的身份证人像面与国徽面合为一页，连续户口本每两张一页，护照资料页单独成页。',single:'每张照片独占一页，并按比例居中放置。',double:'每两张照片按材料顺序上下拼接，最后的单张独占一页。'};
    part('scanLayoutHint').textContent=hints[layout.value];
    const needsText=part<HTMLInputElement>('scanTextLayer').checked;
    const pending=items.some(item=>['queued','preparing','waiting','recognizing'].includes(item.stage));
    exportButton.disabled=exporting||!pages.length||items.some(item=>!item.url)||(needsText&&pending);
    exportButton.textContent=exporting?'正在导出…':needsText&&pending?'等待文字识别…':'导出 PDF';
  }
  /** 更新材料类型、顺序和编辑操作，文件名及 OCR 文字只以文本插入。 */
  function render():void{
    rows.replaceChildren();part('scanCount').textContent=items.length+' 张';
    layout.disabled=exporting;part<HTMLInputElement>('scanTextLayer').disabled=exporting;part<HTMLButtonElement>('scanUpload').disabled=exporting;
    items.forEach((item,index)=>{
      const row=document.createElement('article');row.className='scan-row';
      const thumb=document.createElement('img');thumb.src=item.url||item.source;thumb.alt='材料 '+(index+1)+' 缩略图';
      const body=document.createElement('div');body.className='scan-row-body';
      const name=document.createElement('strong');name.textContent=(index+1)+'. '+item.name;name.title=item.name;
      const status=document.createElement('small');status.id='scan-progress-'+item.id;
      status.textContent=item.stage==='done'&&!item.text?'未识别到文字，可手动分类':STAGE_LABELS[item.stage]+(item.stage==='recognizing'?' '+item.percent+'%':'');
      const select=document.createElement('select');select.setAttribute('aria-label','证件类型 · '+item.name);
      for(const [value,label] of Object.entries(KINDS)){select.add(new Option(label,value));}
      select.value=item.kind;select.disabled=exporting;
      select.onchange=()=>{item.kind=select.value as Kind;item.manualKind=true;preview();};
      const controls=document.createElement('div');controls.className='scan-actions';
      /** 调整某张照片的位置。 */
      function reorder(offset:number):void{
        items.splice(index,1);items.splice(index+offset,0,item);render();
      }
      controls.append(action('上移',item,()=>reorder(-1),index===0),action('下移',item,()=>reorder(1),index===items.length-1));
      controls.append(action('旋转',item,()=>{item.turns=(item.turns+1)%4;refreshImage(item);},!item.url));
      controls.append(action('校正四角',item,()=>{
        void editCorners(item.source,item.corners??fullFrame(),corners=>{item.corners=corners;refreshImage(item);})
          .catch(()=>message('原图载入失败，请重新导入。'));
      },!item.corners));
      if(item.text)controls.append(action('查看文字',item,()=>showText(item)));
      if(item.stage==='ocrError'||item.stage==='done'&&!item.text)controls.append(action('重试识别',item,()=>{item.stage='waiting';render();void runOcr();}));
      controls.append(action('移除',item,()=>{
        items.splice(index,1);URL.revokeObjectURL(item.source);if(item.url)URL.revokeObjectURL(item.url);render();
      }));
      body.append(name,status,select,controls);row.append(thumb,body);rows.append(row);
    });preview();
  }
  /** 在只读弹窗展示用户可复制的 OCR 原文。 */
  function showText(item:DocumentPhoto):void{
    const dialog=document.createElement('dialog');dialog.setAttribute('aria-label','识别文字');
    dialog.innerHTML='<div class="dialog-head"><h2>识别文字</h2><button class="outline">关闭</button></div><p>可选中文字复制。证件号码和姓名请对照原件核对。</p><textarea rows="10" readonly aria-label="OCR 识别结果"></textarea>';
    dialog.querySelector('textarea')!.value=item.text;dialog.querySelector('button')!.onclick=()=>dialog.close();
    dialog.onclose=()=>dialog.remove();document.body.append(dialog);dialog.showModal();
  }
  /** 对照片编辑后作废旧文字和旧预览，防止文字层与图像错位。 */
  function refreshImage(item:DocumentPhoto):void{
    item.revision++;item.stage='queued';item.text='';item.textPdf=null;
    if(item.url){URL.revokeObjectURL(item.url);item.url='';}
    if(!item.manualKind)item.kind='unknown';
    render();void prepareImages();
  }
  /** 每次只解码并校正一张原照，避免大批次同时占用画布内存。 */
  async function prepareImages():Promise<void>{
    if(preparing)return;preparing=true;
    try{
      let item:DocumentPhoto|undefined;
      while((item=items.find(candidate=>candidate.stage==='queued'))){
        const version=item.revision;item.stage='preparing';render();
        try{
          const image=await loadImage(item.source);
          if(!current(item,version))continue;
          if(image.naturalWidth<2||image.naturalHeight<2)throw new Error('图片无有效面积');
          item.corners??=findCorners(image);
          const canvas=flatten(image,item.corners,item.turns);
          const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/jpeg',.94));
          if(!current(item,version))continue;
          if(!blob)throw new Error('无法编码扫描图像');
          item.url=URL.createObjectURL(blob);item.width=canvas.width;item.height=canvas.height;
          item.stage='waiting';render();void runOcr();
        }catch{if(current(item,version))item.stage='unreadable';}
      }
    }finally{preparing=false;render();}
  }
  /** 串行运行 OCR，用识别出的关键词选择模板，优先保留人工指定的类型。 */
  async function runOcr():Promise<void>{
    if(recognizing)return;recognizing=true;
    try{
      let item:DocumentPhoto|undefined;
      while((item=items.find(candidate=>candidate.stage==='waiting'))){
        const active=item,version=item.revision;item.stage='recognizing';item.percent=0;render();
        try{
          const image=await loadImage(item.url);
          if(!current(item,version))continue;
          const canvas=makeCanvas(item.width,item.height);canvas.getContext('2d')!.drawImage(image,0,0);
          const result=await recognizeScan(canvas,percent=>{
            if(!current(active,version))return;
            active.percent=percent;
            const status=root.querySelector('#scan-progress-'+active.id);
            if(status)status.textContent='识别中 '+percent+'%';
          });
          if(!current(item,version))continue;
          item.text=result.text;item.textPdf=item.text?result.textPdf:null;
          if(!item.manualKind)item.kind=classify(item.text);
          item.stage='done';
        }catch{if(current(item,version))item.stage='ocrError';}
        render();
      }
    }finally{
      try{await releaseScanOcr();}finally{
        recognizing=false;render();
        if(items.some(item=>item.stage==='waiting'))void runOcr();
      }
    }
  }
  /** 导入有效图片，保留选择顺序，单个无效文件不影响其他材料。 */
  function addFiles(list:File[]):void{
    if(exporting)return;
    let rejected=0;
    for(const file of list){
      if(!['image/jpeg','image/png','image/webp'].includes(file.type)||!file.size||file.size>20*1024*1024){rejected++;continue;}
      items.push({id:nextId++,name:file.name,source:URL.createObjectURL(file),url:'',kind:'unknown',width:1,height:1,
        turns:0,corners:null,revision:0,stage:'queued',text:'',textPdf:null,manualKind:false,percent:0});
    }
    message(rejected?'已跳过 '+rejected+' 个文件，请使用 20 MB 以内的 JPG、PNG 或 WebP。':'');
    render();void prepareImages();
  }
  const upload=part('scanUpload');
  upload.onclick=()=>files.click();
  files.onchange=()=>{addFiles(Array.from(files.files??[]));files.value='';};
  upload.ondragover=e=>{e.preventDefault();upload.classList.add('drag');};
  upload.ondragleave=()=>upload.classList.remove('drag');
  upload.ondrop=e=>{e.preventDefault();upload.classList.remove('drag');addFiles(Array.from(e.dataTransfer?.files??[]));};
  layout.onchange=()=>{pageIndex=0;preview();};
  part('scanPrev').onclick=()=>{pageIndex--;preview();};part('scanNext').onclick=()=>{pageIndex++;preview();};
  part('scanTextLayer').onchange=preview;
  exportButton.onclick=async()=>{
    if(exportButton.disabled)return;
    // 固定导出瞬间的页序和文字层，避免后台识别完成后影响此次下载。
    const includeText=part<HTMLInputElement>('scanTextLayer').checked;
    const snapshot=sheets().map(sheet=>sheet.map(box=>({...box,item:{...box.item,textPdf:includeText?box.item.textPdf:null}})));
    exporting=true;render();
    try{
      const {exportSheets}=await import('./pdf');
      const blob=await exportSheets(snapshot);const url=URL.createObjectURL(blob);
      const link=document.createElement('a');link.href=url;link.download='VisaFrame-证件扫描件.pdf';document.body.append(link);link.click();link.remove();
      window.setTimeout(()=>URL.revokeObjectURL(url),60000);
      message('已导出 '+snapshot.length+' 页 A4 PDF。');
    }catch{message('PDF 导出失败，可取消文字层再试一次。');}
    finally{exporting=false;render();}
  };
  render();
}
