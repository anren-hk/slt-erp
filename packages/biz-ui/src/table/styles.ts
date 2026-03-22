import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, css }) => ({
  tableWrapper: css`
    .ant-table-wrapper {
      .ant-spin-container {
        .ant-table {
          .ant-table-container {
            .ant-table-tbody-virtual {
              .ant-table-selection-column {
                justify-content: center;
              }
            }
          }
        }
      }
    }
  `,
  editRowClassName: css`
    background-color: #f0f5ff;
    .ant-table-cell-fix-left,
    .ant-table-cell-fix-right {
      background-color: #f0f5ff;
    }
    &:hover {
      .ant-table-cell-row-hover {
        background-color: #f0f5ff !important;
      }
    }
  `,

  floatButton: css`
    /* 布局 */
    display: flex;
    align-items: center;
    justify-content: center;
    position: absolute;
    top: 50%;
    right: 0;
    height: 40px;
    padding: ${token.paddingSM}px;
    z-index: 20;
    /* 字体与文本 */
    font-size: 14px;
    color: rgb(23, 119, 255);
    /* 视觉效果 */
    background: ${token.colorWhite};
    border-top-left-radius: 20px;
    border-bottom-left-radius: 20px;
    box-shadow:
      -2px 3px 4.5px 0px #0000001a,
      0px -2px 4px 0px #0000000f;
    /* 交互效果 */
    cursor: pointer;
    &:hover {
      background: ${token['blue-1']};
    }
  `,
}));
