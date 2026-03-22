import { useMemo } from 'react';
import {
  Flex,
  inputNumberProps,
  Tag,
  Typography,
  GoodsImage,
  type EditableTableProps,
  IconFont,
  Tooltip,
} from '@slt/base-ui';
import type { SaleOrderDetailRequest } from '@slt/services';
import { CombinedGoodsModal, TextItemEdit } from '@/components/biz';
import { type CreateBusinessType, type PlatformTypeEnum } from '@slt/utils';
import {
  getPlatformUrl,
  windowOpen,
  AfterSalesBusinessType,
  maxInputDecimal,
  enumToOptions,
} from '@slt/utils';
import { useDetailAddGoods } from './useSaleDetailGoodsLogics';
import { GoodsGiftTag } from '@/components/base';
import type { AfterSaleBillStatusEnum } from '../../types';
import {
  AfterSalesBusinessTypeColor,
  AfterSaleSubmitSupplierEnum,
  AfterSalesReturnedStatus,
} from '../../types';
import type {
  AfterSaleDetailFormType,
  OrderStatus,
  ReturnedStatus,
} from '../type';
import type { CommonRecord } from '@slt/base-utils';
import type {
  AfterSaleOrderCreateUpdateDetailRequest,
  BasicGoodsPageSkuDTO,
} from '@slt/services';
import { AfterSaleOrderPermission } from '../../permission';
import { type OrderBillBusinessType, OrderSourceTypeEnum } from '@slt/utils';

