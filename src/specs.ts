import type { BackgroundTone, DestinationInput, Region } from './catalog-types';
import { ASIA_INPUTS } from './asia';
import { AFRICA_INPUTS } from './africa';
import { SCHENGEN_INPUTS } from './schengen';

export interface Spec extends DestinationInput {
  flag: string;
  width: number;
  height: number;
  dpi: number;
  tone: BackgroundTone;
  fill: string;
}

const OTHER_INPUTS: DestinationInput[] = [
  {code:'US',region:'北美',tone:'off-white',name:'美国',english:'United States',mm:[50.8,50.8],pixels:[600,600],dpi:300,background:'白色或近白色',scope:'非移民签证 · 电子照',notes:'使用近 6 个月拍摄的彩色正面照。头顶至下巴占照片高度的 50%–69%，保持自然表情，双眼睁开，通常需摘下眼镜。电子版 JPEG 文件不超过 240 KB。',url:'https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos.html',maxBytes:240000},
  {code:'JP',region:'东亚',tone:'light',name:'日本',english:'Japan',mm:[35,45],pixels:[413,531],dpi:300,background:'浅色纯背景',scope:'签证申请表 · 打印照',notes:'申请表相片栏为宽 35、 高 45 毫米。请选用近期拍摄、清晰、正面、五官无遮挡的照片，并核对受理使领馆对申请类别的具体要求。',url:'https://www.mofa.go.jp/files/000124525.pdf'},
  {code:'CA',region:'北美',tone:'light',name:'加拿大',english:'Canada',mm:[35,45],pixels:[413,531],dpi:300,background:'白色或浅色',scope:'临时居民签证 · 打印照',notes:'近 6 个月拍摄，照片至少宽 35、高 45 毫米，头顶至下巴为 31–36 毫米。正视镜头、闭嘴，显露肩膀上部。官方要求数字照片保持原貌。',url:'https://www.canada.ca/en/immigration-refugees-citizenship/services/application/application-forms-guides/temporary-resident-visa-application-photograph-specifications.html'},
  {code:'SG',region:'东南亚',tone:'white',name:'新加坡',english:'Singapore',mm:[35,45],pixels:[400,514],dpi:290,background:'纯白色',scope:'入境签证 · 电子照',notes:'使用近 3 个月的彩色正面照片。背景应为纯白色，无阴影、无边框。ICA 电子服务要求宽 400、高 514 像素，保持面部清晰、双眼可见。',url:'https://www.ica.gov.sg/photo-guidelines'},
  {code:'RU',name:'俄罗斯',english:'Russia',region:'欧洲',scope:'统一电子签证 · 在线上传',pixels:[700,900],background:'浅色纯背景',notes:'外交部要求 JPEG、宽高比 35∶45。本工具选用 700 × 900 像素。请使用近 6 个月正面照，头部居中，露出肩部，无阴影。',url:'https://evisa.kdmid.ru/'},
  {code:'GB',name:'英国',english:'United Kingdom',region:'欧洲',scope:'UKVI · 要求自行上传照片的申请',pixels:[960,1200],background:'浅色纯背景',minBytes:51200,maxBytes:6000000,notes:'适用于系统要求上传数字面部照片的申请。至少 600 × 750 像素，JPEG 为 50 KB–6 MB，应露出头部、肩膀及部分上身，保留自然原貌。需要到签证中心采集生物信息时，请按预约指示办理。',url:'https://www.gov.uk/guidance/how-to-take-a-photo-for-a-visa-application-or-permission'},
  {code:'IE',name:'爱尔兰',english:'Ireland',region:'欧洲',scope:'签证申请 · 两张打印照',mm:[35,45],background:'白色或浅灰色',notes:'官方接受宽 35–38、高 45–50 毫米，本模板选用 35 × 45 毫米。提交两张相同的近期照片，露出脸部和肩膀上部。',url:'https://www.irishimmigration.ie/photograph-rules-for-visa-applications/'},
  {code:'TR',name:'土耳其',english:'Türkiye (Turkey)',region:'欧洲',scope:'广州领区 · 贴纸签证',mm:[50,60],background:'白色',tone:'white',notes:'驻广州总领馆的贴纸签证材料清单要求 50 × 60 毫米生物识别照片。其他领区及电子签证请按相应申请渠道核对。',url:'https://guangzhou-cg.mfa.gov.tr/Content/assets/consulate/images/localCache/1/6ff84839-d56b-4bd8-83fa-a7aa83e10238.pdf'},
  {code:'IN',name:'印度',english:'India',region:'南亚',scope:'电子签证 · 在线上传',pixels:[720,720],background:'白色或浅色',minBytes:10240,maxBytes:1000000,notes:'使用正方形 JPEG，文件为 10 KB–1 MB。本工具选用 720 × 720 像素。正视镜头，不戴眼镜，完整露出头顶至下巴。',url:'https://indianvisaonline.gov.in/visa/tvoa.html'},
  {code:'NZ',name:'新西兰',english:'New Zealand',region:'大洋洲',scope:'在线签证申请 · 电子照',pixels:[1800,2400],background:'均匀浅色',fill:'#e4e4e4',minBytes:524288,maxBytes:3140000,notes:'此模板用于在线签证申请。采用 3∶4 竖幅 JPEG，官方范围为 900 × 1200 至 2250 × 3000 像素、512 KB–3.14 MB。请使用清晰原照，避免自拍或数字修饰。',url:'https://www.immigration.govt.nz/process-to-apply/applying-for-a-visa/applying-online/uploading-documents-and-photos/visa-and-nzeta-photos/'}
];

