import { useTabRefresh } from '@/hooks/useTabRefresh';
import {
  Flex,
  Image,
  Tag,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { retainNumberTwoDecimal } from '@slt/base-utils';
import {
  GoodsCategorySelect,
  GoodsCodeWithTag,
  type BizTableRef,
  type QueryFormListItem,
} from '@slt/biz-ui';
import {
  basicTagListEnable,
  BasicTagType,
  bossBookPublisherSelectInput,
  iacTenantQueryName,
} from '@slt/services';
import { BooleanNumberEnum, enumToOptions, GoodsCombineType } from '@slt/utils';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { AbnormalReasonEnum, OnlineStatusEnum } from './constants';

type OrderTagProps = {
  orderTagList: Record<string, any>[];
};

/**订单标签 */
const OrderTag = (props: OrderTagProps) => {
  const { orderTagList } = props;

  return orderTagList?.length > 0 ? (
    <>
      {orderTagList?.map((item) => {
        return item ? (
          <Tag key={item.tagName} color="default" className="rounded-sm">
            {item.tagName}
          </Tag>
        ) : null;
      })}
    </>
  ) : (
    '-'
  );
};

export const useShelvesList = (
  onlineStatus: OnlineStatusEnum,
  type: 'shelves' | 'unShelves',
) => {
  const unShelvesTableRef = useRef<BizTableRef<CommonRecord>>(null);
  const shelvesTableRef = useRef<BizTableRef<CommonRecord>>(null);

  useTabRefresh({
    refreshFunc: () => {
      unShelvesTableRef.current?.reload();
      shelvesTableRef.current?.reload();
    },
  });

  useEffect(() => {
    if (onlineStatus === OnlineStatusEnum['上架']) {
      shelvesTableRef.current?.reload();
    }
    if (onlineStatus === OnlineStatusEnum['下架']) {
      unShelvesTableRef.current?.reload();
    }
  }, [onlineStatus]);

  const reloadTable = useCallback(() => {
    shelvesTableRef.current?.reload();
    unShelvesTableRef.current?.reload();
  }, [shelvesTableRef, unShelvesTableRef]);
  const unShelvesSearchColumns: QueryFormListItem[] = useMemo(() => {
    return [
      {
        type: 'select',
        fieldProps: {
          options: enumToOptions(AbnormalReasonEnum, [
            AbnormalReasonEnum['分销价 < 成本价（可能亏损）'],
          ]),
          multiple: true,
          mode: 'multiple',
          maxTagCount: 'responsive',
        },
        formItemProps: {
          label: '下架原因',
          name: 'offlineStatusList',
        },
      },
    ];
  }, []);
  const searchColumns: QueryFormListItem[] = useMemo(() => {
    return [
      {
        type: 'batchInput',
        formItemProps: {
          label: '商品编码',
          name: 'platformDistributionSpuNoList',
        },
      },
      {
        type: 'input',
        formItemProps: {
          label: '资料名称',
          name: 'platformDistributionSpuName',
        },
      },
      {
        type: 'batchInput',
        formItemProps: {
          label: 'ISBN',
          name: 'isbnList',
        },
      },
      ...(onlineStatus === OnlineStatusEnum['下架']
        ? unShelvesSearchColumns
        : []),

      {
        formItemProps: {
          label: '选品市场分类',
          name: 'categoryIdList',
          labelCol: { span: 8 },
        },
        colProps: { span: 12 },
        renderFormItem: () => (
          <GoodsCategorySelect
            placeholder="请选择选品市场分类"
            onlyChooseLeafNode
            style={{ width: '80%' }}
            labelInValue={false}
          />
        ),
      },
      {
        type: 'input',
        formItemProps: {
          label: '图书名称',
          name: 'bookName',
        },
      },
      {
        formItemProps: {
          label: '出版社',
          name: 'publisherId',
        },
        type: 'apiSelect',
        fieldProps: {
          placeholder: '请选择出版社',
          allowClear: true,
          request: bossBookPublisherSelectInput,
        },
      },
      {
        type: 'apiSelect',
        fieldProps: {
          multiple: true,
          mode: 'multiple',
          request: (params: CommonRecord) =>
            basicTagListEnable({
              ...params,
              tagType: BasicTagType['官方标签'],
            }),
        },
        formItemProps: {
          label: '官方标签',
          name: 'tagIdList',
        },
      },
      {
        type: 'apiSelect',
        fieldProps: {
          request: iacTenantQueryName,
        },
        formItemProps: {
          label: '所属商家',
          name: 'tenantId',
        },
      },
      ...(type === 'shelves'
        ? [
            {
              type: 'apiSelect',
              fieldProps: {
                request: iacTenantQueryName,
              },
              formItemProps: {
                label: '源头供应商',
                name: 'rootSupplierTenantId',
              },
            },
          ]
        : []),
      {
        type: 'select',
        formItemProps: {
          label: '是否置顶',
          name: 'marketPin',
        },
        fieldProps: {
          options: enumToOptions(BooleanNumberEnum),
        },
      },
      ...(type === 'shelves'
        ? [
            {
              type: 'select',
              formItemProps: {
                label: '分销层级',
                name: 'distributionHierarchy',
              },
              fieldProps: {
                options: [
                  { label: '1', value: 1 },
                  { label: '2', value: 2 },
                ],
              },
            },
          ]
        : []),
      {
        type: 'select',
        formItemProps: {
          label: '是否组合',
          name: 'type',
        },
        fieldProps: {
          options: [
            { label: '是', value: GoodsCombineType.组合 },
            { label: '否', value: GoodsCombineType.普通 },
          ],
        },
      },
    ];
  }, [onlineStatus, type, unShelvesSearchColumns]);

  const handleExceptionStatusList = useCallback(
    (value: number[], offlineMessage?: string) => {
      return (
        value
          .map((status) => {
            if (status === AbnormalReasonEnum['其他'] && offlineMessage) {
              return `${AbnormalReasonEnum[status]}:${offlineMessage}`;
            }
            return AbnormalReasonEnum[status];
          })
          .filter(Boolean)
          .join(',') || '-'
      );
    },
    [],
  );
  const unShelvesColumns: TableColumnType<CommonRecord>[] = useMemo(() => {
    return [
      //TODO: hongyi -
      {
        title: '下架原因',
        dataIndex: 'offlineStatusList',
        key: 'offlineStatusList',
        width: 120,
        render: (_, record) => {
          const { offlineStatusList = [], offlineMessage } = record;
          return handleExceptionStatusList(offlineStatusList, offlineMessage);
        },
      },
      {
        title: '下架时间',
        dataIndex: 'offlineTime',
        key: 'offlineTime',
        width: 130,
      },
      {
        title: '下架人',
        dataIndex: 'offlineUserName',
        key: 'offlineUserName',
        width: 120,
      },
    ];
  }, [handleExceptionStatusList]);

  const handleGoodsCardClick = (data: CommonRecord) => {
    window.open(
      `${window.location.origin.replace('boss', 'work')}/goodsDetail?id=${data.id}`,
    );
  };

  const tableColumns: TableColumnType<CommonRecord>[] = useMemo(() => {
    return [
      {
        title: '主图',
        dataIndex: 'mainFirstImg',
        key: 'mainFirstImg',
        width: 120,
        render: (text) => {
          return text ? <Image src={text} width={24} height={24} /> : '-';
        },
      },
      {
        title: '商品编码',
        dataIndex: 'platformDistributionSpuNo',
        key: 'platformDistributionSpuNo',
        width: 120,
        render: (text, record) => {
          return text ? (
            <Flex className="cursor-pointer">
              <GoodsCodeWithTag
                text={text}
                type="link"
                textProps={{
                  ellipsis: true,
                  onClick: () => handleGoodsCardClick(record),
                }}
                distributionTagOnly
                distributionType={record.distributionType}
                combineType={record.type}
              />
            </Flex>
          ) : (
            '-'
          );
        },
      },
      {
        title: '资料名称',
        dataIndex: 'platformDistributionSpuName',
        key: 'platformDistributionSpuName',
        width: 120,
        render: (_, record) => {
          const { platformDistributionSpuName, marketPin } = record;
          return (
            <Flex align="center">
              {marketPin ? <Tag color="orange">置顶</Tag> : null}
              <Typography.Text
                title={platformDistributionSpuName}
                className="flex-1 overflow-hidden text-ellipsis whitespace-nowrap"
              >
                {platformDistributionSpuName}
              </Typography.Text>
            </Flex>
          );
        },
      },
      {
        title: '选品市场分类',
        dataIndex: 'categoryName',
        key: 'categoryName',
        width: 120,
      },
      {
        title: 'ISBN',
        dataIndex: 'isbn',
        key: 'isbn',
        width: 120,
      },
      {
        title: '图书名称',
        dataIndex: 'bookName',
        key: 'bookName',
        width: 120,
      },
      {
        title: '定价',
        dataIndex: 'pricingPrice',
        key: 'pricingPrice',
        width: 120,
        render: (text) => {
          return text ? `${retainNumberTwoDecimal(Number(text))}` : '-';
        },
      },
      {
        title: '出版社',
        visible: false,
        dataIndex: 'publisherName',
        key: 'publisherName',
        width: 120,
      },
      {
        title: '出版时间',
        visible: false,
        dataIndex: 'publicationTime',
        key: 'publicationTime',
        width: 180,
      },
      {
        title: '作者',
        visible: false,
        dataIndex: 'author',
        key: 'author',
        width: 120,
      },
      {
        title: '商品类型',
        dataIndex: 'goodsSpuTypeName',
        key: 'goodsSpuTypeName',
        width: 120,
      },
      {
        title: '官方标签',
        key: 'tagList',
        dataIndex: 'tagList',
        width: 120,
        render: (_, record: any) => {
          return <OrderTag orderTagList={record?.tagList || []} />;
        },
      },
      ...(type === 'shelves'
        ? [
            {
              title: '源头供应商',
              dataIndex: 'rootSupplierTenantName',
              key: 'rootSupplierTenantName',
              width: 120,
            },
          ]
        : []),
      {
        title: '所属商家',
        dataIndex: 'tenantName',
        key: 'tenantName',
        width: 120,
      },
      ...(type === 'shelves'
        ? [
            {
              title: '分销层级',
              dataIndex: 'distributionHierarchy',
              key: 'distributionHierarchy',
              width: 120,
            },
            {
              title: '主图数量',
              dataIndex: 'mainImgNum',
              key: 'mainImgNum',
              width: 120,
            },
            {
              title: '详情图数量',
              dataIndex: 'detailImgNum',
              key: 'detailImgNum',
              width: 120,
            },
          ]
        : []),
      {
        title: '上架状态',
        dataIndex: 'onlineStatus',
        key: 'onlineStatus',
        width: 120,
        render: (_, record) => {
          /****只管实际异常原因 */
          const hasException = record?.offlineStatusList?.length > 0;
          if (record.onlineStatus === 1 && !hasException) {
            return '已上架';
          } else if (record.onlineStatus === 1 && hasException) {
            return '待审核、已上架';
          }
          return '已下架';
        },
      },
      ...(onlineStatus === OnlineStatusEnum['下架'] ? unShelvesColumns : []),
      {
        title: '上架时间',
        dataIndex: 'onlineTime',
        key: 'onlineTime',
        width: 130,
      },
      {
        title: '上架人',
        dataIndex: 'onlineUserName',
        key: 'onlineUserName',
        width: 120,
      },
    ];
  }, [onlineStatus, type, unShelvesColumns]);

  return {
    searchColumns,
    tableColumns,
    reloadTable,
    unShelvesTableRef,
    shelvesTableRef,
  };
};
