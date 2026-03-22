import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token }) => {
  return {
    // 左侧边栏容器
    leftSidebarContainer: {
      display: 'flex',
      flexDirection: 'column',
      width: '100%',
      backgroundColor: token.colorWhite,
      minHeight: '100%',
    },
    // 区域容器
    section: {
      display: 'flex',
      flexDirection: 'column',
      borderBottom: `1px solid ${token.colorBorderSecondary}`,
      '&:last-child': {
        borderBottom: 'none',
      },
    },
    // 有背景图的区域容器（Tabs 场景时使用）
    sectionWithBg: {
      display: 'flex',
      flexDirection: 'column',
      position: 'relative',
      overflow: 'hidden',
      '&:last-child': {
        borderBottom: 'none',
      },
    },
    // 有背景图的区域容器（非 Tabs 场景时，背景图应用到整个容器包括标题）
    sectionWithBgFull: {
      display: 'flex',
      flexDirection: 'column',
      position: 'relative',
      overflow: 'hidden',
      backgroundImage: `linear-gradient(to bottom, rgba(151, 186, 249), transparent), var(--bg-image-url)`,
      backgroundSize: 'cover',
      backgroundRepeat: 'no-repeat',
      backgroundPosition: 'center',
      '&:last-child': {
        borderBottom: 'none',
      },
    },
    // 区域标题
    sectionTitle: {
      padding: `${token.paddingXS}px ${token.paddingMD}px`,
      fontSize: token.fontSizeLG,
      fontWeight: 500,
      backgroundColor: token.colorBgContainer,
      flexShrink: 0,
      // 当有背景图时，标题背景透明
      '&[data-has-bg]': {
        backgroundColor: 'transparent',
      },
    },
    // 区域内容
    sectionContent: {
      padding: `0 ${token.paddingXS}px ${token.paddingMD}px`,
    },
    // 有背景图的区域内容（非 Tabs 此时背景图和渐变层已经应用到容器，内容区域只需要透明背景）
    sectionContentWithBg: {
      padding: `0 ${token.paddingXS}px ${token.paddingMD}px`,
      backgroundColor: 'transparent',
      minHeight: '100%',
      overflow: 'hidden',
    },
    // 有背景图的区域内容（Tabs 多标签场景 背景图和渐变只应用到 Tabs 的内容面板，不覆盖 tab label）
    sectionContentWithBgTabs: {
      padding: 0,
      backgroundColor: 'transparent',
      overflow: 'hidden',
      '& .ant-tabs': {
        height: '100%',
        overflow: 'hidden',
        '& .ant-tabs-nav': {
          backgroundColor: token.colorBgContainer,
          margin: 0,
          padding: `0 ${token.paddingSM}px`,
          flexShrink: 0,
        },
        '& .ant-tabs-content-holder': {
          backgroundImage: `linear-gradient(to bottom, rgba(151, 186, 249), transparent), var(--bg-image-url)`,
          backgroundSize: 'cover',
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'center',
          backgroundClip: 'padding-box',
          minHeight: '100%',
          overflow: 'hidden',
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
        },
        '& .ant-tabs-content': {
          height: '100%',
          padding: 0,
          overflow: 'hidden',
          flex: 1,
          '& .ant-tabs-tabpane': {
            height: '100%',
            padding: 0,
            overflow: 'hidden',
          },
        },
      },
    },
  };
});
