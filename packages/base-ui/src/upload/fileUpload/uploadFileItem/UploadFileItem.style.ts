import { createStyles } from 'antd-style';
export const useStyles = createStyles(({ cx, token, css }) => {
  const file_del = cx(css`
    color: ${token.colorPrimary};
    display: flex;
    cursor: pointer;
    font-size: ${token.fontSizeHeading4}px;
  `);

  return {
    upload_file_item: css`
      margin-bottom: ${token.marginXXS}px;
      display: flex;
      width: 100%;
      flex-direction: column;

      &:hover {
        background-color: ${token.colorFillTertiary};
      }
    `,
    file_content: {
      display: 'flex',
      alignItems: 'center',
    },
    file_icon: {
      display: 'flex',
      color: token.colorTextDescription,
      fontSize: token.fontSizeHeading4,
    },
    file_path: {
      width: '100%',
      marginLeft: token.marginXS,
      marginRight: token.marginXS,
      color: token.colorPrimary,
    },
    file_del,
  };
});