import { AfterSaleOrderExchangeGoods } from '../../afterSaleBillAddEdit/components/selectGoodsTrigger';
import { canEditAfterSaleAmount } from '../../utils';
export const useDetailGoodsColumns = (props: {
  createBusinessType: CreateBusinessType;
  businessType?: OrderBillBusinessType;
  saleOrderId: string;
  onChange?: (value: SaleOrderDetailRequest[]) => void;
  value: SaleOrderDetailRequest[];
  currentRow: SaleOrderDetailRequest | null;
  isEditAble?: boolean;
  srcChannel?: OrderSourceTypeEnum;
  platformType?: PlatformTypeEnum;
  onExchangedGoodsOrGoods: (
    list: BasicGoodsPageSkuDTO[],
    record: AfterSaleOrderCreateUpdateDetailRequest,
  ) => Promise<void>;
  returnStatus?: ReturnedStatus;
  afterSaleStatus?: AfterSaleBillStatusEnum;
  afterSaleType: AfterSalesBusinessType;
  isView?: boolean;
  onReload?: () => void;
  submitSupplier?: number;
  supplierId?: string;
  formValues?: AfterSaleDetailFormType;
}) => {
  const {
    onChange,
    value,
    saleOrderId,
    currentRow,
    isEditAble = true,
    srcChannel,
    platformType,
    afterSaleStatus,
    afterSaleType,
    returnStatus,
    isView = false,
    onExchangedGoodsOrGoods,
    onReload,
    businessType,
    submitSupplier,
    supplierId,
    formValues,
  } = props;
  const { onChangeGoodsInfo, onDeleteGoodsInfo } = useDetailAddGoods({
    value,
    id: saleOrderId,
    onChange,
    onReload,
  });
  const canEdit = useMemo(
    () => (!isView && isEditAble ? true : false),
    [isView, isEditAble],
  );
  const canEditDetailGoodsAmount = canEditAfterSaleAmount({
    returnStatus: formValues?.returnStatus,
    afterSaleType: formValues?.afterSaleType,
    reissueSaleOrderId: formValues?.reissueSaleOrderId,
    businessType: formValues?.businessType,
    afterSaleStatus,
  });
  const columns: EditableTableProps<AfterSaleOrderCreateUpdateDetailRequest>['columns'] =
    useMemo(() => {
      return [
        {
          title: '商品信息',
          dataIndex: 'goodsName',
          key: 'goodsName',
          width: 200,
          render: (record) => {
            const preSale = record?.orderMarkList?.filter(
              (el) => el.markName === '预售',
            );
            return (
              <Flex align="center" gap={8}>
                <GoodsImage src={record?.goodsPic} width={48} height={48} />
                <Flex vertical style={{ width: 130 }}>
                  <Typography.Text
                    ellipsis
                    title={record?.goodsName}
                    className={
                      srcChannel === OrderSourceTypeEnum.平台下载
                        ? 'cursor-pointer text-info-active'
                        : ''
                    }
                    onClick={() => {
                      if (srcChannel && platformType) {
                        const url = getPlatformUrl(
                          srcChannel,
                          platformType,
                          record?.platformGoodsId as string,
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
                  <Typography.Text type="secondary" ellipsis>
                    原始订单号：{record?.goodsCode || '-'}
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
                <Typography.Text type="secondary">
                  <AfterSaleOrderExchangeGoods
                    afterSaleType={afterSaleType}
                    record={{
                      ...record,
                      afterSaleType: record?.refundType,
                      supplierId: supplierId,
                    }}
                    qiMenSupplierFlag={formValues?.qiMenSupplierFlag}
                    editable={
                      submitSupplier !== AfterSaleSubmitSupplierEnum.已提交 &&
                      formValues?.returnStatus !==
                        AfterSalesReturnedStatus.SellerAllReceived &&
                      formValues?.returnStatus !==
                        AfterSalesReturnedStatus.SellerHasReceiveGoods &&
                      formValues?.returnStatus !==
                        AfterSalesReturnedStatus.SellerPartReceived
                        ? true
                        : false
                    }
                    className="text-description"
                    onSelectedGoods={(v) => {
                      void onExchangedGoodsOrGoods(v, {
                        ...record,
                        afterSaleType:
                          record?.afterSaleType ?? record?.refundType,
                      });
                    }}
                    businessType={businessType}
                  />
                </Typography.Text>
                {record?.giftFlag ? <GoodsGiftTag className="mr-[0]" /> : null}
                {record?.combine ? (
                  <CombinedGoodsModal id={record.goodsId} />
                ) : null}
              </Flex>
              <Flex>
                <Flex style={{ display: 'none' }}>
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
              </Flex>
            </Flex>
          ),
        },
        {
          title: 'ISBN',
          key: 'isbn',
          dataIndex: 'isbn',
          width: 'remark',
          valueType: 'plainText',
        },
        {
          title: '出版社',
          key: 'publisherName',
          dataIndex: 'publisherName',
          width: 'remark',
          valueType: 'plainText',
        },
        {
          title: '定价',
          key: 'pricingPrice',
          valueType: 'plainText',
          width: 'number',
        },
        {
          title: '品牌',
          key: 'brandName',
          dataIndex: 'brandName',
          width: 'remark',
          valueType: 'plainText',
        },
        {
          title: '类型',
          key: 'refundType',
          valueType: 'plainText',
          width: 60,
          render: (record) => {
            const { refundType } = record;
            return refundType ? (
              <Tag
                color={
                  AfterSalesBusinessTypeColor[
                    record?.refundType as AfterSalesBusinessType
                  ]
                }
              >
                {
                  enumToOptions(AfterSalesBusinessType).find(
                    (el) => el?.value === record?.refundType,
                  )?.label
                }
              </Tag>
            ) : (
              '-'
            );
          },
        },
        {
          title: '申请数量',
          key: 'applyNum',
          valueType: 'plainText',
          width: 'common',
          fieldProps: {
            ...inputNumberProps.int,
            min: 0,
          },
          formItemProps: {
            disabledFunc: (record) => {
              return record?.refundStatus > 0 || !isEditAble;
            },
          },
          render: (record: AfterSaleOrderCreateUpdateDetailRequest) => {
            const { applyNum } = record;
            return (
              <TextItemEdit
                value={applyNum || ''}
                extraParams={{
                  afterSaleOrderIdList: [record?.id],
                }}
                customSave={(values: CommonRecord) => {
                  const { applyNum } = values;
                  onChangeGoodsInfo(
                    {
                      target: {
                        value: `${applyNum}`,
                        id: 'applyNum',
                      },
                    } as any,
                    record,
                  );
                  return Promise.resolve(true);
                }}
                isEditAble={canEdit}
                authId={AfterSaleOrderPermission.编辑}
                textClassName="text-description"
                configForm={{
                  type: 'inputNumber',
                  fieldProps: {
                    ...inputNumberProps.int,
                    min: 0,
                    max: maxInputDecimal,
                    placeholder: '申请数量',
                  },
                  formItemProps: {
                    name: 'applyNum',
                  },
                }}
              />
            );
          },
        },
        {
          title: '售后单价',
          key: 'price',
          valueType: 'plainText',
          width: 'number',
          fieldProps: {
            ...inputNumberProps.price,
            min: 0,
          },
          formItemProps: {
            disabledFunc: (record) => {
              return (
                record?.refundStatus > 0 || !isEditAble || record?.giftFlag
              );
            },
          },
        },
        {
          title: '售后金额',
          key: 'amount',
          width: 120,
          valueType: 'plainText',
          render: (record: AfterSaleOrderCreateUpdateDetailRequest) => {
            const { amount } = record;
            return (
              <TextItemEdit
                value={amount || ''}
                extraParams={{
                  afterSaleOrderIdList: [record?.id],
                  returnLogisticsName: record?.returnLogisticsName,
                }}
                customSave={(values: CommonRecord) => {
                  const { amount } = values;
                  onChangeGoodsInfo(
                    {
                      target: {
                        value: `${amount}`,
                        id: 'amount',
                      },
                    } as any,
                    record,
                  );
                  return Promise.resolve(true);
                }}
                isEditAble={!isView && canEditDetailGoodsAmount ? true : false}
                authId={AfterSaleOrderPermission.编辑}
                textClassName="text-description"
                configForm={{
                  type: 'inputNumber',
                  fieldProps: {
                    ...inputNumberProps.price,
                    min: 0,
                    max: maxInputDecimal,
                    placeholder: '退款金额',
                  },
                  formItemProps: {
                    name: 'amount',
                  },
                }}
              />
            );
          },
        },
        {
          title: '销售单价',
          key: 'salePrice',
          valueType: 'plainText',
          width: 'number',
        },
        {
          title: '采购单价',
          key: 'purchasePrice',
          valueType: 'plainText',
          width: 'number',
        },
        {
          title: '操作',
          key: 'action',
          width: 80,
          fixed: 'right',
          render: (record) => {
            /**待审核  且  无需退货或卖家未收货 时可以删除明细*/
            if (canEdit) {
              return (
                <Typography.Text
                  className="cursor-pointer text-error-text"
                  authId={AfterSaleOrderPermission.编辑}
                  onClick={() => {
                    onDeleteGoodsInfo(record, afterSaleType);
                  }}
                >
                  删除
                </Typography.Text>
              );
            } else {
              return '-';
            }
          },
        },
      ];
    }, [
      onDeleteGoodsInfo,
      isEditAble,
      afterSaleType,
      canEdit,
      businessType,
      platformType,
      srcChannel,
      onChangeGoodsInfo,
      onExchangedGoodsOrGoods,
      supplierId,
      formValues?.returnStatus,
      submitSupplier,
      canEditDetailGoodsAmount,
      isView,
    ]);

  return {
    columns,
  };
};
