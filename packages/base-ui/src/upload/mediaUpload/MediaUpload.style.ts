import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token }) => {
  return {
    media_upload: {
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
    },
    upload_entry: {
      // display: 'flex',
      // gap: '8px',
      // height: '84px',
    },
    preview_list: {
      display: 'flex',
      gap: '8px',
      flexWrap: 'wrap',
    },
  };
});
