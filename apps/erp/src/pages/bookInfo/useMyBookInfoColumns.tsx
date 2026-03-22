import { useOpenTab } from '@/hooks/useOpenTab';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { routerMap } from '@/router/routerMap';
import {
  CaretRightOutlined,
  Condition,
  Flex,
  GoodsImage,
  Modal,
  msgSuccess,
  TableOperationGroup,
  Tooltip,
  Typography,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { OperationLogModal, type BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  basicBooksDeleteById,
  BasicBooksDeleteSourceType,
  basicBooksQueryGoodsReferenceCountByBooksId,
  bossBookPublisherSelectInput,
} from '@slt/services';
import { IsVolume, maxInputPrice, SystemLogType } from '@slt/utils';
import { createStyles } from 'antd-style';
import type { Key } from 'react';
import { useCallback, useMemo, useRef, useState } from 'react';
import { AuditReasonModal } from './components/AuditReasonModal';
import {
  AuditStatus,
  auditStatusOptions,
  AuditType,
  auditTypeOptions,
} from './constants';

export const useMyBookInfoColumns = () => {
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

  const { mutate: queryGoodsReferenceCount } = useMutation(
    basicBooksQueryGoodsReferenceCountByBooksId,
  );

  const { mutate: deleteBookInfo } = useMutation(basicBooksDeleteById);

  const onDeleteBookInfo = useCallback(
    async (id: string) => {
      const { data = 0 } = await queryGoodsReferenceCount({ id });
      if (data > 0) {
        Modal.warning({
          title: '提示',
          content: '当前资料已被客户创建商品时引用，不支持删除',
        });
      } else {
        Modal.confirm({
          title: '提示',
          content: '是否确认删除当前资料',
          onOk: async () => {
            const res = await deleteBookInfo({
              id,
              source: BasicBooksDeleteSourceType.ERP系统,
            });
            if (res.success) {
              msgSuccess('删除成功');
              reloadTable();
            }
          },
        });
      }
    },
    [deleteBookInfo, queryGoodsReferenceCount, reloadTable],
  );

  const getOperationList = useCallback(
    (record: CommonRecord) => {
      const { status, auditReason, id } = record;
      switch (status) {
        case AuditStatus['待审核']: {
          return [
            // {
            //   label: (
            //     <OperationConfirm
            //       tableId="1730709353"
            //       batch={false}
            //       successMsg="撤销审核成功"
            //       reload={reloadTable}
            //       modalProps={{
            //         title: '提示',
            //         content: '确定撤销资料审核吗',
            //         type: 'warning',
            //         onOk: () => {},
            //       }}
            //     >
            //       {(onClick) => {
            //         return (
            //           <Typography.Link onClick={onClick}>
            //             撤销审核
            //           </Typography.Link>
            //         );
            //       }}
            //     </OperationConfirm>
            //   ),
            //   key: '撤销审核',
            //   show: true,
            // },
          ];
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
              key: '变更资料',
              authId: '57',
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
                  authId="56"
                >
                  创建商品
                </Typography.Link>
              ),
              key: '创建商品',
              show: true,
              authId: '63',
            },
          ];
        }
        case AuditStatus['审核不通过']: {
          return [
            {
              label: <AuditReasonModal auditReason={auditReason} />,
              key: '查看失败原因',
              show: true,
            },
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
            {
              label: (
                <Typography.Link onClick={() => onDeleteBookInfo(id)}>
                  删除
                </Typography.Link>
              ),
              key: '删除',
              show: true,
              authId: '58',
            },
          ];
        }
      }
      return [];
    },
    [onDeleteBookInfo, openTab],
  );

  const columns = useMemo(() => {
    return [
      {
        title: '主图',
        key: 'mainPicUrlList',
        render: (_: unknown, record: any) => {
          return (
            <Flex gap={4}>
              {record.mainImageList?.map((url: string) => {
                return <GoodsImage size="small" key={url} src={url} />;
              })}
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
        title: '审核类型',
        key: 'auditType',
        render: (auditType: number) => {
          return AuditType[auditType];
        },
      },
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
          if (record.status !== undefined) {
            return (
              <TableOperationGroup
                operationList={[
                  ...operationList,
                  {
                    label: (
                      <OperationLogModal
                        isSpecialType
                        operateModule={routerMap.bookInfo.name} // 我的标品
                        searchSource={SystemLogType.ERP}
                        id={record.id}
                        tableId="1736304178"
                      />
                    ),
                    key: 'log',
                    show: true,
                  },
                ]}
              />
            );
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
        key: 'goodsName',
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
          precision: 2,
          max: maxInputPrice,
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
          presets: [],
          placeholder: '请选择出版时间',
          allowClear: true,
          format: 'YYYY-MM',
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
      {
        formItemProps: {
          label: '审核类型',
          name: 'auditType',
        },
        key: 'auditType',
        type: 'select',
        fieldProps: {
          placeholder: '请选择审核类型',
          allowClear: true,
          options: auditTypeOptions,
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
  segmentedControl: css`
    .ant-col.ant-form-item-control {
      max-width: initial !important;
    }
  `,
}));
