import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => {
  return {
    iconWrapper: {
      position: 'relative',
      fontSize: 22,
      borderRadius: 4,
      transition: 'background-color 0.3s, opacity 0.3s, transform 0.3s', // 动画平滑过渡
      cursor: 'pointer',
      '&:hover': {
        backgroundColor: 'rgb(230,244,255)',
        borderRadius: '50%',
        transitionDelay: '0.1s',
      },
    },
    disabled_IconWrapper: {
      fontSize: 22,
      color: '#BFBFBF',
      '&:hover': {
        cursor: 'not-allowed',
      },
    },

    highlightedRow: css`
      &.ant-table-row {
        background-color: rgb(240, 245, 255) !important;
        transition: background-color 0.3s ease;
        .ant-table-cell-fix-right {
          background-color: rgb(240, 245, 255) !important;
          transition: background-color 0.3s ease;
        }
      }
    `,
  };
});
