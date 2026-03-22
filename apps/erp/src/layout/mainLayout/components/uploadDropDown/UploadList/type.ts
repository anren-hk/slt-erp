export enum Color {
  '导入导出部分失败' = 'yellow',
  '导入导出失败' = 'red',
  '导入导出成功' = 'green',
  '正在导入导出' = 'blue',
}

export enum Notice {
  '正在导入导出' = 1,
  '导入导出成功' = 2,
  '导入导出失败' = 3,
  '导入导出部分失败' = 4,
}

/**任务中心type,导入、导出 */
export enum TaskCenterType {
  '任务中心导入tab页' = 1,
  '任务中心导出tab页' = 2,
  '任务中心其他任务' = 3,
}
