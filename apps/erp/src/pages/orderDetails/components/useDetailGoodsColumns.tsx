import { GoodsGiftTag } from '@/components/base';
import { CombinedGoodsModal, AddGoodsSkuModal } from '@/components/biz';
import {
  Flex,
  GoodsImage,
  IconFont,
  inputNumberProps,
  Modal,
  msgSuccess,
  TableOperationGroup,
  Tag,
  Tooltip,
  Typography,
  TypographyV2,
  useAuthProps,
  type EditableTableProps,
} from '@slt/base-ui';
import type { GoodsSkuDistributionType } from '@/components/biz';
import { useMutation } from '@slt/net-query';
import type {
  BasicGoodsPageSkuDTO,
  SaleOrderDetailRequest,
} from '@slt/services';
import {
  omsOrderDetailCancelTermination,
  omsOrderDetailTermination,
} from '@slt/services';
import {
  EnableGoodsEnum,
  getPlatformUrl,
  OrderSourceTypeEnum,
  windowOpen,
  type PlatformTypeEnum,
} from '@slt/utils';
import { useCallback, useMemo } from 'react';
import { Permission } from '../permission';
import {
  goodsNumFieldName,
  useDetailAddGoods,
} from './useSaleDetailGoodsLogics';
import { authIdsMap } from '@/constants/authIds';
import { ShopGoodsMapping } from '@/pages/order/orderManagement/bottomView/components/shopGoodsMapping/ShopGoodsMapping';
export const useDetailGoodsColumns = (props: {
  createBusinessType: {
    initOrderBillBusinessType: GoodsSkuDistributionType;
    OrderBillBusinessType: GoodsSkuDistributionType[];
  };
  saleOrderId: string;
  onChange?: (value: SaleOrderDetailRequest[]) => void;
  value: SaleOrderDetailRequest[];
  currentRow: SaleOrderDetailRequest;
  isEditAble?: boolean;
  srcChannel?: OrderSourceTypeEnum;
  platformType?: PlatformTypeEnum;
  /**查询订单记录的组合商品明细 */
  isOrderCombinedGoodsDetail?: boolean;
  /**换商品，一换多时数量必填校验*/
  onGoodsNumValidate?: (list: BasicGoodsPageSkuDTO[]) => boolean;
  initBillBusinessType?: GoodsSkuDistributionType;
}) => {
  const {
    onChange,
    value,
    saleOrderId,
    currentRow,
    isEditAble = true,
    srcChannel,
    platformType,
    createBusinessType,
    isOrderCombinedGoodsDetail = false,
    onGoodsNumValidate,
    initBillBusinessType,
  } = props;
  const {
    onChangeGoodsInfo,
    onChangeDetailGoods,
    onDeleteGoodsInfo,
    refreshGoodsList,
    onMarkVirtualDelivery,
  } = useDetailAddGoods({
    value,
    id: saleOrderId,
    onChange,
  });
  const { mutate: onTermination } = useMutation(omsOrderDetailTermination);
  const { mutate: onCancelTermination } = useMutation(
    omsOrderDetailCancelTermination,
  );

  //终止/取消终止
  const onTerminateOrCancelDeliverGoods = useCallback(
    (record: SaleOrderDetailRequest) => {
      const { status } = record;
      Modal.confirm({
        title: '提示',
        content: (
          <Typography.Text>
            是否确认{status ? '终止发货' : '取消终止发货'}？
          </Typography.Text>
        ),
        onOk: async () => {
          const params = {
            saleOrderId: record?.saleOrderId,
            saleOrderDetailId: record?.id,
          };
          const res =
            status === false
              ? await onCancelTermination(params)
              : await onTermination(params);
          if (res.success) {
            msgSuccess(
              `${status === false ? '取消终止发货' : '终止发货'}` + '成功',
            );
            void refreshGoodsList(saleOrderId);
          }
          return 'ok';
        },
      });
    },
    [onTermination, onCancelTermination, saleOrderId, refreshGoodsList],
  );
  const { hasAuth: showEditBtn } = useAuthProps({
    authId: Permission.Edit,
  });
  const columns: EditableTableProps<SaleOrderDetailRequest>['columns'] =
    useMemo(() => {
      return [
        {
          title: '商品信息',
          dataIndex: 'goodsName',
          key: 'goodsName',
          width: 200,
          render: (record) => {
            const preSale = record?.orderMarkList?.filter(
              (el: Record<string, string>) => el.markName === '预售',
            );
            return (
              <Flex align="center" gap={8}>
                <GoodsImage src={record?.goodsPic} width={48} height={48} />
                <Flex vertical style={{ width: 130 }}>
                  <Typography.Text
                    ellipsis
                    title={record?.goodsName}
                    className={
                      srcChannel === 1 ? 'cursor-pointer text-info-active' : ''
                    }
                    onClick={() => {
                      if (srcChannel && platformType) {
                        const url = getPlatformUrl(
                          srcChannel,
                          platformType,
                          record.platformGoodsId,
                        );
                        url && windowOpen({ route: url, target: '_blank' });
                      }
                    }}
                  >
                    {preSale?.length > 0 ? (
                      <Tooltip title={preSale?.[0].hoverTips}>
                        <Tag
                          className="purple-3 mr-[4] rounded-sm !px-xxs"
                          color="purple"
                        >
                          预售
                        </Tag>
                      </Tooltip>
                    ) : null}
                    {record?.goodsName || '-'}
                  </Typography.Text>
                  <Typography.Text type="secondary" ellipsis>
                    规格：{record?.skuName || '-'}
                  </Typography.Text>
                  <Typography.Text
                    type="secondary"
                    ellipsis
                    title={record?.sourceExtOriginalId}
                  >
                    原始订单号：{record?.sourceExtOriginalId || '-'}
                  </Typography.Text>
                  {record?.supplierName ? (
                    <Tag
                      title={record?.supplierName || ''}
                      className="flex-1 overflow-hidden text-ellipsis whitespace-nowrap"
                    >
                      供货商：{record?.supplierName || '-'}
                    </Tag>
                  ) : null}
                </Flex>
              </Flex>
            );
          },
        },
        {
          title: '商品编码/规格编码',
          key: 'distributionSkuCode',
          valueType: 'plainText',
          width: 200,
          render: (record) => (
            <Flex vertical gap={4}>
              <Flex align="center" gap={4}>
                <IconFont
                  style={{
                    fontSize: 20,
                  }}
                  type="icon-Tag_kuan"
                />
                <Typography.Text type="secondary">
                  {record?.goodsCode}
                </Typography.Text>
              </Flex>
              <Flex align="center" gap={4}>
                <IconFont
                  className="mr-[4]"
                  style={{
                    fontSize: 20,
                  }}
                  type="icon-Tag_gui"
                />
                <Typography.Text type="secondary" copyable>
                  {record?.skuCode}
                </Typography.Text>
                {record?.giftFlag ? <GoodsGiftTag className="mr-[0]" /> : null}
                {record?.combine ? (
                  <CombinedGoodsModal
                    id={record?.goodsId}
                    saleOrderId={record?.saleOrderId}
                    isOrderCombinedGoodsDetail={isOrderCombinedGoodsDetail}
                  />
                ) : null}
              </Flex>
              <Flex>
                <Flex style={{ display: 'none' }}>
                  {record?.shopDiscountAmount}
                  {record?.platformDiscountAmount}
                  {record?.postAmount}
                  {record?.id}
                  {record?.saleOrderId}
                </Flex>
                {record?.refundStatus > 0 ? (
                  <Tag color="volcano" className="mr-[4] rounded-sm !px-xxs">
                    {record?.refundStatusCaption}
                  </Tag>
                ) : null}
                {record?.orderMarkList?.map((el: Record<string, string>) => {
                  return el?.markName !== '预售' ? (
                    <Tag
                      className="mr-[4] rounded-sm !px-xxs"
                      color={el?.showRGB}
                      key={el?.markName}
                    >
                      {el?.markName}
                    </Tag>
                  ) : null;
                })}
                {record?.showBindFlag &&
                record?.srcChannel !== OrderSourceTypeEnum['奇门推送'] ? (
                  <ShopGoodsMapping
                    platformSkuId={record?.platformSkuId}
                    showBtn={false}
                    onReload={() => {
                      void refreshGoodsList(saleOrderId);
                    }}
                  />
                ) : null}
              </Flex>
            </Flex>
          ),
        },
        {
          title: '数量',
          key: 'goodsNum',
          valueType: 'inputNumber',
          fieldProps: {
            ...inputNumberProps.int,
            min: 1,
            onBlur: (v: React.FocusEvent<HTMLInputElement>) =>
              onChangeGoodsInfo(v, currentRow),
            disabled: !showEditBtn,
          },
          formItemProps: {
            disabledFunc: (record) => {
              return record?.refundStatus > 0 || !isEditAble;
            },
          },
        },
        {
          title: '单价',
          key: 'price',
          valueType: 'inputNumberUnitPrice',
          fieldProps: {
            min: 0,
            onBlur: (v: React.FocusEvent<HTMLInputElement>) =>
              onChangeGoodsInfo(v, currentRow),
            disabled: !showEditBtn,
          },
          formItemProps: {
            disabledFunc: (record) => {
              return record?.refundStatus > 0 || !isEditAble;
            },
          },
        },
        {
          title: '原价',
          key: 'originalPrice',
          valueType: 'plainText',
        },
        {
          title: '销售金额',
          key: 'totalAmount',
          valueType: 'plainText',
        },
        {
          title: '可用库存',
          key: 'saleInventoryNum',
          valueType: 'plainText',
        },
        {
          title: '达人信息',
          key: 'saleInventoryNum',
          valueType: 'plainText',
          render: (record) => {
            const { talentId = '-', talentName = '-' } = record || {};
            return (
              <>
                <Flex>
                  <TypographyV2.Text title={talentId}>
                    ID：{talentId}
                  </TypographyV2.Text>
                </Flex>
                <Flex>
                  <TypographyV2.Text title={talentName}>
                    名称：{talentName}
                  </TypographyV2.Text>
                </Flex>
              </>
            );
          },
        },
        {
          title: '定价',
          key: 'pricingPrice',
          valueType: 'plainText',
        },
        {
          title: 'ISBN',
          key: 'isbn',
          dataIndex: 'isbn',
          width: 120,
          valueType: 'plainText',
        },
        {
          title: '出版社',
          key: 'publisherName',
          dataIndex: 'publisherName',
          width: 120,
          valueType: 'plainText',
        },
        {
          title: '品牌',
          key: 'brandName',
          dataIndex: 'brandName',
          width: 120,
          valueType: 'plainText',
        },
        {
          title: '操作',
          key: 'action',
          width: 'billNo',
          fixed: isEditAble ? 'right' : false,
          render: (record) => {
            return isEditAble ? (
              <TableOperationGroup
                operationList={[
                  {
                    key: '1',
                    show: true,
                    authId: Permission.ChangeGoods,
                    label: (
                      <AddGoodsSkuModal
                        title={record?.giftFlag ? '赠品' : '商品' + '选择'}
                        tableId="addOrderNormal"
                        distributionTypes={
                          createBusinessType.OrderBillBusinessType
                        }
                        initialDistributionType={initBillBusinessType}
                        extraParams={{
                          enable: EnableGoodsEnum.启用,
                        }}
                        selectionType={record?.giftFlag ? 'radio' : 'checkbox'}
                        trigger={(onClick) => {
                          return (
                            <Typography.Link
                              authId={Permission.ChangeGoods}
                              onClick={onClick}
                            >
                              换{record?.giftFlag ? '赠品' : '商品'}
                            </Typography.Link>
                          );
                        }}
                        onOk={(list) => {
                          void onChangeDetailGoods(
                            list,
                            record,
                            record.giftFlag,
                          );
                        }}
                        goodsNumAttr={{
                          goodsNumFieldName,
                          showGoodsNumInput: !record?.giftFlag,
                          goodsNumIsRequired: false,
                          onGoodsNumValidate,
                        }}
                      />
                    ),
                  },
                  {
                    key: '2',
                    show: true,
                    authId:
                      record?.status === false
                        ? Permission.CancelRevokeShipped
                        : Permission.RevokeShipped,
                    label: (
                      <Typography.Link
                        className="cursor-pointer"
                        onClick={() => {
                          void onTerminateOrCancelDeliverGoods(record);
                        }}
                      >
                        {record?.status === false ? '取消终止' : '终止发货'}
                      </Typography.Link>
                    ),
                  },
                  {
                    key: '3',
                    show: true,
                    authId: authIdsMap.order.markVirtualDelivery,
                    label: (
                      <Typography.Link
                        onClick={() => {
                          void onMarkVirtualDelivery(
                            record,
                            record?.virtualDelivery,
                          );
                        }}
                      >
                        {record?.virtualDelivery
                          ? '取消虚拟发货'
                          : '标记虚拟发货'}
                      </Typography.Link>
                    ),
                  },
                  {
                    key: '4',
                    show: true,
                    authId: Permission.DeleteGoods,
                    label: (
                      <Typography.Text
                        className="cursor-pointer text-error-text"
                        onClick={() => {
                          void onDeleteGoodsInfo(record);
                        }}
                      >
                        删除
                      </Typography.Text>
                    ),
                  },
                ]}
              />
            ) : (
              '-'
            );
          },
        },
      ];
    }, [
      showEditBtn,
      isEditAble,
      srcChannel,
      platformType,
      isOrderCombinedGoodsDetail,
      refreshGoodsList,
      saleOrderId,
      onChangeGoodsInfo,
      currentRow,
      createBusinessType.OrderBillBusinessType,
      initBillBusinessType,
      onGoodsNumValidate,
      onChangeDetailGoods,
      onTerminateOrCancelDeliverGoods,
      onMarkVirtualDelivery,
      onDeleteGoodsInfo,
    ]);

  return {
    columns,
  };
};