/** 将手工核实的模板转换为裁切、导出及背景处理共用的参数。 */
function makeSpec(input: DestinationInput): Spec {
  const dpi = input.dpi ?? 300;
  const pixels = input.pixels ?? input.mm?.map(mm => Math.round(mm * dpi / 25.4));
  if (!pixels) throw new Error('缺少输出尺寸：' + input.code);
  const tone = input.tone ?? 'light';
  const flag = input.code === 'SCHENGEN' ? '🌍' : String.fromCodePoint(...[...input.code].map(letter => 127397 + letter.charCodeAt(0)));
  return {...input, flag, dpi, width:pixels[0], height:pixels[1], tone, fill:input.fill ?? (tone === 'gray' ? '#dddddd' : '#ffffff')};
}

export const SPECS: Spec[] = [...OTHER_INPUTS,...SCHENGEN_INPUTS,...ASIA_INPUTS,...AFRICA_INPUTS].map(makeSpec);
export const REGIONS: Region[] = ['欧洲 · 申根','欧洲','东亚','东南亚','非洲','北美','南亚','大洋洲','中东'];
export const COUNTRY_COUNT = SPECS.filter(item => item.code !== 'SCHENGEN').length;
const ALIASES: Record<string,string> = {GB:'UK Britain 大不列颠 英格兰',US:'USA America 美利坚',KR:'South Korea Republic of Korea 南韩',RU:'Russian Federation 俄国',CZ:'Czech Republic',NL:'Holland',AE:'UAE Dubai 迪拜',VN:'Viet Nam',LA:'Lao PDR',MM:'Burma',ID:'印尼 巴厘岛 Bali',KH:'柬国',ZA:'South Africa',NZ:'纽西兰',SCHENGEN:'申根签 通用'};

/** 搜索同时匹配中英文名、地区、国家代码及常用别称。 */
export function searchDestinations(query:string,region?:Region):Spec[] {
  const terms=query.trim().normalize('NFKC').toLocaleLowerCase().split(/\s+/).filter(Boolean);
  return SPECS.filter(item => {
    if (region && item.region !== region) return false;
    const keywords=[item.name,item.english,item.code,item.region,item.scope,ALIASES[item.code] ?? '',item.region==='欧洲 · 申根'?'申根签 schengen':''].join(' ').toLocaleLowerCase();
    return terms.every(term => keywords.includes(term));
  });
}

/** 根据申请渠道显示纸质尺寸或电子照片像素。 */
export function sizeLabel(item:Spec):string {
  return item.mm ? item.mm.join(' × ')+' mm' : item.width+' × '+item.height+' px';
}
