import { pageContainerMinWidth } from '@/constants/common';
import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, css }) => ({
  wrapper: {
    height: '100%',
    padding: `${token.paddingXL}px 0`,
  },
  content: {
    flex: 1,
    width: pageContainerMinWidth,
  },
  footerWrapper: {
    backgroundColor: token.colorWhite,
  },

  market_wrapper: css`
    background-image: url('https://staticcdn.shuliantong.cn/app/upload/forever/prod/basic/default/49/1554251_4320_1386_57ddde42ed78-4eeb-8cc7-afe909aa93e9.png');
    background-repeat: no-repeat;
    background-size: 100%;
    background-position: 0 0;
  `,
}));
