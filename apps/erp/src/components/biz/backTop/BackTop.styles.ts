import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ prefixCls, token, css }) => ({
  backTop: css`
    width: 56px;
    height: 80px;
    /* top: 511px; */
    bottom: calc(100vh - 511px);
    border-radius: 6px;

    .${prefixCls}-float-btn-body {
      border-radius: 6px;
      padding: 8px 12px;

      .${prefixCls}-float-btn-content {
        height: 100%;
        gap: 6px;
        padding: 0;
        justify-content: space-between;

        .${prefixCls}-float-btn-icon {
          width: 100%;
          margin: 0;
          font-size: 24px;
        }

        .${prefixCls}-float-btn-description {
          line-height: 18px;
        }
      }
    }
  `,
}));
