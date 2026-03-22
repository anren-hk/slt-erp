import { createStyles } from 'antd-style';

const useStyles = createStyles(({ token, css }) => {
  return {
    message_wrap: css`
      display: flex;
    `,
    message_content: {
      textAlign: 'left',
      lineHeight: '22px',
      wordBreak: 'break-all',
    },
    message_close_icon: css`
      position: absolute;
      top: 0;
      right: 0;
      width: 38px;
      height: 38px;
      cursor: pointer;
      text-align: center;
      line-height: 38px;

      .anticon-close {
        margin-right: 0;
        font-size: ${token.fontSize};
        color: ${token.colorIcon};
      }

      &:hover {
        .anticon-close {
          color: ${token.colorIconHover};
        }
      }
    `,
  };
});

export default useStyles;
