import type { LoggerMessage, Worker as OcrWorker } from 'tesseract.js';

export interface ScanOcrResult {
  text: string;
  textPdf: Uint8Array | null;
}

type ReportProgress = (percent: number) => void;

const PROGRESS_STAGES: Record<string, [number, number]> = {
  'loading tesseract core': [0, 4],
  'initializing tesseract': [4, 8],
  'loading language traineddata': [8, 24],
  'initializing api': [24, 30],
  'recognizing text': [30, 99],
};

let worker: OcrWorker | null = null;
let pending: Promise<void> = Promise.resolve();
let reportProgress: ReportProgress | null = null;

/** 将模型加载和识别阶段映射为页面显示的总进度。 */
function reportStage(message: LoggerMessage): void {
  const range = PROGRESS_STAGES[message.status];
  if (range) reportProgress?.(Math.round(range[0] + (range[1] - range[0]) * message.progress));
}

/** 同一引擎一次仅处理一项识别或回收操作，失败后仍允许后续任务继续。 */
async function exclusively<T>(operation: () => Promise<T>): Promise<T> {
  const previous = pending;
  let done!: () => void;
  pending = new Promise<void>((resolve) => { done = resolve; });
  await previous;
  try {
    return await operation();
  } finally {
    done();
  }
}

/** 按需启动浏览器工作线程，从当前部署下载模型及通用 WASM 内核。 */
async function openWorker(): Promise<OcrWorker> {
  const { createWorker, OEM } = await import('tesseract.js');
  const assetBase = new URL(import.meta.env.BASE_URL + 'ocr/', document.baseURI).href;
  // 上游的模型初始化错误通过 errorHandler 通知，有些错误不会拒绝创建时的 Promise。
  let rejectStartup!: (reason: Error) => void;
  const startupError = new Promise<never>((_, reject) => { rejectStartup = reject; });
  return await Promise.race([
    createWorker(['chi_sim', 'eng'], OEM.LSTM_ONLY, {
      workerPath: assetBase + 'worker.min.js',
      workerBlobURL: false,
      corePath: assetBase + 'tesseract-core-lstm.wasm.js',
      langPath: assetBase,
      logger: reportStage,
      errorHandler: (cause: unknown) => rejectStartup(new Error(String(cause))),
    }),
    startupError,
  ]);
}

/** 识别当前扫描图像，并返回按原图方向排布的透明 PDF 文字层。 */
export async function recognizeScan(image: HTMLCanvasElement, progress: ReportProgress): Promise<ScanOcrResult> {
  return await exclusively(async () => {
    reportProgress = progress;
    try {
      progress(0);
      worker ??= await openWorker();
      const result = await worker.recognize(image, { pdfTextOnly: true }, { text: true, pdf: true });
      progress(100);
      return { text: result.data.text.trim(), textPdf: result.data.pdf ? new Uint8Array(result.data.pdf) : null };
    } catch (cause) {
      // 错误后重建引擎，避免重试复用异常的 WASM 状态。
      await worker?.terminate();
      worker = null;
      throw cause instanceof Error ? cause : new Error(String(cause));
    } finally {
      reportProgress = null;
    }
  });
}

/** 在当前识别任务结束后释放工作线程和模型内存。 */
export async function releaseScanOcr(): Promise<void> {
  await exclusively(async () => {
    await worker?.terminate();
    worker = null;
  });
}
