import { createStyles } from 'antd-style';

const useStyles = createStyles(({ token, css, prefixCls }) => {
  return {
    fit_width_modal: {
      maxWidth: '85%',
    },
    fit_height_modal: {
      [`.${prefixCls}-modal-content`]: {
        height: '100%',
        maxHeight: 'calc(100vh - 180px)',
      },
    },
    fixed_max_height_modal: {
      [`.${prefixCls}-modal-content`]: {
        minHeight: '400px',
        height: 'calc(100vh - 180px)',
      },
    },
    custom_antd_modal: {
      [`.${prefixCls}-modal-content`]: {
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',

        [`.${prefixCls}-modal-body`]: {
          display: 'flex',
          flexDirection: 'column',
          flex: '1',
          overflowY: 'auto',
        },
      },
    },
    title_bordered_modal: {
      [`.${prefixCls}-modal-header`]: {
        position: 'relative', // 设置为相对定位
        marginBottom: token.marginSM,
        // 添加伪元素
        '&::after': {
          content: '""',
          position: 'absolute',
          left: `-${token.paddingLG}px`,
          right: `-${token.paddingLG}px`,
          bottom: `-${token.paddingSM}px`,
          height: '1px',
          backgroundColor: 'rgba(229, 230, 235, 1)', // 设置颜色
        },
      },
      [`.${prefixCls}-modal-body`]: {
        paddingTop: `${token.padding}px`,
      },
    },
  };
});

export default useStyles;
