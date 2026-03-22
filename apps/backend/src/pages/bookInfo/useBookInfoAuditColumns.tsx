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
  type TableColumnType,
} from '@slt/base-ui';
import { type CommonRecord } from '@slt/base-utils';
import { OperationLogModal, type BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  basicBooksDeleteById,
  BasicBooksDeleteSourceType,
  basicBooksQueryGoodsReferenceCountByBooksId,
  bossBookPublisherSelectInput,
  iacTenantQueryName,
  iacTenantUserLikeName,
  type BooksVO,
} from '@slt/services';
import {
  CreateWayEnum,
  enumToOptions,
  maxInputPrice,
  PLACEHOLDER,
  SystemLogType,
} from '@slt/utils';
import { createStyles } from 'antd-style';
import { useCallback, useMemo, useRef, useState, type Key } from 'react';
import { AuditBookInfoModal } from './components/AuditBookInfoModal';
import { QuoteDetailsModal } from './components/QuoteDetailsModal';
import { AuditStatus, AuditType, auditTypeOptions } from './constants';

type Props = {
  type: 'pendingAudit' | 'auditPassed' | 'auditFailed' | 'all';
};

export const useBookInfoAuditColumns = (props: Props) => {
  const { type } = props;

  const [selectedTenantId, setSelectedTenantId] = useState<string>();

  const { styles } = useStyles();

  const { openTab } = useOpenTab();

  const tableRef = useRef<BizTableRef<CommonRecord>>(null);

  useTabRefresh({
    refreshFunc: () => {
      tableRef.current?.reload();
    },
  });

  const { mutate: queryGoodsReferenceCount } = useMutation(
    basicBooksQueryGoodsReferenceCountByBooksId,
  );

  const { mutate: deleteBookInfo } = useMutation(basicBooksDeleteById);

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
              source: BasicBooksDeleteSourceType.运用后台系,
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

  const getOperationLogConfig = useCallback((record: { id?: string }) => {
    return {
      label: (
        <OperationLogModal
          isSpecialType
          operateModule={routerMap.bookInfo.name}
          searchSource={SystemLogType.BACKEND}
          id={record.id}
          tableId="1736304150"
        />
      ),
      key: 'log',
      show: true,
    };
  }, []);

  const columns = useMemo<
    TableColumnType<BooksVO & { booksIsbn?: boolean }>[]
  >(() => {
    switch (type) {
      case 'pendingAudit': {
        return [
          {
            title: '主图',
            key: 'mainPicUrlList',
            render: (_: unknown, record) => {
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
            width: 160,
          },
          {
            title: '图书名称',
            key: 'bookName',
            width: 160,
            render: (text: string, record) => {
              return (
                <Typography.Link
                  onClick={() => {
                    openTab(routerMap.bookInfoView.route, {
                      search: {
                        reviewId: record.reviewId,
                      },
                    });
                  }}
                >
                  {text}
                </Typography.Link>
              );
            },
          },
          {
            title: '定价',
            key: 'price',
          },
          {
            title: '出版社',
            key: 'publisherName',
            width: 160,
          },
          {
            title: '出版时间',
            key: 'publishDate',
            render: (text: string) => {
              return text?.split(' ')?.[0];
            },
          },
          {
            title: '作者',
            key: 'author',
          },
          {
            title: '是否套装',
            key: 'isVolume',
            render: (isVolume: number) => {
              return isVolume ? '是' : '否';
            },
          },
          {
            title: '审核类型',
            key: 'auditType',
            render: (auditType: number) => {
              return AuditType[auditType];
            },
          },
          {
            title: '提交企业',
            key: 'createTenantName',
          },
          {
            title: '提交账号',
            key: 'createUserName',
          },
          {
            title: '提交时间',
            key: 'submitTime',
            width: 160,
            render: (text: string) => {
              return text?.split(' ')?.[0];
            },
          },
          {
            title: '操作',
            key: 'action',
            fixed: 'right',
            width: 'action',
            render: (_: unknown, record) => {
              return (
                <TableOperationGroup
                  operationList={[
                    {
                      label: (
                        <AuditBookInfoModal
                          reviewId={`${record.reviewId ?? ''}`}
                          id={record.id}
                          reload={reloadTable}
                        />
                      ),
                      key: 'audit',
                      show: true,
                      authId: '189',
                    },
                    getOperationLogConfig(record),
                  ]}
                />
              );
            },
          },
        ];
      }
      default: {
        return [
          {
            title: '主图',
            key: 'mainPicUrlList',
            render: (_: unknown, record) => {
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
            width: 160,
          },
          {
            title: '图书名称',
            key: 'bookName',
            width: 160,
            render: (text: string, record) => {
              return (
                <Typography.Link
                  onClick={() => {
                    openTab(routerMap.bookInfoView.route, {
                      search: {
                        id: record.id,
                      },
                    });
                  }}
                >
                  {text}
                </Typography.Link>
              );
            },
          },
          {
            title: '定价',
            key: 'price',
          },
          {
            title: '出版社',
            key: 'publisherName',
            width: 150,
          },
          {
            title: '出版时间',
            key: 'publishDate',
            render: (text: string) => {
              return text?.split(' ')?.[0];
            },
          },
          {
            title: '作者',
            key: 'author',
          },
          {
            title: '是否套装',
            key: 'isVolume',
            render: (isVolume: number, record) => {
              if (record.booksIsbn) {
                return '-';
              }

              const isExpanded =
                Boolean(isVolume) && expandedRowKeys.includes(record.id);

              const onClickExpand = () => {
                onExpand(!isExpanded, record);
              };

              return (
                <Flex gap="small">
                  {isVolume ? '是' : '否'}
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
            width: 160,
          },
          {
            title: '套装明细-分册名',
            key: 'volumeName',
            width: 160,
          },
          // {
          //   title: '套装明细-分册号',
          //   key: 'volumeNo',
          //   width: 160,
          // },
          {
            title: '引用次数',
            key: 'referenceCount',
          },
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
            title: '创建企业',
            key: 'createTenantName',
            // 套装明细行不显示
            render: (text: string, record) => (record.booksIsbn ? '-' : text),
          },
          {
            title: '创建账号',
            key: 'createUserName',
            // 套装明细行不显示
            render: (text: string, record) => (record.booksIsbn ? '-' : text),
          },
          {
            title: '创建时间',
            key: 'gmtCreate',
            render: (text: string, record) => {
              if (record.booksIsbn) {
                return '-';
              }
              return text?.split(' ')?.[0];
            },
          },
          {
            title: '创建来源',
            key: 'createWay',
            render: (createWay: number) => {
              return CreateWayEnum[createWay];
            },
          },
          {
            title: '操作',
            key: 'action',
            fixed: 'right',
            width: 'action',
            render: (_: unknown, record) => {
              if (record.booksIsbn) {
                return '-';
              }
              return (
                <TableOperationGroup
                  operationList={[
                    {
                      label: (
                        <Typography.Link
                          onClick={() => {
                            openTab(routerMap.bookInfoEdit.route, {
                              search: {
                                id: record.id,
                              },
                            });
                          }}
                        >
                          编辑
                        </Typography.Link>
                      ),
                      key: '编辑',
                      show: [
                        AuditStatus['审核通过'],
                        AuditStatus['审核不通过'],
                      ].includes(record.status ?? -1),
                      authId: '187',
                    },
                    {
                      label: (
                        <Typography.Link
                          onClick={() => {
                            openTab(routerMap.bookInfoView.route, {
                              search: {
                                id: record.id,
                              },
                            });
                          }}
                        >
                          查看
                        </Typography.Link>
                      ),
                      key: '查看',
                      show: true,
                    },
                    {
                      label: (
                        <Typography.Link
                          onClick={() => onDeleteBookInfo(record.id)}
                        >
                          删除
                        </Typography.Link>
                      ),
                      key: '删除',
                      show: true,
                      authId: '188',
                    },
                    {
                      label: <QuoteDetailsModal booksId={record.id} />,
                      key: '引用明细',
                      show: true,
                      authId: '190',
                    },
                    getOperationLogConfig(record),
                  ]}
                />
              );
            },
          },
        ];
      }
    }
  }, [
    type,
    openTab,
    reloadTable,
    expandedRowKeys,
    styles.expandIcon,
    styles.rotated,
    onExpand,
    onDeleteBookInfo,
    getOperationLogConfig,
  ]);

  const searchColumns = useMemo(() => {
    const commonSearchColumns = [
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
          label: '审核类型',
          name: 'auditTypeList',
        },
        key: 'auditTypeList',
        type: 'select',
        fieldProps: {
          placeholder: '请选择审核类型',
          allowClear: true,
          mode: 'multiple',
          options: auditTypeOptions,
        },
      },
    ];
    if (type === 'pendingAudit') {
      return [
        ...commonSearchColumns,
        {
          type: 'apiSelect',
          formItemProps: {
            label: '提交企业',
            name: 'createTenantId',
          },
          key: 'createTenantId',
          fieldProps: {
            request: iacTenantQueryName,
            allowClear: true,
            onChange: (value: string) => setSelectedTenantId(value),
          },
        },
        {
          type: 'apiSelect',
          formItemProps: {
            label: '提交账号',
            name: 'createUserIdList',
          },
          key: 'createUserIdList',
          fieldProps: {
            mode: 'multiple',
            manual: true,
            request: iacTenantUserLikeName,
            dependenceFields: ['createTenantId'],
            allowClear: true,
            params: {
              tenantId: selectedTenantId,
            },
            placeholder: '请先选择提交企业',
          },
        },
        {
          formItemProps: {
            label: '提交审核时间',
            name: 'doSubmitTime',
          },
          key: 'doSubmitTime',
          type: 'rangePicker',
          fieldProps: {
            placeholder: '请选择提交审核时间',
            format: 'YYYY-MM-DD',
            allowClear: true,
            fieldNames: {
              start: 'submitTimeStart',
              end: 'submitTimeEnd',
            },
          },
        },
      ];
    }

    const allSearchColumns = [
      ...commonSearchColumns,
      {
        formItemProps: {
          label: '审核状态',
          name: 'status',
        },
        key: 'status',
        type: 'select',
        fieldProps: {
          placeholder: '请选择审核状态',
          allowClear: true,
          options: enumToOptions(AuditStatus),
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
          picker: 'month',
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
        type: 'apiSelect',
        formItemProps: {
          label: '创建企业',
          name: 'createTenantId',
        },
        key: 'createTenantId',
        fieldProps: {
          request: iacTenantQueryName,
          allowClear: true,
          onChange: (value: string) => setSelectedTenantId(value),
        },
      },
      {
        type: 'apiSelect',
        formItemProps: {
          label: '创建账号',
          name: 'createUserIdList',
        },
        key: 'createUserIdList',
        fieldProps: {
          mode: 'multiple',
          manual: true,
          request: iacTenantUserLikeName,
          dependenceFields: ['createTenantId'],
          params: {
            tenantId: selectedTenantId,
          },
          allowClear: true,
          placeholder: '请先选择创建企业',
        },
      },
      {
        formItemProps: {
          label: '创建时间',
          name: 'gmtCreate',
        },
        key: 'gmtCreate',
        type: 'rangePicker',
        fieldProps: {
          placeholder: '请选择创建时间',
          allowClear: true,
          format: 'YYYY-MM-DD',
          fieldNames: {
            start: 'gmtCreateStart',
            end: 'gmtCreateEnd',
          },
        },
      },
      {
        type: 'select',
        formItemProps: {
          label: '创建来源',
          name: 'createWayList',
        },
        fieldProps: {
          mode: 'multiple',
          options: enumToOptions(CreateWayEnum),
        },
      },
    ];
    if (type === 'all') {
      return allSearchColumns;
    }

    // 审核通过，审核不通过过滤掉审核状态
    return allSearchColumns.filter((columns) => columns.key !== 'status');
  }, [selectedTenantId, type]);

  return { tableRef, columns, searchColumns, expandedRowKeys, reloadTable };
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
