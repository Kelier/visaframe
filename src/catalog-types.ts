export type Region = '欧洲 · 申根' | '欧洲' | '东亚' | '东南亚' | '非洲' | '北美' | '南亚' | '大洋洲' | '中东';
export type BackgroundTone = 'white' | 'off-white' | 'light' | 'gray';

export interface DestinationInput {
  code: string;
  name: string;
  english: string;
  region: Region;
  scope: string;
  background: string;
  notes: string;
  url: string;
  mm?: [number, number];
  pixels?: [number, number];
  dpi?: number;
  minBytes?: number;
  maxBytes?: number;
  tone?: BackgroundTone;
  fill?: string;
  referenceOnly?: boolean;
}
