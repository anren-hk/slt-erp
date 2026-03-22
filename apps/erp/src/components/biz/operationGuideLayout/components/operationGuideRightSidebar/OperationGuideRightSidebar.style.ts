import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token }) => {
  return {
    // 文档区域列表容器
    documentSectionsContainer: {
      display: 'flex',
      flexDirection: 'column',
      flex: 1,
      minHeight: 0,
      position: 'relative',
      overflow: 'visible',
    },
    // 关系图区域样式
    diagramSection: {
      marginBottom: token.marginMD,
      position: 'relative',
      '&:last-child': {
        marginBottom: 0,
        '&::after': {
          display: 'none',
        },
      },
      '&::after': {
        content: '""',
        position: 'absolute',
        bottom: `-${token.marginMD}px`,
        left: 0,
        right: 0,
        height: '12px',
        backgroundColor: 'rgb(245,245,245)',
      },
    },

    diagramSectionContent: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'flex-start',
    },
    diagramContainer: {
      width: '100%',
      display: 'flex',
      justifyContent: 'center',
      '& img': {
        maxWidth: '100%',
        height: 'auto',
        display: 'block',
      },
      '& > *': {
        maxWidth: '100%',
      },
    },

    // 文档区域样式
    documentSection: {
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: token.colorWhite,
      marginBottom: token.marginMD,
      position: 'relative',

      '&:last-child': {
        marginBottom: 0,
        '&::after': {
          display: 'none',
        },
      },
      '&::after': {
        content: '""',
        position: 'absolute',
        bottom: `-${token.marginMD}px`,
        left: 0,
        right: 0,
        height: '12px',
        backgroundColor: 'rgb(245,245,245)',
      },
    },
    documentSectionTitle: {
      padding: `${token.paddingMD}px ${token.paddingLG}px`,
      fontSize: token.fontSizeLG,
      fontWeight: 500,
      backgroundColor: 'rgb(245,245,245)',
      flexShrink: 0,
      height: '72px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'flex-start',
      position: 'relative',
      overflow: 'hidden',
    },
    documentSectionTitleWithImage: {
      position: 'relative',
      padding: 0,
      overflow: 'hidden',
    },
    documentSectionTitleImage: {
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      objectFit: 'cover',
      objectPosition: 'left center',
      borderTopLeftRadius: '10px',
    },
    documentSectionTitleText: {
      position: 'relative',
      zIndex: 1,
      padding: '16px 24px',
      display: 'flex',
      width: '100%',
      height: '100%',
      alignItems: 'center',
      color: '#fff',
    },
    documentSectionContent: {
      padding: token.paddingSM,
    },
    documentGroup: {
      marginBottom: token.marginLG,
      '&:last-child': {
        marginBottom: 0,
      },
    },
    documentGroupTitle: {
      display: 'flex',
      padding: `${token.paddingXS}px ${token.paddingSM}px`,
      marginBottom: token.marginSM,
      backgroundColor: '#E6F4FF',
      borderRadius: '4px',
      fontSize: token.fontSize,
      fontWeight: 500,
      color: token.colorTextHeading,
      gap: token.marginXXS,
    },
    documentItemsContainer: {
      display: 'flex',
      flexWrap: 'wrap',
      padding: `0 ${token.paddingXS}px `,
      gap: token.marginXS,
    },
    documentItem: {
      flex: '1 1 calc(50% - 4px)',
      minWidth: '100px',
      display: 'block',
      padding: `${token.paddingXXS}px `,
      fontSize: token.fontSizeSM,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      color: token.colorPrimary,
    },
  };
});
