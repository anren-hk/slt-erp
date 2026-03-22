/**打印组件枚举 */
export enum PrintToolCodeEnum {
  /**菜鸟 */
  'CN' = 'CN',
  /**京东无界 */
  'JDWJ' = 'JDWJ',
  /**拼多多 */
  'PDD' = 'PDD',
  /**抖音 */
  'DY' = 'DY',
  /**快手 */
  'KS' = 'KS',
  /**小红书 */
  'XHS' = 'XHS',
  /**微信小店 */
  'WXSTORE' = 'WXSTORE',
}

/**菜鸟打印组件通信地址*/
export const webSocketUrlCN = 'ws://localhost:13528';

/**菜鸟打印组件下载地址 */
export const printDownloadUrlCN =
  'https://cdn-cloudprint.cainiao.com/waybill-print/cainiao-x-print/prod/win/cainiao-x-print-win-86.exe';

/**
 * 各平台打印组件相关信息
 * 有赞使用菜鸟组件
 */
export const printToolInfo: {
  [key in PrintToolCodeEnum]: {
    /**名称 */
    name: string;
    /**打印组件通信地址 */
    webSocketUrl: string;
    /**打印组件下载地址 */
    downloadUrl: string;
  };
} = {
  [PrintToolCodeEnum.CN]: {
    name: '菜鸟',
    webSocketUrl: webSocketUrlCN,
    downloadUrl: printDownloadUrlCN,
  },
  [PrintToolCodeEnum.JDWJ]: {
    name: '京东',
    webSocketUrl: 'ws://localhost:9113',
    downloadUrl: 'https://prod-oms-app-cprt.jdwl.com/OpenCloudPrint/setup.exe',
  },
  [PrintToolCodeEnum.PDD]: {
    name: '拼多多',
    webSocketUrl: 'ws://localhost:5000',
    downloadUrl:
      'https://meta.pinduoduo.com/api/one/app/v1/lateststable?appId=com.xunmeng.pddprint&platform=windows',
  },
  [PrintToolCodeEnum.DY]: {
    name: '抖音',
    webSocketUrl: 'ws://localhost:13888',
    downloadUrl: 'https://logistics.douyinec.com/davinci/CloudPrintClient',
  },
  [PrintToolCodeEnum.WXSTORE]: {
    name: '微信小店',
    webSocketUrl: 'ws://localhost:12705',
    downloadUrl:
      'https://res.wx.qq.com/shop/print/ChannelsShopPrintClient-setup.exe',
  },
  [PrintToolCodeEnum.XHS]: {
    name: '小红书',
    webSocketUrl: 'ws://localhost:10818',
    downloadUrl:
      'https://xhswaybill-printer-1251524319.cos.ap-shanghai.myqcloud.com/XHSPrintClient/prod/windows/xhs-electron-printer_x64-setup.exe',
  },
  [PrintToolCodeEnum.KS]: {
    name: '快手',
    webSocketUrl: 'ws://localhost:16888/ks/printer',
    downloadUrl:
      'https://cloudprint.kwaixiaodian.com/rest/pc/scm/ebill/print/installer/download',
  },
};
