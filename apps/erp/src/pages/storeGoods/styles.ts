import { createStyles } from 'antd-style';

const useStyles = createStyles(({ css }) => {
  return {
    dropdown: css`
      .ant-dropdown-menu-item {
        padding: 0 !important;

        .ant-dropdown-menu-title-content {
          display: flex;
        }

        .ant-typography {
          padding: 5px 12px;
          width: 100%;
        }
      }
    `,

    downloadModal: css`
      .ant-modal-body {
        padding: 0 !important;
      }

      .ant-modal-footer {
        position: relative;

        &::before {
          content: '';
          position: absolute;
          right: -24px;
          top: -16px;
          left: -24px;
          height: 1px;
          background-color: rgba(229, 230, 235, 1);
          z-index: 1;
        }
      }
    `,

    shopListRadio: css`
      .ant-radio-wrapper {
        width: 100%;
        max-width: 100%;
        overflow: hidden;
      }

      .ant-radio-wrapper .ant-radio + span {
        width: 0;
        flex: 1;
        min-width: 0;
        overflow: hidden;
      }
    `,
    dropdownBtn: css`
      .ant-btn {
        padding: 0;
      }
    `,
  };
});

export default useStyles;
