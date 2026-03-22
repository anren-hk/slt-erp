import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css, token, prefixCls }) => {
  return {
    container: css`
      .${prefixCls}-row.${prefixCls}-form-item-row {
        align-items: baseline;
      }
    `,
    checkableTag: css`
      .${prefixCls}-tag.${prefixCls}-tag-checkable {
        user-select: none;
        border-radius: 4px;
        margin-right: 0;
        color: ${token.colorTextLabel};

        &.${prefixCls}-tag-checkable-checked {
          background-color: white;
          border-color: ${token.colorPrimaryBorder};
          color: ${token.colorPrimaryText};
        }

        :hover {
          color: ${token.colorPrimary};
          background-color: transparent;
        }
      }
    `,
    baseTagFont: css`
      .${prefixCls}-form-item-no-colon {
        font-size: 14px;
      }
      .${prefixCls}-tag {
        font-size: 14px;
      }
    `,
    selected_conditions: css`
      .${prefixCls}-tag.${prefixCls}-tag-blue,
        .anticon-close.${prefixCls}-tag-close-icon {
        color: ${token.colorPrimary};
      }
    `,
  };
});
