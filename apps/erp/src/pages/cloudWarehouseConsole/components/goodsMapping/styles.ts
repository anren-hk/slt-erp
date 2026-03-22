import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, css }) => ({
  selected: css`
    position: relative;
    background: ${token.colorPrimaryBg};
    overflow: hidden;

    &::after {
      content: '';
      position: absolute;
      top: -20px;
      right: -20px;
      width: 40px;
      height: 40px;
      background: ${token.colorPrimary};
      transform: rotate(45deg);
    }

    &::before {
      content: '✓';
      position: absolute;
      top: 0px;
      right: 4px;
      color: white;
      font-size: 12px;
      z-index: 1;
    }
  `,
}));
