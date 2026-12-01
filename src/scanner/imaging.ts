import {makeCanvas,resizePhoto} from '../photos';
export interface Point {x:number;y:number}
export type Corners=[Point,Point,Point,Point];

/** 返回左上、右上、右下、左下的单位坐标。 */
export function fullFrame():Corners{
  return [{x:0,y:0},{x:1,y:0},{x:1,y:1},{x:0,y:1}];
}
/** 拒绝自交、翻转及过窄的裁切区域。 */
export function validCorners(points:Corners):boolean{
  return points.every((a,i)=>{
    const b=points[(i+1)%4],c=points[(i+2)%4];
    return a.x>=0&&a.x<=1&&a.y>=0&&a.y<=1&&
      (b.x-a.x)*(c.y-b.y)-(b.y-a.y)*(c.x-b.x)>.005;
  });
}

/** 从小图中寻找与桌面边缘颜色明显不同的主体，置信度不足时保留整张照片。 */
export function findCorners(image:HTMLImageElement):Corners{
  const canvas=resizePhoto(image,220);
  const w=canvas.width,h=canvas.height;
  if(w<12||h<12)return fullFrame();
  const data=canvas.getContext('2d')!.getImageData(0,0,w,h).data;
  const border:number[][]=[[],[],[]];
  for(let y=0;y<h;y+=2){
    for(let x=0;x<w;x+=2){
      if(x>2&&x<w-3&&y>2&&y<h-3)continue;
      for(let c=0;c<3;c++)border[c].push(data[(y*w+x)*4+c]);
    }
  }
  const bg=border.map(values=>values.sort((a,b)=>a-b)[Math.floor(values.length/2)]);
  const mask=new Uint8Array(w*h);
  for(let i=0;i<mask.length;i++){
    const d=Math.max(...bg.map((color,c)=>Math.abs(color-data[i*4+c])));
    if(d>45)mask[i]=1;
  }
  // 连通区域可排除桌面零星纹理；四个方向的极值给出透视四角。
  const queue=new Int32Array(mask.length);
  let bestCount=0,best=fullFrame();
  for(let i=0;i<mask.length;i++){
    if(!mask[i])continue;
    queue[0]=i;mask[i]=0;
    let head=0,tail=1;
    const extremes=[Infinity,-Infinity,-Infinity,Infinity];
    const pts=fullFrame();
    while(head<tail){
      const index=queue[head++],x=index%w,y=Math.floor(index/w);
      const scores=[x+y,x-y,x+y,x-y];
      for(let k=0;k<4;k++){
        if((k===0||k===3)?scores[k]<extremes[k]:scores[k]>extremes[k]){
          extremes[k]=scores[k];pts[k]={x:x/(w-1),y:y/(h-1)};
        }
      }
      const neighbors=[x>0?index-1:-1,x+1<w?index+1:-1,index-w,index+w];
      for(const n of neighbors)if(n>=0&&n<mask.length&&mask[n]){mask[n]=0;queue[tail++]=n;}
    }
    if(tail<=bestCount||tail<mask.length*.22||!validCorners(pts))continue;
    const area=pts.reduce((sum,p,k)=>{const q=pts[(k+1)%4];return sum+p.x*q.y-q.x*p.y;},0)/2;
    if(area>.96||tail/(mask.length*area)<.75)continue;
    // 延展少量边距，避免紧贴证件边上的文字被切掉。
    const center=pts.reduce((s,p)=>({x:s.x+p.x/4,y:s.y+p.y/4}),{x:0,y:0});
    for(const p of pts){p.x=Math.min(1,Math.max(0,center.x+(p.x-center.x)*1.025));p.y=Math.min(1,Math.max(0,center.y+(p.y-center.y)*1.025));}
    best=pts;bestCount=tail;
  }
  return best;
}

/** 将任意凸四边形透视展平并旋转到阅读方向，双线性采样保留小字。 */
export function flatten(image:HTMLImageElement,corners:Corners,turns:number):HTMLCanvasElement{
  const source=resizePhoto(image,2600);
  const points=corners.map(p=>({x:p.x*(source.width-1),y:p.y*(source.height-1)}));
  const [a,b,c,d]=points;
  const distance=(p:Point,q:Point)=>Math.hypot(p.x-q.x,p.y-q.y);
  const width=Math.max(2,Math.round(Math.max(distance(a,b),distance(c,d))));
  const height=Math.max(2,Math.round(Math.max(distance(a,d),distance(b,c))));
  const flat=makeCanvas(width,height),ctx=flat.getContext('2d')!;
  const src=source.getContext('2d')!.getImageData(0,0,source.width,source.height).data;
  const out=ctx.createImageData(width,height);
  // 由单位矩形到源图求单应矩阵，再反向取样，避免正向绘制产生空洞。
  const dx1=b.x-c.x,dx2=d.x-c.x,dy1=b.y-c.y,dy2=d.y-c.y;
  const dx3=a.x-b.x+c.x-d.x,dy3=a.y-b.y+c.y-d.y;
  const det=dx1*dy2-dx2*dy1;
  const g=(dx3*dy2-dx2*dy3)/det,k=(dx1*dy3-dx3*dy1)/det;
  const ax=b.x-a.x+g*b.x,bx=d.x-a.x+k*d.x,ay=b.y-a.y+g*b.y,by=d.y-a.y+k*d.y;
  for(let y=0;y<height;y++){
    const v=y/(height-1);
    for(let x=0;x<width;x++){
      const u=x/(width-1),z=g*u+k*v+1;
      const sx=Math.min(source.width-1,Math.max(0,(ax*u+bx*v+a.x)/z));
      const sy=Math.min(source.height-1,Math.max(0,(ay*u+by*v+a.y)/z));
      const x0=Math.floor(sx),y0=Math.floor(sy),fx=sx-x0,fy=sy-y0;
      const i=(y0*source.width+x0)*4,j=(y0*source.width+Math.min(x0+1,source.width-1))*4;
      const dy=y0+1<source.height?source.width*4:0,pos=(y*width+x)*4;
      for(let ch=0;ch<3;ch++)out.data[pos+ch]=(src[i+ch]*(1-fx)+src[j+ch]*fx)*(1-fy)+(src[i+dy+ch]*(1-fx)+src[j+dy+ch]*fx)*fy;
      out.data[pos+3]=255;
    }
  }
  ctx.putImageData(out,0,0);
  if(!turns)return flat;
  const rotated=makeCanvas(turns%2?height:width,turns%2?width:height);
  const target=rotated.getContext('2d')!;
  target.translate(rotated.width/2,rotated.height/2);
  target.rotate(turns*Math.PI/2);
  target.drawImage(flat,-width/2,-height/2);
  return rotated;
}
