/** 默认分页数 20 */
export const defaultPageSize = 20;

/** 默认table请求全部数据分页条件 */
export const defaultAllTablePagination = {
  currentPage: 1,
  pageSize: 99999,
};

/** 默认table分页样式 */
export const defaultPaginationStyles = {
  size: 'small' as const,
  showSizeChanger: true,
  showQuickJumper: true,
  // eslint-disable-next-line @typescript-eslint/no-magic-numbers
  pageSizeOptions: [10, 20, 50, 100, 200],
};

/** 默认table分页配置 */
export const defaultPagination = {
  ...defaultPaginationStyles,
  current: 1,
  pageSize: 20,
  total: 0,
};

/** 默认金额数值精度 */
export const BASIC_PRICE_ACCURACY = 100;

/** 常用单位 */
export const units = Object.freeze({
  yuan: '元',
  g: 'g',
  kg: 'kg',
  b: 'B',
  kb: 'KB',
  mb: 'MB',
  gb: 'GB',
  tb: 'TB',
});

/** 常用符号 */
export const symbols = Object.freeze({
  yuan: '￥',
});

/** 抓取ERP商品支持的第三方平台 */
export const ERP_SUPPORT_PLATFORM_LIST = ['聚水潭'];
