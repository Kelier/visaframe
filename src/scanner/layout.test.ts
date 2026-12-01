import {arrange,classify,type Kind,type ScanImage} from './layout';
import {fullFrame,validCorners} from './imaging';

/** 构造不含真实个人数据的测试材料。 */
function sample(id:number,kind:Kind):ScanImage{
  return {id,kind,width:1200,height:800,url:'blob:example',textPdf:null};
}
describe('证件分类与 A4 排版',()=>{
  test.each([['公民 身份号码','idFront'],['签发 机 天','idBack'],['单 住人 口 登记 卡','household'],['PASSPORT','passport'],['英文文本','unknown']])('由 %s 判断 %s',(text,kind)=>{
    expect(classify(text)).toBe(kind);
  });
  const docs=[sample(1,'idFront'),sample(2,'idBack'),sample(3,'household'),sample(4,'household'),sample(5,'passport')];
  test('自动版式保留页序及同页材料关系',()=>{
    expect(arrange(docs,'auto').map(page=>page.map(box=>box.item.id))).toEqual([[1,2],[3,4],[5]]);
    expect(arrange([docs[0],docs[0]],'auto')).toHaveLength(2);
    expect(arrange(docs,'single')).toHaveLength(5);
    expect(arrange(docs.slice(1),'double')).toHaveLength(2);
  });
  test('所有图像均等比放置且处在纸张边界内',()=>{
    for(const box of arrange(docs,'auto').flat()){
      expect(box.w/box.h).toBeCloseTo(1.5);
      expect(box.x).toBeGreaterThan(0);expect(box.y).toBeGreaterThan(0);
      expect(box.x+box.w).toBeLessThan(210);expect(box.y+box.h).toBeLessThan(297);
    }
  });
  test('四角校正拒绝顶点交叉与退化形状',()=>{
    const corners=fullFrame();
    expect(validCorners(corners)).toBe(true);
    expect(validCorners([corners[0],corners[2],corners[1],corners[3]])).toBe(false);
    expect(validCorners([corners[0],corners[0],corners[2],corners[3]])).toBe(false);
  });
});
