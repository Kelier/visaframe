import type { Region } from './catalog-types';
import { REGIONS, SPECS, searchDestinations, type Spec } from './specs';

/** 在目的地对话框内建立可筛选的按钮列表，输入关键词时保留键盘焦点。 */
export function mountPicker(root:HTMLElement,current:Spec,onPick:(item:Spec)=>void):void {
  root.innerHTML='<label class="field-title" for="destinationSearch">搜索目的地</label><input type="search" class="key-input" id="destinationSearch" placeholder="输入国家、英文名、代码或「申根」" autocomplete="off"><div class="region-filters" aria-label="按地区筛选"></div><p class="match-count" role="status"></p><div class="country-results"></div>';
  const input=root.querySelector<HTMLInputElement>('input')!;
  const filters=root.querySelector<HTMLElement>('.region-filters')!;
  const results=root.querySelector<HTMLElement>('.country-results')!;
  const count=root.querySelector<HTMLElement>('.match-count')!;
  let region: Region|undefined;
  const choices=[undefined,...REGIONS.filter(group=>SPECS.some(item=>item.region===group))];
  /** 先列出常用入口，其余按中文名称排序。 */
  function draw():void {
    const items=searchDestinations(input.value,region);
    const preferred=['SCHENGEN','US','JP','KR','FR','RU','TH','SG'];
    const rank=(item:Spec)=>{const index=preferred.indexOf(item.code);return index<0?preferred.length:index;};
    items.sort((a,b)=>rank(a)-rank(b)||a.name.localeCompare(b.name,'zh-CN'));
    count.textContent=items.length?'共 '+items.length+' 个模板':'未找到匹配的目的地，可更换关键词或地区。';
    results.replaceChildren();
    for(const item of items){
      const row=document.createElement('button');
      row.type='button';
      row.className='destination-option';
      row.dataset.code=item.code;
      row.setAttribute('aria-pressed',String(item.code===current.code));
      const flag=document.createElement('span');
      flag.className='destination-flag';
      flag.textContent=item.flag;
      const description=document.createElement('span');
      description.className='destination-info';
      const title=document.createElement('strong');
      title.textContent=item.name;
      const scope=document.createElement('small');
      scope.textContent=item.scope+(item.referenceOnly?' · 构图参考':'');
      description.append(title,scope);
      const code=document.createElement('span');
      code.className='country-code';
      code.textContent=item.code==='SCHENGEN'?'SCHENGEN':item.code;
      row.append(flag,description,code);
      row.onclick=()=>onPick(item);
      results.append(row);
    }
    results.scrollTop=0;
  }
  for(const group of choices){
    const button=document.createElement('button');
    button.type='button';
    button.textContent=group==='欧洲 · 申根'?'申根区':group==='欧洲'?'其他欧洲':group??'全部';
    button.setAttribute('aria-pressed',String(group===region));
    button.onclick=()=>{
      region=group;
      for(const child of Array.from(filters.children))child.setAttribute('aria-pressed',String(child===button));
      draw();
    };
    filters.append(button);
  }
  input.oninput=draw;
  input.onkeydown=event=>{
    if(event.isComposing)return;
    if(event.key==='ArrowDown'){event.preventDefault();results.querySelector('button')?.focus();}
    if(event.key==='Enter'&&results.childElementCount===1){event.preventDefault();results.querySelector('button')?.click();}
  };
  results.onkeydown=event=>{
    if(!(event.target instanceof HTMLButtonElement))return;
    if(event.key==='ArrowDown'||event.key==='ArrowUp'){
      event.preventDefault();
      const sibling=event.key==='ArrowDown'?event.target.nextElementSibling:event.target.previousElementSibling;
      if(sibling instanceof HTMLElement)sibling.focus();
    }
  };
  draw();
  input.focus();
}
