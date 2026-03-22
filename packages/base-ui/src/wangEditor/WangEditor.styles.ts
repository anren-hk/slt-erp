import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => {
  return {
    editor: css`
      .w-e-text-placeholder {
        top: 10px;
      }

      .w-e-scroll {
        padding: 10px 0;

        p,
        h1,
        h2,
        h3 {
          margin: 0;
        }
      }
    `,
  };
});
