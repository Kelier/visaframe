import type { DestinationInput } from './catalog-types';

/** 非洲目的地按具体申请渠道收录，参考尺寸在界面中单独标识。 */
export const AFRICA_INPUTS: DestinationInput[] = [
  {
    code: 'EG', name: '埃及', english: 'Egypt', region: '非洲',
    scope: '驻美国使馆 · 纸质旅游签证', mm: [50.8, 50.8],
    background: '纯白色', tone: 'white',
    notes: '华盛顿领事处要求白底 2 × 2 英寸高清近照，拍摄于近 6 个月内。打印份数请按现场或邮寄申请清单准备。',
    url: 'https://egyptembassy.net/consular-services/visas-travel/visa-requirements/',
  },
  {
    code: 'ZA', name: '南非', english: 'South Africa', region: '非洲',
    scope: '驻贝宁使馆 · 旅游访问签证', mm: [35, 45],
    background: '纯白色', tone: 'white',
    notes: '科托努使馆的度假访问签证清单要求两张近期拍摄、完全相同的白底照片，每张宽 35、高 45 毫米。',
    url: 'https://dirco.gov.za/benin/wp-content/uploads/sites/13/2025/05/20190506-Requirements-for-Visitors-visa-Holiday-purposes-to-print.pdf',
  },
  {
    code: 'MA', name: '摩洛哥', english: 'Morocco', region: '非洲',
    scope: 'Accès Maroc · 旅游电子签证', mm: [35, 45],
    background: '纯色浅背景（建议）', tone: 'light',
    notes: '电子签证要求近 6 个月的彩色照片，宽 35、高 45 毫米，面部清晰，符合 ICAO 要求。申请说明未单列底色。',
    url: 'https://acces-maroc.ma/assets/docs/Conditions%20utilisation%20eVisa%20-%20An.pdf',
  },
  {
    code: 'TZ', name: '坦桑尼亚', english: 'Tanzania', region: '非洲',
    scope: '移民局 · 旅游电子签证', mm: [35, 45], maxBytes: 500000,
    background: '纯色、无阴影', tone: 'light',
    notes: '移民局规定照片最大宽 35、高 45 毫米，JPEG 不超过 500 KB。使用纯色背景，双眼睁开，完整展示头发顶部至下巴。',
    url: 'https://visa.immigration.go.tz/guidelines',
  },
  {
    code: 'DZ', name: '阿尔及利亚', english: 'Algeria', region: '非洲',
    scope: '驻阿联酋使馆 · 旅游签证', mm: [35, 45],
    background: '纯白色', tone: 'white',
    notes: '阿布扎比使馆要求两张 35 × 45 毫米白底近照，分别准备相纸照片，勿将照片直接打印在申请表上。',
    url: 'https://embabudhabi.mfa.gov.dz/ar/visa/entry-visa-to-algeria-1',
  },
  {
    code: 'KE', name: '肯尼亚', english: 'Kenya', region: '非洲',
    scope: '旅行电子授权 eTA', referenceOnly: true, mm: [35, 45],
    background: '纯色浅背景（建议）', tone: 'light',
    notes: 'eTA 接受自拍或护照式照片。官方材料清单未给出固定尺寸、像素或底色；35 × 45 毫米为本应用的构图参考。',
    url: 'https://etakenya.go.ke/form/apply/how-to-apply?type=tourist',
  },
  {
    code: 'ET', name: '埃塞俄比亚', english: 'Ethiopia', region: '非洲',
    scope: '移民局 · 旅游电子签证', referenceOnly: true, mm: [35, 45], maxBytes: 1999999,
    background: '干净背景（建议白色）', tone: 'light',
    notes: '旅游电子签证需要近期护照式照片。上传页要求图片清晰、背景干净，接受小于 2 MB 的 JPEG。35 × 45 毫米为本应用参考尺寸。',
    url: 'https://www.evisa.gov.et/visa',
  },
  {
    code: 'TN', name: '突尼斯', english: 'Tunisia', region: '非洲',
    scope: '驻美国使馆 · 旅游签证', referenceOnly: true, mm: [35, 45],
    background: '纯色浅背景（建议）', tone: 'light',
    notes: '使馆旅游签证清单要求一张本人近照，未注明尺寸和底色。35 × 45 毫米为应用参考尺寸，打印前请向受理领馆确认。',
    url: 'https://www.tunisianembassy.org/visa-services',
  },
  {
    code: 'GH', name: '加纳', english: 'Ghana', region: '非洲',
    scope: '驻荷兰使馆 · 签证照片上传', referenceOnly: true, mm: [35, 45],
    background: '纯白色', tone: 'white',
    notes: '上传近 6 个月拍摄的白底 JPEG 正面照，露出前额和双耳，避免翻拍相纸照片。使馆要求护照式照片，35 × 45 毫米为应用参考尺寸。',
    url: 'https://thehague.mfa.gov.gh/Visafaq.aspx',
  },
];
