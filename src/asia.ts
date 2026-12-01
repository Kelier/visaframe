import type { DestinationInput } from './catalog-types';

/** 东亚与东南亚签证照片规格按实际递交渠道收录。 */
export const ASIA_INPUTS: DestinationInput[] = [
  {
    code: 'CN', name: '中国', english: 'China', region: '东亚',
    scope: '签证在线办理 · 电子照', pixels: [354, 472], minBytes: 40960, maxBytes: 120000,
    background: '白色或近白色', tone: 'off-white',
    notes: '此模板选用官方电子照范围的下限 354 × 472 像素。脸部居中，宽 191–219 像素，双眼距底边至少 256 像素。JPEG 通常为 40–120 KB。纸质贴表照另用 33 × 48 毫米。',
    url: 'https://ma.china-embassy.gov.cn/lsfw/zytz/202504/t20250427_11605604.htm',
  },
  {
    code: 'KR', name: '韩国', english: 'South Korea', region: '东亚',
    scope: 'C-3-9 普通旅游签证 · 打印照', mm: [35, 45],
    background: '纯白色', tone: 'white',
    notes: '驻瑞典使馆要求近 6 个月拍摄的正面彩照，宽 35、高 45 毫米。其他领区申请时请核对当地清单。',
    url: 'https://swe.mofa.go.kr/se-en/brd/m_27867/view.do?page=1&seq=12',
  },
  {
    code: 'MN', name: '蒙古国', english: 'Mongolia', region: '东亚',
    scope: '移民局邀请方代办签证 · 申请照', mm: [35, 45],
    background: '纯白色', tone: 'white',
    notes: '蒙古国移民局邀请方递交指引要求近 6 个月的彩色白底正面照，宽 35、高 45 毫米，面部须清晰。',
    url: 'https://immigration.gov.mn/mn/articles/510/',
  },
  {
    code: 'TH', name: '泰国', english: 'Thailand', region: '东南亚',
    scope: '驻以色列使馆 · 电子签证', pixels: [400, 600], maxBytes: 2999999,
    background: '纯白色', tone: 'white',
    notes: '模板采用使馆的最低像素 400 × 600，彩色 JPEG 小于 3 MB。使用近 6 个月实拍原图，露出双耳和眉毛。该馆禁止自拍、滤镜和数字修饰。',
    url: 'https://telaviv.thaiembassy.org/en/page/visa-photo-requirement',
  },
  {
    code: 'VN', name: '越南', english: 'Vietnam', region: '东南亚',
    scope: '外交部签证申请表 · 贴表照', mm: [40, 60],
    background: '纯白色', tone: 'white',
    notes: '外交部签证申请表要求粘贴一张 4 × 6 厘米的近期白底照。请正视镜头，摘下帽子和有色眼镜。',
    url: 'https://visa.mofa.gov.vn/_layouts/registration/VietnameseForm.aspx',
  },
  {
    code: 'ID', name: '印度尼西亚', english: 'Indonesia', region: '东南亚',
    scope: '移民局电子签证 · 电子照', pixels: [400, 600], maxBytes: 2000000,
    background: '白色（示例底色）', tone: 'white',
    notes: '模板采用最低像素 400 × 600，上限 2 MB。头顶至下巴占全高 50%–60%，双眼距底边占全高 50%–60%。白底取自移民局操作手册示例，规格页未限定底色。',
    url: 'https://www.imigrasi.go.id/upload/file/Syarat%20Foto.pdf',
  },
  {
    code: 'MY', name: '马来西亚', english: 'Malaysia', region: '东南亚',
    scope: '移民局 eVISA · 电子照', mm: [35, 50],
    background: '纯白色', tone: 'white',
    notes: '使用近 6 个月内在照相馆拍摄的白底照，宽 35、高 50 毫米，完整呈现下巴至头顶。官方明确不接受自拍和扫描照片，请上传影楼原始电子文件。',
    url: 'https://malaysiavisa.imi.gov.my/assets/faq/howto-photo-upload.html',
  },
  {
    code: 'KH', name: '柬埔寨', english: 'Cambodia', region: '东南亚',
    scope: '驻泰国使馆 · T 类旅游签证贴表照', mm: [40, 50],
    background: '纯白色', tone: 'white',
    notes: '曼谷使馆的电子签证申请表要求一张 4 × 5 厘米的近期白底照。此模板适用于在该馆递交表格。',
    url: 'https://cambodiaembassyinthailand.wordpress.com/consular-services/download-application-forms/',
  },
  {
    code: 'LA', name: '老挝', english: 'Laos', region: '东南亚',
    scope: '旅游电子签证 · 电子照', mm: [40, 60],
    background: '纯白色', tone: 'white',
    notes: '采用近 6 个月拍摄的 4 × 6 厘米彩色正面照。双眼睁开、表情自然，脸部和纯白背景均应无阴影。',
    url: 'https://laoevisa.gov.la/faq',
  },
  {
    code: 'MM', name: '缅甸', english: 'Myanmar', region: '东南亚',
    scope: '驻新加坡使馆 · 旅游签证打印照', mm: [38.1, 50.8],
    background: '纯白色', tone: 'white',
    notes: '新加坡使馆要求两张 1½ × 2 英寸白底照，拍摄于近 6 个月内。请摘下眼镜，使用实拍原始照片。',
    url: 'https://www.myanmarembassy.sg/visa.html',
  },
  {
    code: 'PH', name: '菲律宾', english: 'Philippines', region: '东南亚',
    scope: '驻大阪总领馆 · 9(a) 访客签证 OVAS', pixels: [600, 600],
    background: '白色或近白色', tone: 'off-white',
    notes: 'OVAS 照片为正方形，边长可为 600–1200 像素，本模板选用 600 像素。头顶至下巴占全高 50%–69%，双眼距底边占全高 56%–69%。',
    url: 'https://osakapcg.dfa.gov.ph/images/2023/Consular_Requirements/Visa/9A.pdf#page=2',
  },
];
