import type { ConfigProviderProps } from 'antd';

/**
 * 后台系统如：ERP管理系统，后台运营管理系统的样式主题
 * 其他场景下，如无设计说明，不对主题样式做变更
 */
export const managementSystemTheme = {
  components: {
    Table: {
      cellPaddingBlock: 4,
      cellPaddingInline: 8,
    },
    Form: {
      labelColonMarginInlineEnd: 0,
    },
    Tabs: {
      titleFontSize: 14,
    },
    Layout: {
      headerBg:
        'linear-gradient(to right, rgba(236, 248, 255, 1), rgba(218, 231, 255, 1))',
    },
    Modal: {
      borderRadiusLG: 6,
      titleFontSize: 16,
    },
    Notification: {
      borderRadiusLG: 6,
    },
  },
  token: {
    borderRadius: 2,
    fontSize: 12,
    fontSizeSM: 12,
    fontSizeXS: 12,
  },
};

/**
 * 选品市场的样式主题
 */
export const marketTheme: ConfigProviderProps['theme'] = {
  token: {
    colorText: '#1F1F1F',
    colorTextDescription: '#8C8C8C',
  },
};
