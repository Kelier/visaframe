import {PDFDocument} from 'pdf-lib';
import {PAPER,type Placement} from './layout';
const POINTS_PER_MM=72/25.4;

/** 将校正后的照片与对应 OCR 文本层使用同一矩形写入 PDF。 */
export async function exportSheets(sheets:Placement[][]):Promise<Blob>{
  const pdf=await PDFDocument.create();
  pdf.setTitle('证件扫描件');
  pdf.setCreator('VisaFrame');
  for(const sheet of sheets){
    const page=pdf.addPage([PAPER.width*POINTS_PER_MM,PAPER.height*POINTS_PER_MM]);
    for(const {item,x,y,w,h} of sheet){
      const response=await fetch(item.url);
      if(!response.ok)throw new Error('扫描图像读取失败，请重新导入照片。');
      const image=await pdf.embedJpg(await response.arrayBuffer());
      const box={x:x*POINTS_PER_MM,y:(PAPER.height-y-h)*POINTS_PER_MM,width:w*POINTS_PER_MM,height:h*POINTS_PER_MM};
      page.drawImage(image,box);
      if(item.textPdf){
        const [text]=await pdf.embedPdf(item.textPdf,[0]);
        page.drawPage(text,box);
      }
    }
  }
  return new Blob([new Uint8Array(await pdf.save())],{type:'application/pdf'});
}
