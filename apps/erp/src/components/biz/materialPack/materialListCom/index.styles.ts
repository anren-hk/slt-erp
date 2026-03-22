import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css, token }) => {
  return {
    basic_card: css`
      position: relative;
      padding: 0 ${token.paddingXS}px;
      width: 128px;
      height: 168px;
      border-radius: 4px;
      background-color: #fafafa;
      border: 1px solid #fafafa;
    `,
    material_card: css`
      &:hover {
        border: 1px solid ${token.blue4};
      }
    `,
  };
});
