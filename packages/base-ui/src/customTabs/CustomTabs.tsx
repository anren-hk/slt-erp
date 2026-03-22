import { Tabs, type TabsProps } from 'antd';
import { createStyles } from 'antd-style';

type CustomTabsProps = TabsProps;

export const CustomTabs = (props: CustomTabsProps) => {
  const { className, ...restProps } = props;
  const { styles } = useStyles();
  return (
    <Tabs
      type="card"
      size="small"
      className={`${styles.tabs_style} ${className}`}
      {...restProps}
    />
  );
};

export const useStyles = createStyles(({ token, css, cx, prefixCls }) => {
  return {
    tabs_style: css`
      &.${prefixCls}-tabs {
        .${prefixCls}-tabs-nav {
          padding-top: ${token.paddingXS}px;
          margin-bottom: ${token.marginXS}px;
          position: relative;
          font-size: ${token.fontSizeLG}px;

          .${prefixCls}-tabs-nav-wrap {
            height: 30px;
            line-height: 30px;
            padding: 0 ${token.paddingSM}px;
          }

          .${prefixCls}-tabs-tab {
            margin-right: 2px;
            border-radius: 6px 6px 0 0 !important;
            color: ${token.colorTextSecondary};
            background: #fafafa;
          }
        }
      }
      .${prefixCls}-tabs-tab-active {
        color: ${token.colorPrimary};
        border-bottom: 1px solid #f0f0f0 !important;
        background: ${token.colorWhite} !important;
        font-weight: 500;
      }
    `,
  };
});
