export interface Spec {
  code: string; name: string; english: string; flag: string; mmWidth: number; mmHeight: number;
  width: number; height: number; dpi: number; background: string; notes: string; scope: string;
  url: string; maxBytes?: number;
}
export const SPECS: Spec[] = [
  {code:'US',name:'美国',english:'United States',flag:'🇺🇸',mmWidth:50.8,mmHeight:50.8,width:600,height:600,dpi:300,background:'白色或近白色',scope:'非移民签证 · 电子照',notes:'使用近 6 个月拍摄的彩色正面照。头顶至下巴占照片高度的 50%–69%，保持自然表情，双眼睁开，通常需摘下眼镜。电子版 JPEG 文件不超过 240 KB。',url:'https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos.html',maxBytes:240000},
  {code:'JP',name:'日本',english:'Japan',flag:'🇯🇵',mmWidth:35,mmHeight:45,width:413,height:531,dpi:300,background:'浅色纯背景',scope:'签证申请表 · 打印照',notes:'申请表相片栏为宽 35、 高 45 毫米。请选用近期拍摄、清晰、正面、五官无遮挡的照片，并核对受理使领馆对申请类别的具体要求。',url:'https://www.mofa.go.jp/files/000124525.pdf'},
  {code:'CA',name:'加拿大',english:'Canada',flag:'🇨🇦',mmWidth:35,mmHeight:45,width:413,height:531,dpi:300,background:'白色或浅色',scope:'临时居民签证 · 打印照',notes:'近 6 个月拍摄，照片至少宽 35、高 45 毫米，头顶至下巴为 31–36 毫米。正视镜头、闭嘴，显露肩膀上部。官方要求数字照片保持原貌。',url:'https://www.canada.ca/en/immigration-refugees-citizenship/services/application/application-forms-guides/temporary-resident-visa-application-photograph-specifications.html'},
  {code:'SG',name:'新加坡',english:'Singapore',flag:'🇸🇬',mmWidth:35,mmHeight:45,width:400,height:514,dpi:290,background:'纯白色',scope:'入境签证 · 电子照',notes:'使用近 3 个月的彩色正面照片。背景应为纯白色，无阴影、无边框。ICA 电子服务要求宽 400、高 514 像素，保持面部清晰、双眼可见。',url:'https://www.ica.gov.sg/photo-guidelines'}
];
