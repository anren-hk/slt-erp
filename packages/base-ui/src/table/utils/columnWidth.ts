/**
 * 列宽配置项枚举
 * @description 目前参考的slt项目的值，后续需要根据实际需求调整
 */
export enum ColumnWidth {
  /**
   * 表格公共列宽 100px
   * @description 相当于默认值，如果未设置会自动使用这个值
   */
  Common = 100,
  /** 列表序号栏宽度 60px */
  RowIndex = 50,
  /** 表格公共复选框列宽度 54px */
  Checkbox = 54,
  /** 表格数字列宽 90px 例子: 123、￥12.30、12:00 */
  Number = 90,
  /** 表格公共备注列宽度 120px */
  Remark = 120,
  /** 表格公共手机号列宽度 130px 例子：+86-138****1234 */
  Phone = 130,
  /** 表格公共时间列宽度 字体12px时 --> 145px 例子：2023-08-22 15:10:22 */
  Time = 145,
  /** 表格公共时间列宽度 字体14px时 --> 165px */
  MiddleTime = 165,
  /** 表格操作列默认宽度 200px */
  Action = 200,
  /** 单据编号宽度 */
  BillNo = 160,
}

export type ColumnWidthType =
  | Uncapitalize<keyof typeof ColumnWidth>
  | number
  | `${number}%`;
