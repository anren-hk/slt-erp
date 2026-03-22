import { useOpenTab } from '@/hooks/useOpenTab';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { routerMap } from '@/router/routerMap';
import {
  CaretRightOutlined,
  Condition,
  Flex,
  GoodsImage,
  TableOperationGroup,
  Tooltip,
  Typography,
} from '@slt/base-ui';
import { type CommonRecord } from '@slt/base-utils';
import { OperationLogModal, type BizTableRef } from '@slt/biz-ui';
import { bossBookPublisherSelectInput } from '@slt/services';
import {
  IsVolume,
  PLACEHOLDER,
  SystemLogType,
  maxInputPrice,
} from '@slt/utils';
import { createStyles } from 'antd-style';
import { useCallback, useMemo, useRef, useState, type Key } from 'react';
import { AuditStatus, auditStatusOptions } from './constants';

export const useOfficialBookInfoColumns = () => {
  const { styles } = useStyles();
  const { openTab } = useOpenTab();

  const tableRef = useRef<BizTableRef<CommonRecord>>(null);

  useTabRefresh({
    refreshFunc: () => {
      tableRef.current?.reload();
    },
  });

  const reloadTable = useCallback(() => {
    tableRef.current?.reload();
  }, [tableRef]);

  const [expandedRowKeys, setExpandedRowKeys] = useState<Key[]>([]);

  const onExpand = useCallback(
    (expanded: boolean, record: { id: Key }) => {
      if (expanded) {
        setExpandedRowKeys([...expandedRowKeys, record.id]);
      } else {
        setExpandedRowKeys(expandedRowKeys.filter((key) => key !== record.id));
      }
    },
    [expandedRowKeys],
  );

  const getOperationList = useCallback(
    (record: CommonRecord) => {
      const { status, auditReason, id } = record;

      const operationLog = {
        label: (
          <OperationLogModal
            isSpecialType
            id={id}
            operateModule={routerMap.bookInfo.name} // 官方标品
            searchSource={SystemLogType.ERP}
            tableId="17363044654"
          />
        ),
        key: 'log',
        show: false,
      };

      switch (status) {
        case AuditStatus['待审核']: {
          return [operationLog];
        }
        case AuditStatus['审核通过']: {
          return [
            {
              label: (
                <Typography.Link
                  onClick={() => {
                    openTab(routerMap.bookInfoEdit.route, {
                      search: {
                        id,
                      },
                    });
                  }}
                >
                  变更资料
                </Typography.Link>
              ),
              authId: '57',
              key: '变更资料',
              show: true,
            },
            {
              label: (
                <Typography.Link
                  onClick={() => {
                    openTab(routerMap.goodsInfoAdd.route, {
                      search: {
                        bookId: id,
                      },
                    });
                  }}
                >
                  创建商品
                </Typography.Link>
              ),
              key: '创建商品',
              show: true,
              authId: '63',
            },
            operationLog,
          ];
        }
        case AuditStatus['审核不通过']: {
          return [
            {
              label: (
                <Typography.Link
                  onClick={() => {
                    openTab(routerMap.bookInfoEdit.route, {
                      search: {
                        id,
                      },
                    });
                  }}
                >
                  编辑
                </Typography.Link>
              ),
              key: '编辑',
              show: true,
              authId: '57',
            },
            operationLog,
          ];
        }
      }
      return [operationLog];
    },
    [openTab],
  );

  const columns = useMemo(() => {
    return [
      {
        title: '主图',
        key: 'mainPicUrlList',
        render: (_: unknown, record: any) => {
          const { mainImageList = [] } = record;
          return (
            <Flex gap={4}>
              {mainImageList.length
                ? mainImageList.map((url: string) => {
                    return <GoodsImage size="small" key={url} src={url} />;
                  })
                : PLACEHOLDER}
            </Flex>
          );
        },
      },
      {
        title: 'ISBN',
        key: 'isbn',
        width: 200,
      },
      {
        title: '图书名称',
        key: 'bookName',
        width: 200,
        render: (text: string, record: CommonRecord) => {
          const onClick = () => {
            openTab(routerMap.bookInfoView.route, {
              search: {
                id: record.id,
              },
            });
          };
          if (text) {
            return <Typography.Link onClick={onClick}>{text}</Typography.Link>;
          } else {
            return null;
          }
        },
      },
      {
        title: '定价',
        key: 'price',
      },
      {
        title: '出版社',
        key: 'publisherName',
        width: 200,
      },
      {
        width: 'time',
        title: '出版时间',
        key: 'publishDate',
      },
      {
        title: '作者',
        key: 'author',
      },
      {
        title: '是否套装',
        key: 'isVolume',
        render: (isVolume: number, record: { id: Key }) => {
          const isExpanded =
            Boolean(isVolume) && expandedRowKeys.includes(record.id);

          const onClickExpand = () => {
            onExpand(!isExpanded, record);
          };

          return (
            <Flex gap="small">
              {IsVolume[isVolume]}
              <Condition visible={isVolume === 1}>
                <Tooltip title={isExpanded ? '收起' : '展开'}>
                  <CaretRightOutlined
                    className={`${styles.expandIcon} ${
                      isExpanded ? styles.rotated : ''
                    }`}
                    onClick={onClickExpand}
                  />
                </Tooltip>
              </Condition>
            </Flex>
          );
        },
      },
      {
        title: '套装明细-ISBN',
        key: 'booksIsbn',
        width: 200,
      },
      {
        title: '套装明细-分册名',
        key: 'volumeName',
        width: 200,
      },
      // {
      //   title: '套装明细-分册号',
      //   key: 'volumeNo',
      //   width: 200,
      // },
      {
        title: '审核状态',
        key: 'status',
        render: (status: number) => {
          return AuditStatus[status];
        },
      },
      {
        title: '操作',
        key: 'action',
        width: 'action',
        fixed: 'right',
        render: (_: unknown, record: CommonRecord) => {
          const operationList = getOperationList(record);
          if (operationList.length) {
            return <TableOperationGroup operationList={operationList} />;
          } else {
            return null;
          }
        },
      },
    ];
  }, [
    expandedRowKeys,
    styles.expandIcon,
    styles.rotated,
    onExpand,
    openTab,
    getOperationList,
  ]);

  const searchColumns = useMemo(() => {
    return [
      {
        formItemProps: {
          label: 'ISBN',
          name: 'isbnList',
        },
        key: 'isbnList',
        type: 'batchInput',
        fieldProps: {
          placeholder: '请输入ISBN',
          allowClear: true,
        },
      },
      {
        formItemProps: {
          label: '图书名称',
          name: 'bookName',
        },
        key: 'bookName',
        type: 'input',
        fieldProps: {
          placeholder: '请输入图书名称',
          allowClear: true,
        },
      },
      {
        formItemProps: {
          label: '出版社',
          name: 'publisherId',
        },
        key: 'publisherId',
        type: 'apiSelect',
        fieldProps: {
          placeholder: '请选择出版社',
          allowClear: true,
          request: bossBookPublisherSelectInput,
        },
      },
      {
        formItemProps: {
          label: '定价',
          name: 'pricingPrice',
        },
        key: 'pricingPrice',
        type: 'rangeInputNumber',
        fieldProps: {
          placeholder: '请输入定价',
          allowClear: true,
          fieldNames: {
            start: 'priceStart',
            end: 'priceEnd',
          },
          max: maxInputPrice,
          precision: 2,
        },
      },
      {
        formItemProps: {
          label: '出版时间',
          name: 'publishDate',
        },
        key: 'publishDate',
        type: 'rangePicker',
        fieldProps: {
          showRanges: false,
          picker: 'month',
          placeholder: '请选择出版时间',
          format: 'YYYY-MM',
          presets: [],
          allowClear: true,
          fieldNames: {
            start: 'publisherDateStart',
            end: 'publisherDateEnd',
          },
        },
      },
      {
        formItemProps: {
          label: '作者',
          name: 'author',
        },
        key: 'author',
        type: 'input',
        fieldProps: {
          placeholder: '请输入作者',
          allowClear: true,
        },
      },
      {
        formItemProps: {
          label: '审核状态',
          name: 'auditStatus',
        },
        key: 'auditStatus',
        type: 'select',
        fieldProps: {
          placeholder: '请选择审核状态',
          mode: 'multiple',
          allowClear: true,
          options: auditStatusOptions,
        },
      },
    ];
  }, []);

  return {
    tableRef,
    columns,
    searchColumns,
    expandedRowKeys,
    reloadTable,
  };
};

const useStyles = createStyles(({ token, css }) => ({
  expandIcon: css`
    cursor: pointer;
    transition: transform 0.3s;
    &:hover {
      color: ${token.colorPrimary};
    }
  `,
  rotated: css`
    transform: rotate(90deg);
  `,
}));
