/**
 * 在给定的文件路径数组中从 0 开始截取到指定下标，然后将截取后的数组拼接成一个字符串，以斜杠 / 进行连接
 * 假设 filePath 为 ['A', 'B', 'C']
 * index 为 0 时 => 'A'
 * index 为 1 时 => 'A/B'
 * index 为 2 时 => 'A/B/C', 以此类推...
 * @param index 下标
 * @param filePath 文件路径数组
 * @returns
 */
export const getPathStr = (index: number, filePath: string[]): string => {
  const newPath = [...filePath];
  newPath.splice(index + 1);
  const pathStr = newPath.join('/');
  return pathStr;
};
