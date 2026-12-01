import type { DestinationInput } from './catalog-types';

type SchengenProfile = Pick<DestinationInput, 'code' | 'name' | 'english' | 'url'> &
  Partial<Omit<DestinationInput, 'region' | 'code' | 'name' | 'english' | 'url'>>;

// 此处的尺寸按「宽 × 高」排列。部分驻华领馆使用不同于常见 35 × 45 毫米的规格。
const SWISS_TOURISM_URL = 'https://www.schweiz-china.eda.admin.ch/dam/en/eda-cms/7oTlo9MW9CnZ/Tourism-Visa_EN.pdf';
const PROFILES: SchengenProfile[] = [
  {
    code: 'SCHENGEN', name: '申根通用', english: 'Schengen Area', referenceOnly: true,
    scope: '申根短期 C 类', background: '均匀浅色',
    notes: '此处采用常见的 35 × 45 毫米构图。纸照尺寸、背景及现场采集规则因受理领馆而异。明确主目的地后，请选择对应国家模板。',
    url: 'https://www.eeas.europa.eu/delegations/china/schengen-visa-application-process-essential-guide_en'
  },
  {
    code: 'FR', name: '法国', english: 'France', tone: 'gray', fill: '#dedede', background: '均匀浅灰色',
    notes: '法国签证指南要求照片宽 35–40 毫米，脸高 32–36 毫米。本模板采用 35 × 45 毫米及浅灰背景，头顶与肩部均需入镜。',
    url: 'https://france-visas.gouv.fr/documents/d/france-visas/iso_iec_fv_visa_photograph_requirements_en'
  },
  {
    code: 'DE', name: '德国', english: 'Germany', tone: 'white', scope: '申根短期 · 驻华申请',
    notes: '提供近 6 个月的白底正面照，面部约占画面 70%–80%，下巴和颈部入镜。驻华使领馆要求照片保留原貌。',
    url: 'https://china.diplo.de/cn-zh/service/visa-einreise/faq-schengenvisa-1434980'
  },
  {
    code: 'IT', name: '意大利', english: 'Italy', mm: [35, 40], tone: 'white',
    scope: '个人旅游 · 北京使馆清单', notes: '北京使馆的个人旅游签证清单指定近 6 个月、白色背景的彩色证件照，采用宽 35、高 40 毫米。',
    url: 'https://ambpechino.esteri.it/wp-content/uploads/2024/02/Checklist-Tourism-individual-2024.pdf'
  },
  {
    code: 'ES', name: '西班牙', english: 'Spain', tone: 'white', scope: '旅游 · 广州领区',
    notes: '广州总领馆接受宽 26–35、高 32–45 毫米的白底照。本模板采用 35 × 45 毫米，请使用近 6 个月的照片。',
    url: 'https://www.exteriores.gob.es/Consulados/canton/zh/ServiciosConsulares/Paginas/VisadoSchengen-Turismo-Visita.aspx'
  },
  {
    code: 'CH', name: '瑞士', english: 'Switzerland', mm: [35, 40], background: '白色或浅灰',
    scope: '旅游 · 中国内地递交', notes: '瑞士驻华旅游签证清单要求一张近期彩色照片，宽 35、高 40 毫米，白色或浅灰背景，照片完整无损。',
    url: SWISS_TOURISM_URL
  },
  {
    code: 'NL', name: '荷兰', english: 'Netherlands', scope: '短期旅游 · 使领馆纸照', dpi: 400, background: '白色或浅色',
    notes: '直接向使领馆递交时使用近 6 个月的彩色照片。通过外包签证中心申请时由中心现场拍摄，通常无需自带照片。',
    url: 'https://www.netherlandsworldwide.nl/visa-the-netherlands/checklist-schengen-visa-tourism'
  },
  {
    code: 'AT', name: '奥地利', english: 'Austria', notes: '奥地利外交部要求彩色 ICAO 格式照片，宽 35、高 45 毫米，保持五官清晰、自然。',
    url: 'https://www.bmeia.gv.at/en/travel-stay/entrance-and-residence-in-austria/visa'
  },
  {
    code: 'GR', name: '希腊', english: 'Greece', mm: [30, 40], tone: 'off-white', background: '白色或近白色',
    scope: '个人旅游 · 中国签证中心', notes: '希腊中国签证中心列明两张近 6 个月的 30 × 40 毫米彩照，前额和耳朵可见。按预约安排现场采集生物信息。',
    url: 'https://cn-gr.gvcworld.eu/en/visa-info-tourism'
  },
  {
    code: 'PT', name: '葡萄牙', english: 'Portugal', tone: 'off-white', background: '白色或近白色',
    scope: '旅游 · 上海领区', notes: '上海旅游清单列明 35 × 45 毫米中性背景彩照，拍摄时间在近 6 个月内。',
    url: 'https://www.vfsglobal.com/one-pager/portugal/china/english/pdf/Checklist-For-Tourism-Recent.pdf'
  },
  {
    code: 'CZ', name: '捷克', english: 'Czechia',
    notes: '捷克外交部要求宽 35、高 45 毫米的近期正面照。眼部至下巴下缘的距离至少为 13 毫米，露出完整面部。',
    url: 'https://mzv.gov.cz/jnp/en/information_for_aliens/supporting_documents_overview/photo.html'
  },
  {
    code: 'DK', scope: '签证申请 · 驻墨西哥使馆', name: '丹麦', english: 'Denmark',
    notes: '丹麦使馆的签证说明要求近 6 个月的 35 × 45 毫米照片，采用均匀的浅色背景。',
    url: 'https://um.dk/mexico/en/travel-and-residence/practical-information/visa/documents-for-a-visa-application/'
  },
  {
    code: 'FI', name: '芬兰', english: 'Finland', mm: [36, 47], background: '浅色，建议浅灰', fill: '#dedede',
    scope: '申根短期 · 芬兰纸照规格', notes: '芬兰领事材料列有 36 × 47 毫米纸照，头高 25–35 毫米，建议灰色纯背景。请核对所选递交点当次生成的材料清单。',
    url: 'https://finlandabroad.fi/documents/4465445/0/DOCUMENTS%2BREQUIRED_list%2Beng_04_01_2018.pdf/d39ccfc2-51ef-4d99-fee0-6563c1d63a46'
  },
  {
    code: 'NO', name: '挪威', english: 'Norway', mm: [40, 50], tone: 'white', scope: '个人旅游 · 中国内地递交',
    notes: '挪威驻华个人旅游清单明确要求一张近 6 个月的白底彩照，宽 40、高 50 毫米。现场采集按预约通知办理。',
    url: 'https://www.norway.no/contentassets/60bb6d75d7424c8c9fa49f2fb403e519/correct-lists/checklist_tourist_english-and-chinese.pdf'
  },
  {
    code: 'IS', name: '冰岛', english: 'Iceland',
    notes: '冰岛政府的申根签证材料清单指定 35 × 45 毫米证件照。递交处可能另行采集生物信息。',
    url: 'https://island.is/en/get-a-visa/supporting-documents'
  },
  {
    code: 'SE', scope: '旅游签证 · 驻阿联酋使馆', name: '瑞典', english: 'Sweden',
    notes: '瑞典使领馆的旅游签证说明列有 35 × 45 毫米证件照。若由其他国家代收申请，按代办领馆清单准备。',
    url: 'https://www.swedenabroad.se/en/about-sweden-non-swedish-citizens/united-arab-emirates/going-to-sweden/visiting-sweden/tourist-visit--extra-documents'
  },
  {
    code: 'BE', scope: '旅游 C 类 · 驻黎巴嫩使馆', name: '比利时', english: 'Belgium', tone: 'white',
    notes: '使馆旅游 C 类清单采用 35 × 45 毫米的近期白底证件照。照片应清晰，并显示本人当前样貌。',
    url: 'https://lebanon.diplomatie.belgium.be/sites/default/files/2026-04/Checklist%20-%20Short%20stay%20Tourism%20Visa%2008.04.2026_2.pdf'
  },
  {
    code: 'BG', name: '保加利亚', english: 'Bulgaria',
    notes: '外交部要求 35 × 45 毫米的浅底专业彩照，脸部占 70%–80%。请使用符合要求的专业原片。',
    url: 'https://mfa.bg/en/services-travel/consular-services/travel-bulgaria/visa-bulgaria'
  },
  {
    code: 'HR', name: '克罗地亚', english: 'Croatia',
    notes: '使用 35 × 45 毫米彩照。纯色浅背景应与脸部和头发有清楚对比，闭嘴、睁眼，正视镜头。',
    url: 'https://mvep.gov.hr/consular-information-246396/visa-246397/246397'
  },
  {
    code: 'EE', scope: '签证申请 · 驻以色列使馆', name: '爱沙尼亚', english: 'Estonia',
    notes: '爱沙尼亚使馆列有近 6 个月的 35 × 45 毫米彩照。向代表爱沙尼亚的其他使领馆递交时，请查阅该受理处的清单。',
    url: 'https://telaviv.mfa.ee/applying-visa/'
  },
  {
    code: 'HU', scope: '旅游 C 类 · 驻塔什干使馆', name: '匈牙利', english: 'Hungary', tone: 'white',
    notes: '旅游 C 类签证材料列有一张近 6 个月的 35 × 45 毫米白底彩照，纸质打印后随材料递交。',
    url: 'https://taskent.mfa.gov.hu/en/tourism'
  },
  {
    code: 'LV', name: '拉脱维亚', english: 'Latvia',
    notes: '照片采用 35 × 45 毫米，近期拍摄，脸部占 70%–80%。请使用均匀背景并保留少量肩部。',
    url: 'https://www.mfa.gov.lv/en/media/3134/download'
  },
  {
    code: 'LI', name: '列支敦士登', english: 'Liechtenstein', mm: [35, 40], background: '白色或浅灰',
    scope: '旅游 · 瑞士驻华代办', notes: '此模板对应瑞士驻华机构受理的纸照规格。部分地区由其他国家代办，例如重庆由匈牙利负责；在该渠道请选代办国规格。',
    url: 'https://www.llv.li/en/national-administration/migration-and-passport-office/visa'
  },
  {
    code: 'LT', scope: '旅游签证 · 驻土耳其使馆', name: '立陶宛', english: 'Lithuania', tone: 'white',
    notes: '旅游签证清单要求 35 × 45 毫米白底彩照，脸部占 70%–80%，双眼可见。由其他国家代收时按代办处通知准备。',
    url: 'https://tr.mfa.lt/storage/tr/public/uploads/2025/04/schengen-touristic-new-2025-1.pdf'
  },
  {
    code: 'LU', name: '卢森堡', english: 'Luxembourg', tone: 'white', scope: '短期旅游 · 上海领区',
    notes: '上海领区清单要求近 6 个月的白底彩照，宽 35、高 45 毫米，与旅游签证申请表一并提交。',
    url: 'https://shanghai.mae.lu/dam-assets/formulaires-visa-aff-consulaires/tourism-checklist-dec23.pdf'
  },
  {
    code: 'MT', name: '马耳他', english: 'Malta', tone: 'white', scope: '旅游 · 中国签证中心',
    notes: '马耳他驻华签证中心要求高分辨率的 35 × 45 毫米白底彩照，使用照相纸打印。',
    url: 'https://www.vfsglobal.com/one-pager/malta/china/english/'
  },
  {
    code: 'PL', name: '波兰', english: 'Poland', tone: 'white', scope: '短期 C 类 · 驻华申请',
    notes: '波兰驻华使领馆要求清晰白底彩照，脸部约占照片 70%–80%，拍摄时间在近 6 个月内。',
    url: 'https://www.gov.pl/web/chiny/wiza-typu-c'
  },
  {
    code: 'RO', name: '罗马尼亚', english: 'Romania',
    notes: '选择短期申根签证时使用 35 × 45 毫米近期彩照，头部占照片 70%–80%。长期签证另有规格。',
    url: 'https://eviza.mae.ro/SupportingDocuments'
  },
  {
    code: 'SK', name: '斯洛伐克', english: 'Slovakia', tone: 'white',
    notes: '使馆旅游材料清单列有两张白底 35 × 45 毫米照片，须在近 6 个月内拍摄。',
    url: 'https://www.mzv.sk/documents/10182/12994187/TOURISM.pdf/168f6ea7-b055-913f-fe42-67e1d78186c3'
  },
  {
    code: 'SI', name: '斯洛文尼亚', english: 'Slovenia', mm: [35, 40],
    notes: '此模板采用政府旅游清单列明的 35 × 40 毫米规格。提交近 6 个月的清晰彩照，背景明亮、均匀。',
    url: 'https://www.gov.si/assets/bulkUpload/Checklists/Seznam-spremljajoce-dokumentacije-za-turisticni-obisk-v-anglescini.pdf'
  }
];

/** 只共享明确相同的打印参数，保留每个受理渠道的底色、尺寸和采集说明。 */
function schengenDestination(profile: SchengenProfile): DestinationInput {
  return {
    region: '欧洲 · 申根',
    scope: '申根短期 · 纸质照片',
    mm: [35, 45],
    tone: 'light',
    background: profile.tone === 'white' ? '纯白色' : '均匀浅色',
    notes: '',
    ...profile
  };
}

export const SCHENGEN_INPUTS: DestinationInput[] = PROFILES.map(schengenDestination);
