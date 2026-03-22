import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, css, cx, prefixCls }) => {
  return {
    anchor: css`
      height: '100%';
      .${prefixCls}-anchor {
        &::before {
          display: none;
        }
        .${prefixCls}-anchor-link {
          padding-inline: 0;
        }

        .${prefixCls}-anchor-ink-visible {
          display: none !important;
        }
      }
    `,
    form_content: {
      width: '100%',
    },
    form_item_style: css`
      .${prefixCls}-form-item-control {
        max-width: 100% !important;
      }
    `,
  };
});
