import {
  useDataCompletePlatformList,
  useSalePlatformList,
} from '@/hooks/data/usePlatformList';
import { useTagList } from '@/hooks/data/useTagList';
import { enumTransformArray } from '@slt/base-utils';
import type { QueryFormListItem } from '@slt/biz-ui';
import { useQuery } from '@slt/net-query';
import type { SupplierListType } from '@slt/services';
import {
  bmsMarketCommonPlatformEncryptList,
  bmsMarketCommonSupplierList,
  bossBookPublisherSelectInput,
  CoverFareStatus,
} from '@slt/services';
import { useCallback, useMemo } from 'react';
import type { MarketQueryListData } from '../marketQuery/MarketQuery.type';
import type { MarketQueryCheckableItem } from '../marketQuery/MarketQueryCheckable.type';
import { SysTooltip } from '@slt/base-ui';

type Props = {
  /** 查询条件中获取供应商接口需要的参数（不传则无供应商下拉） */
  supplierListType?: SupplierListType;
  /** 筛选`MarketQuery`项 */
  selectMarketQueryList?: (
    prev: Array<MarketQueryListData>,
  ) => Array<MarketQueryListData>;
  /** 筛选`QueryForm`项 */
  selectQueryFormList?: (
    prev: Array<QueryFormListItem>,
  ) => Array<QueryFormListItem>;
};

