import { createStyles } from 'antd-style';

// 使用createStyles和tailwind结合的方式定义样式
export default createStyles(({ css, token }) => ({
  dateRangeWrapper: css`
    display: flex;
    width: 100%;
  `,

  rangePicker: css`
    flex: 1;
    min-width: 230px;
  `,

  buttonGroup: css`
    margin-left: 8px;

    .ant-btn {
      padding: 0 8px;
    }
  `,

  disabled: css`
    cursor: not-allowed;
    color: ${token.colorTextDisabled};
    background-color: ${token.colorBgContainerDisabled};
    border-color: ${token.colorBorder};
  `,

  readOnly: css`
    pointer-events: none;
    background-color: ${token.colorBgContainerDisabled};
  `,
}));
