import type {BackgroundTone} from './catalog-types';

/** 用同一组亮度与色偏阈值检查取景边缘和模型识别的背景。 */
export function matchesTone(r:number,g:number,b:number,tone:BackgroundTone):boolean{
  const light=(r+g+b)/3;
  const spread=Math.max(r,g,b)-Math.min(r,g,b);
  switch(tone){
    case 'white': return light>=240 && spread<14;
    case 'off-white': return light>=220 && spread<28;
    case 'gray': return light>=175 && light<=240 && spread<22;
    case 'light': return light>=190 && spread<30;
  }
}
