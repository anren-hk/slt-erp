import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, prefixCls, css }) => {
  return {
    switch_triangle: css`
      z-index: 1;
      position: absolute;
      top: 38px;
      right: 10px;
      width: 110px;
      height: 54px;
      transform: rotate(48deg);
      background: ${token.colorWhite};
    `,
    switch_img_wrap: css`
      position: absolute;
      top: 8px;
      right: 8px;
      width: 73px;
      height: 80px;
      cursor: pointer;
    `,
    switch_img: css`
      width: 73px;
    `,
  };
});