export const useMarketQueryConfig = (props?: Props) => {
  const { supplierListType, selectMarketQueryList, selectQueryFormList } =
    props ?? {};

  const tagList = useTagList();

  const { data: dataCompletePlatformList } = useDataCompletePlatformList();
  const { data: salePlatformList } = useSalePlatformList();

  const { data: platformEncryptList } = useQuery(
    bmsMarketCommonPlatformEncryptList(),
  );

  const keyValue2LabelValue = useCallback(
    (
      keyValues:
        | Array<{
            key: string;
            value: string;
          }>
        | undefined,
    ): Array<MarketQueryCheckableItem> => {
      return (
        keyValues
          ?.filter((item) => !!item)
          ?.map(
            (r): MarketQueryCheckableItem => ({
              label: r?.key ?? '',
              value: r?.value ?? '',
            }),
          ) ?? []
      );
    },
    [],
  );

  const formatTagList = keyValue2LabelValue(tagList);

  const formatPlatformEncryptList = keyValue2LabelValue(platformEncryptList);

  const marketQueryList = useMemo((): Array<MarketQueryListData> => {
    const allList: Array<MarketQueryListData> = [
      {
        type: 'default',
        label: '好货推荐',
        name: 'tagIdList',
        mode: 'single',
        defaultLabel: '全部',
        items: formatTagList,
      },
      {
        type: 'default',
        label: '资料完善',
        mode: 'single',
        name: 'platformDataComplete',
        defaultLabel: '不限',
        items: keyValue2LabelValue(
          dataCompletePlatformList?.map((r) => ({
            key: r.name,
            value: r.code,
          })),
        ),
      },
      {
        type: 'popover',
        label: '售卖平台',
        items: [
          {
            label: '可售平台',
            name: 'platformSaleType',
            options: keyValue2LabelValue(
              salePlatformList?.map((r) => ({ key: r.name, value: r.code })),
            ),
          },
          {
            label: '禁售平台',
            name: 'platformProhibitType',
            options: keyValue2LabelValue(
              salePlatformList?.map((r) => ({ key: r.name, value: r.code })),
            ),
          },
        ],
      },
      {
        type: 'popover',
        label: '更多条件',
        items: [
          {
            label: '分销控价',
            name: 'bePriceControlled',
            options: [
              {
                label: '有控价',
                value: 1,
              },
              {
                label: '无控价',
                value: 0,
              },
            ],
          },
          {
            label: '选品状态',
            name: 'selected',
            options: [
              {
                label: '未选品',
                value: 0,
              },
              {
                label: '已选品',
                value: 1,
              },
            ],
          },
          {
            label: '收藏状态',
            name: 'favorite',
            options: [
              {
                label: '未收藏',
                value: 0,
              },
              {
                label: '已收藏',
                value: 1,
              },
            ],
          },
          {
            label: '合作状态',
            name: 'cooperateStatus',
            options: [
              {
                label: '未合作',
                value: 1,
              },
              {
                label: '待授权',
                value: 2,
              },
              {
                label: '已合作',
                value: 4,
              },
            ],
          },
          {
            label: '密文平台',
            name: 'platformSupportEncrypt',
            options: formatPlatformEncryptList,
          },
          {
            label: '有无详情图',
            name: 'hasDetailImg',
            options: [
              {
                label: '有',
                value: 1,
              },
              {
                label: '无',
                value: 0,
              },
            ],
          },
          // {
          //   label: '有无版权页',
          //   name: 'hasCopyrightImg',
          //   options: [
          //     {
          //       label: '有',
          //       value: 1,
          //     },
          //     {
          //       label: '无',
          //       value: 0,
          //     },
          //   ],
          // },
          // {
          //   label: '有无资料包',
          //   name: '有无资料包',
          //   options: [
          //     {
          //       label: '有',
          //       value: 1,
          //     },
          //     {
          //       label: '无',
          //       value: 0,
          //     },
          //   ],
          // },
          {
            label: '是否包邮',
            name: 'coverFareStatus',
            options: enumTransformArray(CoverFareStatus),
          },
        ],
      },
    ];

    return selectMarketQueryList ? selectMarketQueryList(allList) : allList;
  }, [
    dataCompletePlatformList,
    formatPlatformEncryptList,
    formatTagList,
    keyValue2LabelValue,
    salePlatformList,
    selectMarketQueryList,
  ]);

  const queryFormList = useMemo((): Array<QueryFormListItem> => {
    const allList: Array<QueryFormListItem> = [
      {
        type: 'input',
        formItemProps: {
          label: '商品名称',
          name: 'platformDistributionSpuName',
        },
        fieldProps: {
          placeholder: '请输入商品名称',
        },
      },
      {
        type: 'input',
        formItemProps: {
          label: '商品编码',
          name: 'platformDistributionSpuNo',
        },
      },
      {
        type: 'input',
        formItemProps: {
          label: 'ISBN',
          name: 'isbn',
        },
      },
      {
        type: 'input',
        formItemProps: {
          label: '作者',
          name: 'author',
        },
        fieldProps: {
          placeholder: '请输入作者',
        },
      },
      {
        type: 'apiSelect',
        formItemProps: {
          label: '出版社',
          name: 'publisherId',
        },
        fieldProps: {
          placeholder: '请选择出版社',
          allowClear: true,
          request: bossBookPublisherSelectInput,
        },
      },
      ...(supplierListType
        ? ([
            {
              type: 'supplierSelect',
              formItemProps: {
                label: '供应商',
                name: 'tenantId',
              },
              fieldProps: {
                searchKey: 'supplierName',
                placeholder: '请选择供应商',
                request: bmsMarketCommonSupplierList,
                params: {
                  supplierListType,
                },
              },
            },
          ] as Array<QueryFormListItem>)
        : []),
      {
        type: 'rangeInputNumber',
        formItemProps: {
          label: '定价',
          name: 'pricingPrice',
        },
        fieldProps: {
          placeholder: '请输入',
        },
      },
      {
        type: 'rangeInputNumber',
        formItemProps: {
          label: '分销价',
          name: 'distributionPrice',
        },
        fieldProps: {
          placeholder: '请输入',
        },
      },
      {
        type: 'rangeInputNumber',
        formItemProps: {
          label: (
            <>
              差价
              <SysTooltip title="差价=定价-分销价" className="cursor-help" />
            </>
          ),
          name: 'priceDifference',
        },
        fieldProps: {
          placeholder: '请输入',
        },
      },
      {
        type: 'rangeInputNumber',
        formItemProps: {
          label: (
            <>
              折扣
              <SysTooltip title="折扣=分销价/定价" className="cursor-help" />
            </>
          ),
          name: 'discount',
        },
        fieldProps: {
          placeholder: '请输入',
        },
      },
    ];

    return selectQueryFormList ? selectQueryFormList(allList) : allList;
  }, [selectQueryFormList, supplierListType]);

  return { marketQueryList, queryFormList };
};
