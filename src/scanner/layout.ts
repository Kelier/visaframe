export const KINDS = {
  unknown: '待分类',
  idFront: '身份证 · 人像面',
  idBack: '身份证 · 国徽面',
  household: '户口本',
  passport: '护照'
} as const;
export type Kind = keyof typeof KINDS;
export type Layout = 'auto' | 'single' | 'double';
export interface ScanImage {
  id:number;
  kind:Kind;
  width:number;
  height:number;
  url:string;
  textPdf:Uint8Array|null;
}
export interface Placement {
  item:ScanImage;
  x:number;
  y:number;
  w:number;
  h:number;
}
export const PAPER = {width:210,height:297};

/** 根据版面特征分类，未能辨别时交由用户选择。 */
export function classify(text:string):Kind{
  const compact=text.replace(/\s/g,'').toUpperCase();
  if(/居民户口簿|人口登记卡|常住人口|户主|户别|户籍|与户主关系|户口专用/.test(compact))return 'household';
  if(/护照|護照|PASSPORT|P<[A-Z]{3}/.test(compact))return 'passport';
  if(/公民身份号码|公民身份号|身份号码|\d{17}[0-9X]/.test(compact)||(/姓名/.test(compact)&&/民族/.test(compact)))return 'idFront';
  if(/签发机|有效期限|居民身份证/.test(compact))return 'idBack';
  return 'unknown';
}

/** 自动拼版仅合并相邻的互补证件面，保留用户指定的材料顺序。 */
function shareSheet(first:Kind,next:Kind):boolean{
  return first==='household'&&next==='household' ||
    first==='idFront'&&next==='idBack' || first==='idBack'&&next==='idFront';
}

/** 使用毫米坐标生成预览与导出共享的 A4 排版，等比放置完整图像。 */
export function arrange(items:ScanImage[],layout:Layout):Placement[][]{
  const sheets:Placement[][]=[];
  for(let i=0;i<items.length;){
    const group=[items[i++]];
    if(i<items.length && (layout==='double'||layout==='auto'&&shareSheet(group[0].kind,items[i].kind)))group.push(items[i++]);
    const slotHeight=group.length===2?127:265;
    sheets.push(group.map((item,index)=>{
      const isCard=item.kind==='idFront'||item.kind==='idBack';
      // 自动模式下身份证以卡片宽度排版，护照和户口本保留更大的阅读尺寸。
      const maxWidth=layout==='auto'&&isCard?85.6:182;
      const scale=Math.min(maxWidth/item.width,slotHeight/item.height);
      const w=item.width*scale,h=item.height*scale;
      const center=group.length===1?148.5:index===0?83:214;
      return {item,w,h,x:(PAPER.width-w)/2,y:center-h/2};
    }));
  }
  return sheets;
}
