import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, css }) => ({
  table: css`
    .antd-resizable-header__handler {
      z-index: 2;
    }
    .antd-resizable-header__handler__line {
      width: 2px;
    }
    .antd-resizable-header__title--ellipsis {
      font-weight: normal; /* 设置表头字体不加粗 */
    }
    .antd-resizable-header__title {
      font-weight: normal; /* 设置表头字体不加粗 */
      user-select: none;
    }
    .ant-table {
      .ant-table-container {
        .ant-table-header,
        .ant-table-summary {
          min-height: 32px;
        }

        .ant-table-tbody-virtual-holder {
          position: sticky;
          top: 0;
        }

        .ant-table-tbody-virtual-scroll-container {
          overflow-y: scroll !important;
          position: relative;
          z-index: 11;
          height: 100%;
        }

        .ant-table-body {
          overflow-y: scroll !important;
        }

        .ant-table-body,
        .ant-table-content {
          scrollbar-color: rgb(217, 217, 217) transparent;
          scrollbar-gutter: stable;

          .ant-table-row {
            td {
              height: 32px;
            }
          }
        }
        .ant-table-thead {
          th {
            height: 32px;
            font-weight: normal; /* 表头不可拖拽表格设置表头字体不加粗 */
          }

          .antd-resizable-header {
            white-space: unset;
            user-select: none;
          }

          .antd-resizable-header::before {
            background-color: ${token.colorBorder} !important;
          }
        }

        .ant-table-tbody-virtual {
          .ant-table-cell {
            display: flex;
            align-items: center;
          }

          // virtual table 滚动条样式调整
          .ant-table-tbody-virtual-scrollbar {
            &.ant-table-tbody-virtual-scrollbar-vertical {
              visibility: hidden !important;
            }
            &.ant-table-tbody-virtual-scrollbar-horizontal {
              visibility: visible !important;
              z-index: 12;
            }
            // 滚动条颜色
            .ant-table-tbody-virtual-scrollbar-thumb {
              background-color: rgb(217, 217, 217) !important;
            }
          }

          .ant-table-selection-column {
            justify-content: center;
          }
        }
      }

      .ant-table-placeholder {
        .ant-table-cell {
          /** 空态不展示边框 */
          border: none !important;
        }
      }
    }
  `,
  rowClassName: css`
    background-color: #f0f5ff;
    .ant-table-cell-fix-left,
    .ant-table-cell-fix-right {
      background-color: #f0f5ff;
    }
    /* &:hover {
      .ant-table-cell-row-hover {
        background-color: #f0f5ff !important;
      }
    } */
  `,
  tableHasSummaryData: css`
    .ant-table {
      .ant-table-summary {
        font-size: ${token.fontSizeLG}px;
        color: ${token.colorText};
        background-color: ${token.colorWhite};
      }
    }
  `,
  tableNeedFullHeight: css`
    height: 100%;
    .ant-spin-nested-loading {
      height: 100%;
      .ant-spin-container {
        height: 100%;
        .ant-table-tbody {
          height: 100%;
        }
        .ant-table {
          height: 100%;
          .ant-table-container {
            height: 100%;
            display: flex;
            flex-direction: column;
            .ant-table-header {
              flex: none;
            }
            .ant-table-body {
              flex: 1;
              /* max-height: unset !important; */
              /* table {
                height: 100%;
              } */
            }
            .ant-table-content {
              height: 100%;
            }
          }
        }
      }
    }
  `,
  tableHeaderGroup: css`
    .ant-table {
      .ant-table-container {
        .ant-table-thead {
          tr {
            th {
              font-weight: ${token.fontWeightStrong};
              border-inline-end: 1px solid ${token.colorBorderSecondary} !important;
              border-bottom: 1px solid ${token.colorBorderSecondary} !important;

              ::before {
                content: none !important;
              }
            }
          }

          tr:first-of-type {
            th:last-of-type {
              border-inline-end: none !important;
            }
          }

          .ant-table-cell-fix-right {
            z-index: 3;
          }
        }
      }
    }
  `,
}));
