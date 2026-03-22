import {
  CombinedGoodsModal,
  ControlPriceDetailModal,
  ShippingRulesModal,
  ShopAuthStatus,
  type PlatformRolloutRef,
} from '@/components/biz';
import { useSegmentedValue } from '@/hooks/bizHooks';
import {
  useDataCompletePlatformList,
  useSalePlatformList,
} from '@/hooks/data/usePlatformList';
import { useOpenTab } from '@/hooks/useOpenTab';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { distributionStorePlatformType } from '@/pages/goodsStoreInfo/hooks/useQueryColumns';
import { routerMap } from '@/router/routerMap';
import type { FixedType } from '@slt/base-ui';
import {
  Badge,
  Flex,
  GoodsImage,
  IconList,
  Image,
  Popover,
  Select,
  SysTooltip,
  TableOperationGroup,
  Tag,
  TypographyV2,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef } from '@slt/biz-ui';
import {
  GoodsCategoryCascader,
  OperationConfirm,
  OperationLogModal,
} from '@slt/biz-ui';
import { net } from '@slt/net';
import type { ListSpuDTO, PlatformVO } from '@slt/services';
import {
  basicQueryShopList,
  bossBookPublisherSelectInput,
  bossGoodsSpuTypeTenantRelationQuery,
  goodsBatchDeleteSpu,
} from '@slt/services';
import {
  GoodsCombineType,
  PLACEHOLDER,
  PlatformTypeEnum,
  SystemLogType,
} from '@slt/utils';
import { createStyles } from 'antd-style';
import { useCallback, useMemo, useRef, type RefObject } from 'react';
import {
  availabilityOptions,
  SelectedDimension,
  selectedDimensionOptions,
} from '../constants';

type Props = {
  platformRolloutRef: RefObject<PlatformRolloutRef>;
};

//包含淘宝、天猫、抖音、京东、拼多多、微信小店、小红书、快手、有赞
const improveInformationIncludedCodes = [
  'TB',
  'TM',
  'DYXD',
  'JD',
  'PDD',
  'WXSPHXD',
  'XHS',
  'KS',
  'YZ',
];

