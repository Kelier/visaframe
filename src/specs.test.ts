import {COUNTRY_COUNT, SPECS, searchDestinations, sizeLabel} from './specs';
import {matchesTone} from './tones';

describe('旅游签证目录',()=>{
  test('申根通用入口与 29 个成员国分别列出',()=>{
    const schengen=searchDestinations('', '欧洲 · 申根').map(item=>item.code);
    expect([...schengen].sort()).toEqual('SCHENGEN AT BE BG HR CZ DK EE FI FR DE GR HU IS IT LV LI LT LU MT NL NO PL PT RO SK SI ES SE CH'.split(' ').sort());
    expect(COUNTRY_COUNT).toBe(SPECS.length-1);
  });
  test('每个目的地都有唯一代码、输出规格、适用渠道和来源',()=>{
    expect(new Set(SPECS.map(item=>item.code)).size).toBe(SPECS.length);
    for(const item of SPECS){
      expect(item.width).toBeGreaterThan(0);
      expect(item.height).toBeGreaterThan(0);
      expect(item.url).toMatch(/^https?:\/\//);
      expect(item.scope).toBeTruthy();
      expect(item.notes).toBeTruthy();
      expect(item.minBytes??0).toBeLessThan(item.maxBytes??Infinity);
    }
  });
  test('地区、中英文和别名能查到相应的国家',()=>{
    expect(searchDestinations('申根 法国').map(item=>item.code)).toEqual(['FR']);
    expect(searchDestinations('Russia')[0].code).toBe('RU');
    expect(searchDestinations('印尼')[0].code).toBe('ID');
    expect(searchDestinations('越南','非洲')).toEqual([]);
    expect(searchDestinations('查无此地')).toEqual([]);
  });
  test('电子模板只显示像素，打印模板显示毫米',()=>{
    expect(sizeLabel(SPECS.find(item=>item.code==='RU')!)).toBe('700 × 900 px');
    expect(sizeLabel(SPECS.find(item=>item.code==='VN')!)).toBe('40 × 60 mm');
  });
  test('灰底与白底模板对同一背景给出不同结果',()=>{
    expect(matchesTone(255,255,255,'gray')).toBe(false);
    expect(matchesTone(221,221,221,'gray')).toBe(true);
    expect(matchesTone(221,221,221,'white')).toBe(false);
    expect(matchesTone(255,255,255,'white')).toBe(true);
  });
});
