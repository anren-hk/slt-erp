// 定义各个大小单位的常量，KB, MB, GB, TB
export const KBStr = 'KB';
export const MBStr = 'MB';
export const GBStr = 'GB';
export const TBStr = 'TB';

// 定义1KB等于1024字节
export const BYTES_IN_KB = 1024;

// 为了便于理解，我们再定义一些常量，如1MB等于1024KB，以此类推
export const KB_IN_MB = 1024;
export const MB_IN_GB = 1024;
export const GB_IN_TB = 1024;

export const BYTES_IN_MB = KB_IN_MB * BYTES_IN_KB;
export const BYTES_IN_GB = MB_IN_GB * BYTES_IN_MB;
export const BYTES_IN_TB = GB_IN_TB * BYTES_IN_GB;

/**
 * 格式化文件大小，根据大小分别显示为KB、MB、GB或者TB
 * @param {number} value - 文件大小，单位为Byte
 * @return {string} 返回格式化后的文件大小字符串
 * @example formatSize(0) => '0KB'
 * @example formatSize(512) => '0.5KB'
 * @example formatSize(1024) => '1KB'
 * @example formatSize(1024 * 1024 * 5.12) => '5.12MB'
 * @example formatSize(1024 * 1024 * 5.1214) => '5.12MB'
 * @example formatSize(1024 * 1024 * 1024 * 5.12) => '5.12GB'
 * @example formatSize(1024 * 1024 * 1024 * 5.1253) => '5.13GB'
 * @example formatSize(1024 * 1024 * 1024 * 1024 * 5.1) => '5.1TB'
 */
export function formatSize(value: number) {
  // 对空值进行提前判断
  if (!value) {
    return '0' + KBStr;
  }

  // 计算文件大小，逐级转化为TB、GB、MB和KB
  const TB = value / BYTES_IN_TB;
  const GB = value / BYTES_IN_GB;
  const MB = value / BYTES_IN_MB;
  const KB = value / BYTES_IN_KB;

  // 对文件大小做判断，返回相应单位的字符串
  let formattedValue, sizeStr;
  if (TB > 1) {
    formattedValue = TB;
    sizeStr = TBStr;
  } else if (GB > 1) {
    formattedValue = GB;
    sizeStr = GBStr;
  } else if (MB > 1) {
    formattedValue = MB;
    sizeStr = MBStr;
  } else {
    formattedValue = KB;
    sizeStr = KBStr;
  }

  // 对文件大小进行格式化，保留两位小数，并拼接单位字符串
  return parseFloat(formattedValue.toFixed(2)) + sizeStr;
}
