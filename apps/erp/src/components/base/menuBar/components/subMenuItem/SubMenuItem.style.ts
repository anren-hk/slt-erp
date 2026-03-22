import { createStyles, cx } from 'antd-style';

export const useStyles = createStyles(({ token, css }) => {
  const menu_item_edit = cx(css`
    color: ${token.colorTextDescription};
    display: none;
    min-width: 16px;
    font-size: ${token.fontSizeHeading5}px;
  `);

  return {
    menu_item_outer: {
      width: '170px',
      height: '32px',
      marginLeft: token.marginSM,
      marginRight: token.marginSM,
    },
    menu_item: css`
      padding-left: 22px;
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      cursor: pointer;
      box-sizing: border-box;

      &:hover {
        background: ${token.blue1};
        color: ${token.blue6};

        .${menu_item_edit} {
          display: block;
        }
      }
    `,
    menu_item_active: {
      color: `${token.blue6}!important`,
      background: `${token.blue1}!important`,
    },
    menu_item_name: {
      display: '-webkit-box',
      WebkitLineClamp: 1,
      WebkitBoxOrient: 'vertical',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      fontSize: token.fontSizeSM,
      fontWeight: 400,
    },
    menu_item_edit,
    edit_input: {
      width: '100%',
      height: '100%',
    },
  };
});
