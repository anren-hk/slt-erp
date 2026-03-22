import { createStyles } from 'antd-style';

export const useStyles = createStyles(() => {
  return {
    custom_upload_wrapper: {
      display: 'flex',
      alignItems: 'start',
      flexWrap: 'wrap',
      maxWidth: '100%',
      gap: '20px 12px',
    },
    upload_draggable: {
      position: 'relative',
      width: '84px',
      height: '84px',
    },
    upload_draggable_extra: {
      cursor: 'move !important',
    },
  };
});
