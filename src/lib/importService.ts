import { ConcertPlan } from '../types';
import { normalizePlans } from './storage';

/** 读取导入文件，返回标准化后的行程数组。JSON 为主，兼容读写旧备份。 */
export function handleImportFile(file: File): Promise<ConcertPlan[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e: any) => {
      try {
        const data = JSON.parse(e.target.result);
        resolve(normalizePlans(data));
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error('文件读取失败'));
    reader.readAsText(file);
  });
}