export const useColumns = (props: Props) => {
  const { styles } = useStyles();
  const { platformRolloutRef } = props;

  const tableRef = useRef<BizTableRef<CommonRecord>>(null);

  const { openTab } = useOpenTab();

  const { data: dataCompletePlatformList } = useDataCompletePlatformList();
  const { data: salePlatformList } = useSalePlatformList();

  const reloadTable = useCallback(() => {
    tableRef.current?.reload();
  }, [tableRef]);

  useTabRefresh({
    refreshFunc: () => {
      reloadTable();
    },
  });

  const { segmentedValue: selectedDimension, onSegmentedValueChange } =
    useSegmentedValue<SelectedDimension>({
      module: 'distributionGoodsMgmt',
      initValue: SelectedDimension['按商品'],
    });

  const onDelete = useCallback(async (ids: string[]) => {
    return await net.fetch(
      goodsBatchDeleteSpu({ ids: ids.join(','), draft: 0 }),
    );
  }, []);

  const combinationDetailColumns = useCallback(() => {
    return [
      {
        title: '序号',
        dataIndex: 'index',
        key: 'index',
        width: 60,
        render: (text: any, record: any, index: number) => {
          return index + 1;
        },
      },
      {
        title: '商品编码',
        dataIndex: 'goodsNo',
        key: 'goodsNo',
      },
      {
        title: '商品名称',
        dataIndex: 'goodsName',
        key: 'goodsName',
      },
      {
        title: '规格编码',
        dataIndex: 'goodsSkuNo',
        key: 'goodsSkuNo',
      },
      {
        title: '规格名称',
        dataIndex: 'goodsSkuName',
        key: 'goodsSkuName',
      },

      {
        title: '数量',
        dataIndex: 'goodsNum',
        key: 'goodsNum',
      },
      {
        title: '单价',
        dataIndex: 'unitPrice',
        key: 'unitPrice',
      },
      {
        title: '是否赠品',
        dataIndex: 'gift',
        key: 'gift',
        render: (text: number) => {
          return { 1: '是', 0: '否' }[text] ?? '-';
        },
      },
    ];
  }, []);

  const actionColumn = useMemo(() => {
    return {
      title: '操作',
      key: 'action',
      fixed: 'right' as FixedType,
      width: 150,
      render: (
        _: unknown,
        record: {
          id: string;
          goodsId: string;
          quantityNo?: number;
          availability?: number;
          cooperateStatus?: number;
        },
      ) => {
        const { id, goodsId, quantityNo, availability, cooperateStatus } =
          record;

        // const onClickToEdit = () => {
        //   openTab(routerMap.distributionGoodsInfoEdit.route, {
        //     search: {
        //       goodsId:
        //         selectedDimension === SelectedDimension['按商品']
        //           ? id
        //           : goodsId,
        //     },
        //   });
        // };

        const onClickRollout = () => {
          platformRolloutRef.current?.begin({ targetIds: [id] });
        };

        return (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <TypographyV2.Link onClick={onClickRollout}>
                    铺货
                  </TypographyV2.Link>
                ),
                authId: '955',
                key: 'rollout',
                show:
                  selectedDimension === SelectedDimension['按商品']
                    ? availability !== 3 && cooperateStatus === 4
                    : false,
              },
              // {
              //   label: <TypographyV2.Link onClick={onClickToEdit}>编辑</TypographyV2.Link>,
              //   key: 'edit',
              //   show: true,
              // },
              {
                label: (
                  <OperationConfirm
                    batchResult={false}
                    successMsg="删除成功"
                    reload={reloadTable}
                    modalProps={{
                      title: '提示',
                      content: '是否确认删除所选数据',
                      type: 'info',
                    }}
                    onConfirm={() => onDelete([record.id])}
                  >
                    {(onClick) => (
                      <TypographyV2.Link onClick={onClick}>
                        删除
                      </TypographyV2.Link>
                    )}
                  </OperationConfirm>
                ),
                authId: '71',
                key: 'delete',
                show: true,
              },
              {
                label: (
                  <OperationLogModal
                    operateModule={routerMap.distributionGoodsMgmt.name}
                    searchSource={SystemLogType.ERP}
                    id={record.id}
                    tableId="1744703276"
                  />
                ),
                key: 'log',
                show: true,
              },
            ]}
          />
        );
      },
    };
  }, [selectedDimension, reloadTable, platformRolloutRef, onDelete]);

  const columns = useMemo(() => {
    switch (selectedDimension) {
      case SelectedDimension['按商品']: {
        return [
          {
            title: '主图',
            key: 'mainPicUrlList',
            render: (_: unknown, record: ListSpuDTO) => {
              const url = record.mainPicUrlList?.[0]?.url;
              if (url) {
                return <GoodsImage size="small" key={url} src={url} />;
              }
            },
          },
          {
            title: '商品编码',
            key: 'goodsNo',
            sort: true,
            batchCopy: true,
            render: (
              value: string,
              record: {
                id: string;
                goodsId?: string;
                quantityNo?: number;
                sign?: number;
                rootSpuId?: string;
                purchasePrice?: string;
              },
            ) => {
              return (
                <Flex flex={1} align="center">
                  {record.sign === GoodsCombineType.组合 ? (
                    <CombinedGoodsModal
                      price={record?.purchasePrice}
                      id={record.rootSpuId}
                      columns={combinationDetailColumns()}
                      trigger={
                        <Tag color="blue" className="cursor-pointer">
                          组合
                        </Tag>
                      }
                    />
                  ) : null}
                  <TypographyV2.Link
                    className="w-0 flex-1"
                    copyable
                    ellipsis
                    onClick={() =>
                      openTab(routerMap.distributionGoodsInfoView.route, {
                        search: {
                          goodsId: record.id,
                        },
                      })
                    }
                    title={value}
                  >
                    {value}
                  </TypographyV2.Link>
                </Flex>
              );
            },
          },
          {
            title: '商品名称',
            key: 'goodsName',
            sort: true,
          },
          {
            title: 'ISBN',
            key: 'isbn',
            sort: true,
            batchCopy: true,
            render: (value) =>
              value ? (
                <TypographyV2.Text copyable>{value}</TypographyV2.Text>
              ) : (
                PLACEHOLDER
              ),
          },
          {
            title: '图书名称',
            key: 'bookName',
            sort: true,
          },
          {
            title: '定价',
            key: 'price',
            sort: true,
          },
          {
            title: '出版社',
            key: 'publisherName',
            sort: true,
          },
          {
            title: '出版时间',
            key: 'publishDate',
            sort: true,
          },
          {
            title: '作者',
            key: 'author',
            sort: true,
          },
          {
            title: '供应商',
            key: 'supplierName',
            sort: true,
          },
          {
            title: '商品类型',
            key: 'goodsTypeName',
            sort: true,
          },
          {
            title: '选品市场分类',
            key: 'bookCategoryName',
          },
          {
            title: '供应商库存',
            key: 'supplierStock',
            render: (value: number) => {
              return value ? value : 0;
            },
          },
          {
            title: '允许库存同步',
            key: 'syncStock',
            render: (value: number) => {
              return value ? '是' : '否';
            },
          },
          {
            title: '资料完善',
            key: 'completePlatformList',
            render: (value: PlatformVO[]) => {
              if (!value?.length) {
                return PLACEHOLDER;
              }
              return (
                <IconList
                  borderRadius={16}
                  iconSize={16}
                  list={value.map((item, index) => ({
                    label: item.name,
                    src: item.logo,
                    key: index,
                  }))}
                />
              );
            },
          },
          {
            title: '禁售平台',
            key: 'prohibitPlatformList',
            render: (value: PlatformVO[]) => {
              if (!value?.length) {
                return PLACEHOLDER;
              }
              return (
                <IconList
                  borderRadius={16}
                  iconSize={16}
                  list={value?.map((item, index) => ({
                    label: item.name,
                    src: item.logo,
                    key: index,
                  }))}
                />
              );
            },
          },
          {
            title: '已铺货店铺',
            key: 'rolloutShopList',
            render: (value: CommonRecord[]) => {
              if (value?.length) {
                return (
                  <Flex gap={12}>
                    {value?.map((item) => {
                      const content = () => {
                        return (
                          <Flex vertical>
                            {item?.shopInfoList?.map(
                              (shop: { id: string; shopName: string }) => {
                                return (
                                  <Flex key={shop.id} gap={8} align="center">
                                    <Image
                                      src={item.platformLogoUrl}
                                      width={16}
                                      height={16}
                                      preview={false}
                                      className="flex"
                                    />
                                    <TypographyV2.Text
                                      title={shop.shopName}
                                      className="w-0 flex-1"
                                    >
                                      {shop.shopName}
                                    </TypographyV2.Text>
                                  </Flex>
                                );
                              },
                            )}
                          </Flex>
                        );
                      };

                      return (
                        <Popover
                          placement="bottom"
                          content={content()}
                          key={item.platformType}
                        >
                          <Badge
                            count={item?.shopInfoList?.length}
                            size="small"
                          >
                            <Image
                              preview={false}
                              src={item.platformLogoUrl}
                              width={16}
                              height={16}
                              wrapperClassName="overflow-hidden rounded-full"
                            />
                          </Badge>
                        </Popover>
                      );
                    })}
                  </Flex>
                );
              } else {
                return PLACEHOLDER;
              }
            },
          },
          {
            title: '供货状态',
            key: 'availabilityName',
            sort: true,
            titleRender: (title: string) => {
              return (
                <Flex gap={4}>
                  <TypographyV2.Text wrapClassName="!w-auto">
                    {title}
                  </TypographyV2.Text>
                  <SysTooltip
                    title={
                      <Flex vertical gap={4}>
                        <TypographyV2.Text
                          className="text-white"
                          ellipsis={false}
                        >
                          1、分销商品的供货状态由上游供应商控制，如果供应商停止供货后，则该商品不可再铺货至店铺售卖
                        </TypographyV2.Text>
                        <TypographyV2.Text
                          className="text-white"
                          ellipsis={false}
                        >
                          2、如果该分销商品已经上架至选品市场也将同步下架并且停止供货。
                        </TypographyV2.Text>
                        <TypographyV2.Text
                          className="text-white"
                          ellipsis={false}
                        >
                          3、如果和供应商停止合作后，则分销商品的供货状态也会变更为停止供货
                        </TypographyV2.Text>
                      </Flex>
                    }
                  />
                </Flex>
              );
            },
            render: (value: string, record: CommonRecord) => {
              return (
                <TypographyV2.Text
                  className={
                    record?.availability === 3 ? 'text-error' : undefined
                  }
                >
                  {value}
                </TypographyV2.Text>
              );
            },
          },
          {
            title: '分销控价',
            key: 'priceControlFlag',
            titleRender: (title: string) => {
              return (
                <Flex gap={4}>
                  <TypographyV2.Text wrapClassName="!w-auto">
                    {title}
                  </TypographyV2.Text>
                  <SysTooltip
                    title={
                      <Flex vertical gap={2}>
                        <TypographyV2.Text
                          className="text-white"
                          ellipsis={false}
                        >
                          分销控价为供应商设置的在平台售卖的价格控制
                        </TypographyV2.Text>

                        <TypographyV2.Text
                          className="text-white"
                          ellipsis={false}
                        >
                          1、当分销商品铺货售价不在控价范围内时，会限制铺货
                        </TypographyV2.Text>

                        <TypographyV2.Text
                          className="text-white"
                          ellipsis={false}
                        >
                          2、当平台订单不在控价范围内时，会打上【低于控价】【高于控价】标签，可以正常推送订单给供应商审核
                        </TypographyV2.Text>

                        <TypographyV2.Text
                          className="text-white"
                          ellipsis={false}
                        >
                          3、当奇门订单不在控价范围内时，会打上【控价待确认】标签
                        </TypographyV2.Text>
                      </Flex>
                    }
                  />
                </Flex>
              );
            },
            render: (value: boolean, record: CommonRecord) => {
              if (value && record.controlGoodsId) {
                return (
                  <ControlPriceDetailModal
                    label="商品"
                    isGoodsCombine={record.sign === GoodsCombineType.组合}
                    id={record.controlGoodsId}
                    inMall
                    isProvider={false}
                  />
                );
              }

              return null;
            },
          },
          {
            title: '供应商运费模板',
            key: 'supplierFareTemplateName',
            render: (_: unknown, record: CommonRecord) => {
              const { supplierFareTemplateName, supplierFareTemplateId } =
                record;

              if (!supplierFareTemplateId) {
                return null;
              }

              return (
                <ShippingRulesModal
                  templateId={supplierFareTemplateId}
                  trigger={
                    <TypographyV2.Link title={supplierFareTemplateName || ''}>
                      {supplierFareTemplateName}
                    </TypographyV2.Link>
                  }
                />
              );
            },
          },
          {
            title: '状态',
            key: 'enable',
            sort: true,
            render: (value: number) => {
              return (
                <Tag color={value ? 'green' : 'red'}>
                  {value ? '启用' : '停用'}
                </Tag>
              );
            },
          },
          {
            title: '创建来源',
            key: 'createSourceName',
            sort: true,
          },
          {
            title: '创建人',
            key: 'createUserName',
            sort: true,
          },
          {
            width: 'time',
            title: '创建时间',
            key: 'gmtCreate',
            sort: true,
          },
          actionColumn,
        ];
      }
      case SelectedDimension['按规格']: {
        return [
          {
            title: '规格图',
            key: 'specPicUrlList',
            render: (_: unknown, record: CommonRecord) => {
              const url = record.specPicUrlList?.[0]?.url;
              if (url) {
                return <GoodsImage size="small" key={url} src={url} />;
              }
            },
          },
          {
            title: '商品编码',
            key: 'goodsNo',
            sort: true,
            batchCopy: true,
            render: (
              value: string,
              record: {
                id: string;
                goodsId?: string;
                quantityNo?: number;
                sign?: number;
                rootSpuId?: string;
                purchasePrice?: string;
              },
            ) => {
              return (
                <Flex flex={1} align="center">
                  {record.sign === GoodsCombineType.组合 ? (
                    <CombinedGoodsModal
                      price={record?.purchasePrice}
                      id={record.rootSpuId}
                      columns={combinationDetailColumns()}
                      trigger={
                        <Tag color="blue" className="cursor-pointer">
                          组合
                        </Tag>
                      }
                    />
                  ) : null}
                  <TypographyV2.Link
                    className="w-0 flex-1"
                    ellipsis
                    copyable
                    onClick={() =>
                      openTab(routerMap.distributionGoodsInfoView.route, {
                        search: {
                          goodsId: record.goodsId,
                        },
                      })
                    }
                    title={value}
                  >
                    {value}
                  </TypographyV2.Link>
                </Flex>
              );
            },
          },
          {
            title: '商品名称',
            key: 'goodsName',
            sort: true,
          },
          {
            title: '规格编码',
            key: 'goodsSkuNo',
            sort: true,
            batchCopy: true,
            render: (value) =>
              value ? (
                <TypographyV2.Text copyable>{value}</TypographyV2.Text>
              ) : (
                PLACEHOLDER
              ),
          },
          {
            title: '规格名称',
            key: 'goodsSkuName',
            sort: true,
          },
          {
            title: '重量（kg）',
            key: 'weight',
            width: 120,
            sort: true,
          },
          {
            title: '供应商库存',
            key: 'supplierStock',
            render: (value: number) => {
              return value ? value : 0;
            },
          },
          {
            title: '允许库存同步',
            key: 'syncStock',
            sort: true,
            render: (value: number) => {
              return value ? '是' : '否';
            },
          },
          {
            title: '分销价',
            key: 'purchasePrice',
            titleRender: (title: string) => {
              return (
                <Flex gap={4}>
                  <TypographyV2.Text wrapClassName="!w-auto">
                    {title}
                  </TypographyV2.Text>
                  <SysTooltip title="如果供应商修改了商品价格，您将看到最新分销价" />
                </Flex>
              );
            },
          },
          {
            title: '标准售价',
            key: 'standardPrice',
            width: 120,
            sort: true,
          },
          {
            title: '最低售价',
            key: 'lowestPrice',
            width: 120,
            sort: true,
          },
          {
            title: '资料完善',
            key: 'completePlatformList',
            render: (value: PlatformVO[]) => {
              if (!value?.length) {
                return PLACEHOLDER;
              }
              return (
                <IconList
                  borderRadius={16}
                  iconSize={16}
                  list={value.map((item, index) => ({
                    label: item.name,
                    src: item.logo,
                    key: index,
                  }))}
                />
              );
            },
          },
          {
            title: '禁售平台',
            key: 'prohibitPlatformList',
            render: (value: PlatformVO[]) => {
              if (!value?.length) {
                return PLACEHOLDER;
              }
              return (
                <IconList
                  borderRadius={16}
                  iconSize={16}
                  list={value?.map((item, index) => ({
                    label: item.name,
                    src: item.logo,
                    key: index,
                  }))}
                />
              );
            },
          },
          {
            title: '已铺货店铺',
            key: 'rolloutShopList',
            render: (value: CommonRecord[]) => {
              if (value?.length) {
                return (
                  <Flex gap={12}>
                    {value?.map((item) => {
                      const content = () => {
                        return (
                          <Flex vertical>
                            {item?.shopInfoList?.map(
                              (shop: { id: string; shopName: string }) => {
                                return (
                                  <Flex key={shop.id} gap={8} align="center">
                                    <Image
                                      src={item.platformLogoUrl}
                                      width={16}
                                      height={16}
                                      preview={false}
                                      className="flex"
                                    />
                                    <TypographyV2.Text title={shop.shopName}>
                                      {shop.shopName}
                                    </TypographyV2.Text>
                                  </Flex>
                                );
                              },
                            )}
                          </Flex>
                        );
                      };

                      return (
                        <Popover
                          placement="bottom"
                          content={content()}
                          key={item.platformType}
                        >
                          <Badge
                            count={item?.shopInfoList?.length}
                            size="small"
                          >
                            <Image
                              preview={false}
                              src={item.platformLogoUrl}
                              width={16}
                              height={16}
                              wrapperClassName="overflow-hidden rounded-full"
                            />
                          </Badge>
                        </Popover>
                      );
                    })}
                  </Flex>
                );
              } else {
                return PLACEHOLDER;
              }
            },
          },
          {
            title: 'ISBN',
            key: 'isbn',
            sort: true,
            batchCopy: true,
            render: (value) =>
              value ? (
                <TypographyV2.Text copyable>{value}</TypographyV2.Text>
              ) : (
                PLACEHOLDER
              ),
          },
          {
            title: '图书名称',
            key: 'bookName',
            sort: true,
          },
          {
            title: '定价',
            key: 'price',
            sort: true,
          },
          {
            title: '出版社',
            key: 'publisherName',
            sort: true,
          },
          {
            title: '供应商',
            key: 'supplierName',
            sort: true,
          },
          {
            title: '供货状态',
            key: 'availabilityName',
            sort: true,
            titleRender: (title: string) => {
              return (
                <Flex gap={4}>
                  <TypographyV2.Text wrapClassName="!w-auto">
                    {title}
                  </TypographyV2.Text>
                  <SysTooltip
                    title={
                      <Flex vertical gap={4}>
                        <TypographyV2.Text
                          className="text-white"
                          ellipsis={false}
                        >
                          1、分销商品的供货状态由上游供应商控制，如果供应商停止供货后，则该商品不可再铺货至店铺售卖
                        </TypographyV2.Text>
                        <TypographyV2.Text
                          className="text-white"
                          ellipsis={false}
                        >
                          2、如果该分销商品已经上架至选品市场也将同步下架并且停止供货。
                        </TypographyV2.Text>
                        <TypographyV2.Text
                          className="text-white"
                          ellipsis={false}
                        >
                          3、如果和供应商停止合作后，则分销商品的供货状态也会变更为停止供货
                        </TypographyV2.Text>
                      </Flex>
                    }
                  />
                </Flex>
              );
            },
            render: (value: string, record: CommonRecord) => {
              return (
                <TypographyV2.Text
                  className={record?.availability === 3 ? 'text-error' : ''}
                >
                  {value}
                </TypographyV2.Text>
              );
            },
          },
          {
            title: '分销控价',
            key: 'priceControlFlag',
            titleRender: (title: string) => {
              return (
                <Flex gap={4}>
                  <TypographyV2.Text wrapClassName="!w-auto">
                    {title}
                  </TypographyV2.Text>
                  <SysTooltip
                    title={
                      <Flex vertical gap={2}>
                        <TypographyV2.Text
                          className="text-white"
                          ellipsis={false}
                        >
                          分销控价为供应商设置的在平台售卖的价格控制
                        </TypographyV2.Text>

                        <TypographyV2.Text
                          className="text-white"
                          ellipsis={false}
                        >
                          1、当分销商品铺货售价不在控价范围内时，会限制铺货
                        </TypographyV2.Text>

                        <TypographyV2.Text
                          className="text-white"
                          ellipsis={false}
                        >
                          2、当平台订单不在控价范围内时，会打上【低于控价】【高于控价】标签，可以正常推送订单给供应商审核
                        </TypographyV2.Text>

                        <TypographyV2.Text
                          className="text-white"
                          ellipsis={false}
                        >
                          3、当奇门订单不在控价范围内时，会打上【控价待确认】标签
                        </TypographyV2.Text>
                      </Flex>
                    }
                  />
                </Flex>
              );
            },
            render: (value: boolean, record: CommonRecord) => {
              if (value && record.controlGoodsId) {
                return (
                  <ControlPriceDetailModal
                    isGoodsCombine={record.sign === GoodsCombineType.组合}
                    id={record.controlGoodsId}
                    label="商品"
                    inMall
                    isProvider={false}
                  />
                );
              }

              return null;
            },
          },
          {
            title: '供应商运费模板',
            key: 'supplierFareTemplateName',
            render: (_: unknown, record: CommonRecord) => {
              const { supplierFareTemplateName, supplierFareTemplateId } =
                record;

              if (!supplierFareTemplateId) {
                return null;
              }

              return (
                <ShippingRulesModal
                  templateId={supplierFareTemplateId}
                  trigger={
                    <TypographyV2.Link title={supplierFareTemplateName}>
                      {supplierFareTemplateName}
                    </TypographyV2.Link>
                  }
                />
              );
            },
          },
          {
            title: '商品类型',
            key: 'goodsTypeName',
            sort: true,
          },
          {
            title: '选品市场分类',
            key: 'bookCategoryName',
          },
          {
            title: '状态',
            key: 'enable',
            sort: true,
            render: (value: number) => {
              return (
                <Tag color={value ? 'green' : 'red'}>
                  {value ? '启用' : '停用'}
                </Tag>
              );
            },
          },
          {
            title: '创建来源',
            key: 'createSourceName',
            sort: true,
          },
          {
            title: '创建人',
            key: 'createUserName',
            sort: true,
          },
          {
            title: '创建时间',
            key: 'gmtCreate',
            sort: true,
          },
        ];
      }
      default: {
        return [];
      }
    }
  }, [actionColumn, combinationDetailColumns, openTab, selectedDimension]);

  const searchColumns = useMemo(() => {
    return [
      {
        key: 'selectedDimension',
        type: 'segmented',
        fieldProps: {
          options: selectedDimensionOptions,
          onChange: onSegmentedValueChange,
          value: selectedDimension,
          block: true,
        },
        settingsConfig: {
          label: '查询维度',
          ignore: true,
        },
        colProps: {
          className: styles.segmentedControl,
        },
      },
      {
        formItemProps: {
          label: '商品编码',
          name: 'goodsNo',
        },
        key: 'goodsNo',
        type: 'batchInput',
        fieldProps: {
          placeholder: '请输入商品编码',
          allowClear: true,
        },
      },
      {
        formItemProps: {
          label: '商品名称',
          name: 'goodsName',
        },
        key: 'goodsName',
        type: 'input',
        fieldProps: {
          placeholder: '请输入商品名称',
          allowClear: true,
        },
      },
      {
        formItemProps: {
          label: 'ISBN',
          name: 'isbns',
        },
        key: 'isbns',
        type: 'batchInput',
        fieldProps: {
          placeholder: '请输入ISBN',
          allowClear: true,
        },
      },
      {
        formItemProps: {
          label: '规格编码',
          name: 'goodsSkuNoList',
          hidden: selectedDimension !== SelectedDimension['按规格'],
        },
        key: 'goodsSkuNoList',
        type: 'batchInput',
        fieldProps: {
          placeholder: '请输入商品编码',
          allowClear: true,
        },
      },
      {
        formItemProps: {
          label: '规格名称',
          name: 'goodsSkuName',
          hidden: selectedDimension !== SelectedDimension['按规格'],
        },
        key: 'goodsSkuName',
        type: 'input',
        fieldProps: {
          placeholder: '请输入商品名称',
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
        type: 'apiSelect',
        key: 'publisherIdList',
        formItemProps: {
          label: '出版社',
          name: 'publisherIdList',
        },
        fieldProps: {
          placeholder: '请选择出版社',
          allowClear: true,
          mode: 'multiple',
          request: bossBookPublisherSelectInput,
        },
      },
      {
        key: 'bookCategoryId',
        formItemProps: {
          label: '选品市场分类',
          name: 'bookCategoryId',
        },
        renderFormItem: () => <GoodsCategoryCascader showSearch />,
      },
      {
        formItemProps: {
          label: '供应商',
          name: 'supplierIds',
        },
        key: 'supplierIds',
        type: 'supplierTableSelect',
        fieldProps: {
          placeholder: '请选择供应商',
          allowClear: true,
          mode: 'multiple',
        },
      },
      {
        formItemProps: {
          label: '允许同步库存',
          name: 'stockSync',
        },
        key: 'stockSync',
        type: 'select',
        fieldProps: {
          options: [
            {
              label: '是',
              value: true,
            },
            {
              label: '否',
              value: false,
            },
          ],
        },
      },
      {
        formItemProps: {
          label: '状态',
          name: 'enable',
        },
        key: 'enable',
        type: 'select',
        fieldProps: {
          options: [
            {
              label: '启用',
              value: 1,
            },
            {
              label: '停用',
              value: 0,
            },
          ],
        },
      },
      {
        formItemProps: {
          label: '供货状态',
          name: 'availability',
        },
        key: 'availability',
        type: 'select',
        fieldProps: {
          showSearch: false,
          placeholder: '请选择供货状态',
          allowClear: true,
          mode: 'multiple',
          options: availabilityOptions,
        },
      },
      {
        formItemProps: {
          label: '商品类型',
          name: 'goodsTypeId',
        },
        key: 'goodsTypeId',
        type: 'apiSelect',
        fieldProps: {
          mode: 'multiple',
          placeholder: '请选择商品类型',
          allowSearch: false,
          allowClear: true,
          params: {
            filterNotEnable: 1,
          },
          request: bossGoodsSpuTypeTenantRelationQuery,
        },
      },
      {
        formItemProps: {
          label: '是否组合',
          name: 'sign',
        },
        key: 'sign',
        type: 'select',
        fieldProps: {
          options: [
            {
              label: '是',
              value: GoodsCombineType.组合,
            },
            {
              label: '否',
              value: GoodsCombineType.普通,
            },
          ],
        },
      },
      {
        formItemProps: {
          label: '资料已完善',
          name: 'completedPlatformCodeList',
        },
        key: 'completedPlatformCodeList',
        type: 'select',
        fieldProps: {
          maxTagCount: 'responsive',
          options: dataCompletePlatformList?.filter((item) =>
            improveInformationIncludedCodes.includes(item.code),
          ),
          fieldNames: {
            label: 'name',
            value: 'code',
          },
          showSearch: true,
          filterOption: (input, option) => {
            return (option?.name ?? '')
              .toLowerCase()
              .includes(input.toLowerCase());
          },
          mode: 'multiple',
        },
      },
      {
        formItemProps: {
          label: '资料未完善',
          name: 'unCompletedPlatformCodeList',
        },
        key: 'unCompletedPlatformCodeList',
        type: 'select',
        fieldProps: {
          maxTagCount: 'responsive',
          options: dataCompletePlatformList?.filter((item) =>
            improveInformationIncludedCodes.includes(item.code),
          ),
          fieldNames: {
            label: 'name',
            value: 'code',
          },
          showSearch: true,
          mode: 'multiple',
          filterOption: (input, option) => {
            return (option?.name ?? '')
              .toLowerCase()
              .includes(input.toLowerCase());
          },
        },
      },
      {
        formItemProps: {
          label: '禁售平台',
          name: 'prohibitPlatformCodeList',
        },
        key: 'prohibitPlatformCodeList',
        type: 'select',
        fieldProps: {
          maxTagCount: 'responsive',
          mode: 'multiple',
          options: salePlatformList,
          fieldNames: {
            label: 'name',
            value: 'code',
          },
        },
      },
      {
        type: 'shopTableSelect',
        key: 'shopId',
        formItemProps: {
          label: '已铺货店铺',
          name: 'shopId',
        },
        fieldProps: {
          fieldNames: {
            currentPage: 'page',
          },
          params: {
            shopType: 1,
            platformTypes: distributionStorePlatformType,
            extStatuses: [ShopAuthStatus.Authorized, ShopAuthStatus.Expired],
          },
          enableType: 'number',
          searchKey: 'shopName',
          selectTableProps: {
            selectField: 'shopName',
            selectValueField: 'id',
          },
          request: basicQueryShopList,
          customizeOptions: (data: any[]) => {
            return data
              .filter((item) => item.platformType !== PlatformTypeEnum.线下)
              .map((item) => {
                return (
                  <Select.Option {...item} value={item.id} key={item.id}>
                    <Flex gap={4} align="center">
                      <Image
                        src={item.platformLogoUrl}
                        className="flex rounded-full object-cover"
                        width={16}
                        height={16}
                        preview={false}
                      />
                      <TypographyV2.Text
                        ellipsis
                        className="w-0 flex-1"
                        title={item.shopName}
                      >
                        {item.shopName}
                      </TypographyV2.Text>
                    </Flex>
                  </Select.Option>
                );
              });
          },
        },
      },
      {
        type: 'shopTableSelect',
        key: 'notRolloutShopId',
        formItemProps: {
          label: '未铺货店铺',
          name: 'notRolloutShopId',
        },
        fieldProps: {
          fieldNames: {
            currentPage: 'page',
          },
          params: {
            shopType: 1,
            platformTypes: distributionStorePlatformType,
            extStatuses: [ShopAuthStatus.Authorized, ShopAuthStatus.Expired],
          },
          enableType: 'number',
          searchKey: 'shopName',
          selectTableProps: {
            selectField: 'shopName',
            selectValueField: 'id',
          },
          request: basicQueryShopList,
          customizeOptions: (data: any[]) => {
            return data
              .filter((item) => item.platformType !== PlatformTypeEnum.线下)
              .map((item) => {
                return (
                  <Select.Option {...item} value={item.id} key={item.id}>
                    <Flex gap={4} align="center">
                      <Image
                        src={item.platformLogoUrl}
                        className="flex rounded-full object-cover"
                        width={16}
                        height={16}
                        preview={false}
                      />
                      <TypographyV2.Text
                        className="w-0 flex-1"
                        ellipsis
                        title={item.shopName}
                      >
                        {item.shopName}
                      </TypographyV2.Text>
                    </Flex>
                  </Select.Option>
                );
              });
          },
        },
      },
      {
        formItemProps: {
          label: '分销控价',
          name: 'priceControlStatus',
        },
        key: 'priceControlStatus',
        type: 'select',
        fieldProps: {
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
      },
      {
        formItemProps: {
          label: '创建来源',
          name: 'createSources',
        },
        key: 'createSource',
        type: 'select',
        fieldProps: {
          placeholder: '请选择',
          maxTagCount: 'responsive',
          mode: 'multiple',
          options: [
            {
              label: '选品生成',
              value: 5,
            },
            {
              label: '供应商特殊价创建',
              value: 7,
            },
            {
              label: '订单指定',
              value: 10,
            },
            {
              label: '供应商代下单创建',
              value: 12,
            },
            {
              label: '供应商售后创建',
              value: 14,
            },
          ],
        },
      },
    ];
  }, [
    dataCompletePlatformList,
    onSegmentedValueChange,
    salePlatformList,
    selectedDimension,
    styles.segmentedControl,
  ]);

  return {
    tableRef,
    selectedDimension,
    columns,
    searchColumns,
    onDelete,
    reloadTable,
  };
};

const useStyles = createStyles(({ css }) => ({
  segmentedControl: css`
    .ant-col.ant-form-item-control {
      max-width: initial !important;
    }
  `,
}));
