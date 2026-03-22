import { createStyles } from 'antd-style';

export const useStyle = createStyles(({ css }) => {
  return {
    th_wrapper: css`
      overflow: unset !important;
    `,
    react_resizable_handle: css`
      position: absolute;
      right: -5px;
      bottom: 0;
      z-index: 1;
      width: 10px;
      height: 100%;
      cursor: col-resize;

      &:hover::before {
        position: absolute;
        top: 0;
        bottom: 0;
        left: 30%;
        border-left: solid 2px #000;
        content: '';
      }
    `,
    groupSeparator: css`
      &::before {
        position: absolute;
        top: 50%;
        inset-inline-end: 0;
        width: 1px;
        height: 1.6em;
        background-color: #f0f0f0;
        transform: translateY(-50%);
        transition: background-color 0.2s;
        content: '';
      }
    `,
    active: css`
      &::before {
        position: absolute;
        top: 0;
        bottom: 0;
        left: 50%;
        border-left: solid 2px #000;
        content: '';
      }
    `,
  };
});
