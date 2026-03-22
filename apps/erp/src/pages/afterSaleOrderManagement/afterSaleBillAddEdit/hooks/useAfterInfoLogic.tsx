import {
  useState,
  useCallback,
  useRef,
  useLayoutEffect,
  useMemo,
  useEffect,
} from 'react';
import type { EditableTableRef } from '@slt/base-ui';
import { Form, msgWarn } from '@slt/base-ui';
import type {
  AfterSaleOrderCreateUpdateDetailRequest,
  AfterSaleAttachmentDetailGroupVO,
  UpdateAfterSaleRemarkAndAttachmentParam,
  BasicGoodsPageSkuDTO,
} from '@slt/services';
import { AfterSaleViewModeEnum } from '@slt/services';
import {
  omsAfterSalesBillCreateEdit,
  basicWarehouseSelectInputMore,
  basicQueryShopDetail,
} from '@slt/services';
import { useGoodsInfoColumns } from './useGoodsInfoColumns';
import {
  AfterSalesBusinessType,
  CreateBusinessType,
  ReverseOrderBillBusinessMapping,
} from '@slt/utils';
import { type CommonRecord } from '@slt/base-utils';
import {
  retainNumberTwoDecimal,
  retainNumberFourDecimal,
} from '@slt/base-utils';
import { useActions, useTabSearch } from '@/store/system';
import { useMutation } from '@slt/net-query';
import type { AddressRecognitionData, IOption } from '@/components/biz';
import { type AddressCascaderRef } from '@slt/biz-ui';
import type { AfterSaleFormType, SaleOrderItem } from '../../types';
import { useExchangeGoods } from './useExchangeGoods';
import { formatApplyNumber } from '../../utils';
import { useOrderStrategy } from './useOrderStrategy';
export const useAfterInfoLogic = () => {
  const [form] = Form.useForm<AfterSaleFormType>();
  const timer = useRef<number>();
  const { tabSearch, clear: clearTabSearch } = useTabSearch();
  const [initLoading, setInitLoading] = useState(false);
  const addressCascaderRef = useRef<AddressCascaderRef>(null);
  const editableTableRef = useRef<EditableTableRef>(null);
  const [dataSource, setDataSource] = useState<
    AfterSaleOrderCreateUpdateDetailRequest[]
  >([]);
  const { mutate: queryShopDetail } = useMutation(basicQueryShopDetail);
  const afterSaleType = Form.useWatch('afterSaleType', form);
  const saleOrderId = Form.useWatch('saleOrderId', form);
  const refundPostAmount = Form.useWatch('refundPostAmount', form);

  const returnLogisticsNo = Form.useWatch('returnLogisticsNo', form);
  //卖家应补金额
  const sellerCompensateAmount = Form.useWatch('sellerCompensateAmount', form);
  //买家应补金额
  const buyerCompensateAmount = Form.useWatch('buyerCompensateAmount', form);
  //如果是分销需要获取店铺关联的客户id
  const [storeMerchantId, setStoreMerchantId] = useState<string | undefined>();
  //receiverInfo变化后需要根据这个选择是否带入原单信息
  const receiverInfo = Form.useWatch('receiverInfo', form);
  const [formValues, setFormValues] = useState<AfterSaleFormType>();
  const [myAndSupplierDistributionRemark, setMyAndSupplierDistributionRemark] =
    useState<AfterSaleAttachmentDetailGroupVO>();
  const setData = useCallback(
    (dataSource: AfterSaleOrderCreateUpdateDetailRequest[]) => {
      form?.setFieldsValue({
        saleReturnOrderDetailRequests: dataSource,
      });
      setDataSource(dataSource);
    },
    [form],
  );
  const { setNewStrategyDiscounts } = useOrderStrategy({
    storeMerchantId: storeMerchantId,
    supplierId: formValues?.supplierId,
    distributorId: formValues?.distributorId,
    businessType: formValues?.businessType,
    onChange: setData,
    allGoodsList: dataSource?.filter(
      (el) => !el.giftFlag && el.isNeedGetPriceStrategy,
    ),
  });
  /**继续创建下一个 */
  const [autoNext, setAutoNext] = useState(false);
  /***自动审核 */
  const [saveAfterAutoConfirm, setSaveAfterAutoConfirm] = useState(true);
  const { closeAndRefreshPrevTab } = useActions();
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const { mutate: createAfterSaleOrder, isMutating: submitLoading } =
    useMutation(omsAfterSalesBillCreateEdit);

  /***更新备注/附件信息 */
  const handleAfterSaleRemarkAttachment = useCallback(
    (
      v: Partial<UpdateAfterSaleRemarkAndAttachmentParam>,
      flag?: AfterSaleViewModeEnum,
    ) => {
      if (flag === AfterSaleViewModeEnum.我的视角) {
        const newRemarkValue = {
          afterSaleAttachment: {
            remark: v.remark,
            attachmentUrlList: v.attachmentList,
          },
        };
        form?.setFieldsValue({
          remark: newRemarkValue,
        });
      } else {
        const newRemarkValue = {
          afterSaleAttachment: {
            remark: v.supplierDistributionRemark,
            attachmentUrlList: v.supplierDistributionAttachmentList,
          },
        };
        form?.setFieldsValue({
          supplierDistributionRemark: newRemarkValue,
        });
      }
    },
    [form],
  );

  //是否是云仓
  const [isCloudWarehouse, setIsCloudWarehouse] = useState(false);
  //默认请求一次并获取到仓库列表作为后续的云仓比对basicWarehouseSelectInput
  const { mutate: getWarehouseSelect } = useMutation(
    basicWarehouseSelectInputMore,
  );
  /***换商品 */
  const {
    onExchangeGoods,
    onRestoreDataSource,
    clearOriginalGoods,
    isLoading: exchangeLoading,
  } = useExchangeGoods({
    dataSource,
    afterSaleType,
    setNewStrategyDiscounts,
  });
  //处理获取价格策略后的数据
  const getDealAfterPriceGetData = useCallback(
    (
      priceData?: AfterSaleOrderCreateUpdateDetailRequest[],
      newDataSource?: AfterSaleOrderCreateUpdateDetailRequest[],
    ) => {
      if (!priceData?.length) {
        return newDataSource;
      }
      let allList: AfterSaleOrderCreateUpdateDetailRequest[] = [];
      if (priceData?.length && newDataSource?.length) {
        const resUUids = priceData?.map((el) => el?.uid);
        allList = newDataSource?.map((el) => {
          if (el.uid && resUUids.includes(el?.uid)) {
            return {
              ...el,
              ...priceData.find((item) => item?.uid === el?.uid),
            };
          } else {
            return el;
          }
        });
      }
      return allList;
    },
    [],
  );
  /***c检查该商品是否添加 */
  const checkGoods = useCallback(
    (goods: AfterSaleOrderCreateUpdateDetailRequest[]) => {
      //检查添加的是否为当前订单
      const { saleReturnOrderDetailRequests } = form.getFieldsValue();
      let dataSource = saleReturnOrderDetailRequests;
      const addBillId = goods[0]?.billId as string;
      const isCurrentBill = dataSource?.find((el) => el.billId === addBillId);
      if (!isCurrentBill) {
        setData([]);
        dataSource = [];
        setSelectedKeys([]);
      }

      //已选择的商品
      const hasSelectGoodsId = dataSource
        ? dataSource.map((item) => item.id)
        : [];
      //检查选择的商品是否在当前商品中，如果在则过滤
      const newGoods = goods.filter(
        (item) =>
          !hasSelectGoodsId.includes(item.id) &&
          !hasSelectGoodsId.includes(`${item.id}-copy`),
      );

      /***是否有新增的商品 */
      if (newGoods.length <= 0) {
        return false;
      }

      const copyGoods = [...dataSource, ...newGoods];
      let returnGoods: AfterSaleOrderCreateUpdateDetailRequest[] = [];
      if (afterSaleType === AfterSalesBusinessType.换货) {
        /**只有新加入的才需要这么操作**/
        newGoods.forEach((el) => {
          //实际可以退的数量
          const canReturnNum = formatApplyNumber(
            Number(el.applyNum || el.goodsNum || 0) -
              Number(el.hasAfterApplyNum || 0),
          );
          //实际可以退的金额
          const canReturnAmount = retainNumberTwoDecimal(
            canReturnNum * Number(el.price),
          );
          returnGoods.push({
            ...el,
            salePrice: el.price,
            afterSaleType: AfterSalesBusinessType.退货,
            applyNum: canReturnNum,
            refundAmount: canReturnAmount,
            totalAmount: canReturnAmount,
            amount: canReturnAmount,
            purchaseAmount: retainNumberTwoDecimal(
              canReturnNum * Number(el.purchasePrice),
            ),
          });
          returnGoods.push({
            ...el,
            id: `${el.id}-copy`,
            salePrice: el.price,
            afterSaleType: AfterSalesBusinessType.换货,
            applyNum: canReturnNum,
            refundAmount: canReturnAmount,
            amount: canReturnAmount,
            totalAmount: canReturnAmount,
            purchaseAmount: retainNumberTwoDecimal(
              canReturnNum * Number(el.purchasePrice),
            ),
          });
        });
        returnGoods = [...dataSource, ...returnGoods];
      } else {
        copyGoods.forEach((el) => {
          //实际可以退的数量
          const canReturnNum = formatApplyNumber(
            Number(el.applyNum || el.goodsNum || 0) -
              Number(el.hasAfterApplyNum || 0),
          );
          //实际可以退的金额
          const canReturnAmount = retainNumberTwoDecimal(
            canReturnNum * Number(el.price),
          );
          returnGoods.push({
            ...el,
            afterSaleType:
              afterSaleType === AfterSalesBusinessType.拒收退货
                ? AfterSalesBusinessType.退货
                : afterSaleType || 1,
            salePrice: el.price,
            applyNum: canReturnNum,
            purchaseAmount: retainNumberTwoDecimal(
              canReturnNum * Number(el.purchasePrice),
            ),
            totalAmount: canReturnAmount,
            amount:
              afterSaleType === AfterSalesBusinessType.补发
                ? 0
                : canReturnAmount,
            refundAmount:
              afterSaleType === AfterSalesBusinessType.补发
                ? 0
                : canReturnAmount,
          });
        });
      }
      return returnGoods;
    },
    [afterSaleType, setData, form],
  );

  /***
   * @function 计算退款金额 - 优化支持新的换货关联逻辑
   */
  const calculateRefundAmount = useMemo(() => {
    if (!dataSource?.length) {
      return 0;
    }

    // 过滤掉换货商品（-copy后缀），只计算退货商品的金额
    const filteredData = dataSource.filter((item) => {
      const id = item?.id;
      // 传统逻辑：过滤-copy后缀
      if (typeof id === 'string' && id.includes('-copy')) {
        return false;
      }

      // 新逻辑：如果是换货组的换货商品，也过滤掉
      if (item.exchangeGroupId && item.isExchangeMain === false) {
        return false;
      }

      return true;
    });

    return retainNumberTwoDecimal(
      filteredData.reduce(
        (acc: number, curr: AfterSaleOrderCreateUpdateDetailRequest) =>
          acc + Number(curr.amount || 0),
        0,
      ),
    );
  }, [dataSource]);

  /***新增商品 */
  const onSelectGoods = (
    dataSource?: AfterSaleOrderCreateUpdateDetailRequest[],
  ) => {
    const selectGoods = checkGoods(dataSource || []);
    if (selectGoods === false) {
      return;
    }

    setData(selectGoods);
  };

  /***
   * @function 生成删除ID列表 - 优化支持新的换货关联逻辑
   */
  const idGen = (ids: string[]): string[] => {
    if (ids.length === 0) {
      throw new Error('请选择要删除的数据');
    }

    const idsToDelete = new Set<string>();

    ids.forEach((id) => {
      idsToDelete.add(id);

      // 处理传统的-copy逻辑
      if (id.endsWith('-copy')) {
        const baseId = id.slice(0, -5); // 修复截取长度
        idsToDelete.add(baseId);
      } else {
        const oppositeId = `${id}-copy`;
        idsToDelete.add(oppositeId);
      }

      // 处理新的换货关联逻辑
      const currentItem = dataSource.find((item) => item.id === id);
      if (currentItem?.exchangeGroupId) {
        // 找到同一换货组的所有商品
        const relatedItems = dataSource.filter(
          (item) => item.exchangeGroupId === currentItem.exchangeGroupId,
        );
        relatedItems.forEach((item) => {
          idsToDelete.add(item.id);
        });
      }
    });

    return Array.from(idsToDelete);
  };

  /***
   * @function 删除商品 - 优化支持新的换货关联逻辑
   */
  const removeGoods = useCallback(
    async (ids: string[]) => {
      if (!ids.length) {
        msgWarn('请选择数据');
        return;
      }

      const { saleReturnOrderDetailRequests: originDataSource } =
        form.getFieldsValue();
      let newDataSource = [];

      if (afterSaleType === AfterSalesBusinessType.换货) {
        // 换货场景：使用优化后的idGen方法
        const newIds = idGen(ids);
        newDataSource = originDataSource?.filter(
          (item: AfterSaleOrderCreateUpdateDetailRequest) => {
            // 同时检查ID和换货组ID
            return (
              !newIds.includes(item.id) && !newIds.includes(`${item.id}-copy`)
            );
          },
        );
      } else {
        // 其他场景保持原有逻辑
        newDataSource = originDataSource?.filter(
          (item: AfterSaleOrderCreateUpdateDetailRequest) => {
            const id = item?.id;
            return (
              typeof id === 'string' &&
              !id.includes('-copy') &&
              !ids.includes(id)
            );
          },
        );
      }

      const shouldUpdatePrice = newDataSource?.filter(
        (item) =>
          item.uid && item?.isNeedGetPriceStrategy && item?.promotionFlag,
      );
      if (shouldUpdatePrice?.length) {
        const priceData = await setNewStrategyDiscounts(
          originDataSource.filter(
            (el) =>
              el.isNeedGetPriceStrategy &&
              el?.promotionFlag &&
              el.uid &&
              ids.includes(el?.id),
          ),
          originDataSource
            ?.filter(
              (item) =>
                item.uid && item.isNeedGetPriceStrategy && item?.promotionFlag,
            )
            ?.map((el) => {
              if (ids.includes(el?.id)) {
                return {
                  ...el,
                  applyNum: 0,
                };
              } else {
                return el;
              }
            }),
          'delete',
        );
        newDataSource =
          getDealAfterPriceGetData(priceData, newDataSource) ?? [];
      }

      form?.setFieldsValue({
        saleReturnOrderDetailRequests: newDataSource,
      });
      setDataSource(newDataSource);
      setSelectedKeys([]);
      //如果时退货需要价格策略
    },
    [
      afterSaleType,
      form,
      idGen,
      setNewStrategyDiscounts,
      getDealAfterPriceGetData,
    ],
  );

  const setFormValuesCb = async (data: AfterSaleFormType) => {
    setFormValues(data);
    const createBusinessType =
      ReverseOrderBillBusinessMapping[data?.businessType || 1];
    if (createBusinessType === CreateBusinessType.分销) {
      const res = await queryShopDetail(data?.shopId);
      if (res.success) {
        setStoreMerchantId(res?.data?.merchantId);
      } else {
        setStoreMerchantId(undefined);
      }
    }
  };

  /***修改退款金额 */
  const handleChangeRefundAmount = (
    record: AfterSaleOrderCreateUpdateDetailRequest,
    index: number,
    changeAmount: number,
  ) => {
    //单价= 退款金额/退货数量保留两位
    const applyNum = formatApplyNumber(record?.applyNum);
    const price = retainNumberFourDecimal(changeAmount / (applyNum || 0));
    const newList = [...dataSource];
    newList[index] = {
      ...newList[index],
      price,
      amount: applyNum === 0 ? 0 : changeAmount,
    };
    setDataSource(newList);
    form.setFieldsValue({
      saleReturnOrderDetailRequests: newList,
    });
  };

  /***
   * @function 选择商品回调
   */
  const onSelectedGoods = useCallback(
    async (list?: BasicGoodsPageSkuDTO[], id?: string) => {
      if (!list?.length || !id) {
        return;
      }

      const newDataSource = await onExchangeGoods(list, id);
      if (newDataSource) {
        // 更新数据源
        setDataSource(newDataSource);

        // 更新表单数据
        form.setFieldValue('saleReturnOrderDetailRequests', newDataSource);
      }
    },
    [form, setDataSource, onExchangeGoods],
  );

  const {
    getColumns,
    getOrderAddBaseInfoConfigs,
    getOrderAddOthersConfigs,
    getAmountConfigs,
  } = useGoodsInfoColumns({
    onSelectGoods,
    form,
    removeGoods,
    dataSource,
    formValues,
    setFormValuesCb,
    addressCascaderRef,
    handleChangeRefundAmount,
    myAndSupplierDistributionRemark,
    handleAfterSaleRemarkAttachment,
    setIsCloudWarehouse,
    onSelectedGoods,
    receiverInfo,
  });

  const onRowDataChange = useCallback(
    async (
      row: AfterSaleOrderCreateUpdateDetailRequest,
      list: AfterSaleOrderCreateUpdateDetailRequest[],
      changed: CommonRecord,
    ) => {
      if ('amount' in changed) {
        const applyNum = row?.applyNum || 0;
        //退款金额
        const price = retainNumberFourDecimal(
          changed?.amount / (applyNum || 0),
        );
        const newAfterSaleDetailGoodsList = list.map((item) => {
          if (item.id === row.id) {
            return {
              ...item,
              price,
              amount:
                applyNum === 0
                  ? 0
                  : retainNumberTwoDecimal(Number(changed?.amount)),
            };
          }
          return item;
        });
        setDataSource(newAfterSaleDetailGoodsList);
        form.setFieldsValue({
          saleReturnOrderDetailRequests: newAfterSaleDetailGoodsList,
        });
      }
      if ('applyNum' in changed) {
        const { applyNum } = row;
        //这里改变之后需要取获取价格

        let newList = list.map((item) => {
          const { isChild } = item;
          if (
            (!isChild && item.id === row.id) ||
            item.id === `${row.id}-copy` ||
            `${item.id}-copy` === row.id
          ) {
            return {
              ...item,
              applyNum: applyNum,
              amount:
                afterSaleType === AfterSalesBusinessType.补发
                  ? 0
                  : retainNumberTwoDecimal(
                      Number(applyNum || 0) * Number(item.price || 0),
                    ),
              refundAmount: retainNumberTwoDecimal(
                Number(applyNum) * Number(item.price),
              ),
              totalAmount: retainNumberTwoDecimal(
                Number(item.salePrice) * Number(applyNum || 0),
              ),
              purchaseAmount: retainNumberTwoDecimal(
                Number(item.purchasePrice) * Number(applyNum || 0),
              ),
            };
          }
          return item;
        });
        if (
          changed?.applyNum &&
          changed?.applyNum >= 0 &&
          !row?.giftFlag &&
          row?.uid &&
          row?.isNeedGetPriceStrategy &&
          (afterSaleType === AfterSalesBusinessType.退货 ||
            afterSaleType === AfterSalesBusinessType.拒收退货) &&
          row?.promotionFlag // 有策略的商品才重新计算价格
        ) {
          const priceData = await setNewStrategyDiscounts([row], newList ?? []);
          newList = getDealAfterPriceGetData(priceData, newList) ?? [];
        }

        setData(newList);
        timer.current = setTimeout(() => {
          editableTableRef?.current?.validateFields?.();
        }, 20);
        return;
      }
    },
    [
      setData,
      afterSaleType,
      setNewStrategyDiscounts,
      getDealAfterPriceGetData,
      form,
    ],
  );

  const onValuesChange = useCallback(
    (v: AfterSaleOrderCreateUpdateDetailRequest) => {
      const dataSource =
        (form.getFieldValue(
          'saleReturnOrderDetailRequests',
        ) as AfterSaleOrderCreateUpdateDetailRequest[]) || [];
      if (!dataSource) {
        return;
      }
      if ('afterSaleType' in v) {
        form.setFieldsValue({
          afterSaleType: v.afterSaleType as AfterSalesBusinessType,
        });
        const dealDataSource = onRestoreDataSource(dataSource);
        let newDataSource: AfterSaleOrderCreateUpdateDetailRequest[] = [];
        if (!dataSource) {
          return;
        }
        switch (v?.afterSaleType) {
          case AfterSalesBusinessType.退货:
          case AfterSalesBusinessType.拒收退货: {
            newDataSource = dealDataSource?.map((item) => {
              return {
                ...item,
                afterSaleType: AfterSalesBusinessType.退货,
                price: item.salePrice,
                amount:
                  retainNumberTwoDecimal(
                    Number(item.applyNum) * Number(item.salePrice),
                  ) || 0,
                refundAmount:
                  retainNumberTwoDecimal(
                    Number(item.applyNum) * Number(item.salePrice),
                  ) || 0,
              };
            });
            break;
          }
          case AfterSalesBusinessType.退款: {
            newDataSource = dealDataSource?.map((item) => {
              return {
                ...item,
                afterSaleType: v?.afterSaleType,
                price: item.salePrice,
                amount:
                  retainNumberTwoDecimal(
                    Number(item.applyNum) * Number(item.salePrice),
                  ) || 0,
                refundAmount:
                  retainNumberTwoDecimal(
                    Number(item.applyNum) * Number(item.salePrice),
                  ) || 0,
              };
            });
            form?.setFieldsValue({
              returnLogisticsName: formValues?.logisticsName
                ? {
                    label: formValues?.logisticsName,
                    value: formValues?.logisticsName,
                  }
                : undefined,
              returnLogisticsNo: formValues?.logisticsNo,
            });
            break;
          }
          case AfterSalesBusinessType.换货: {
            newDataSource = dealDataSource?.flatMap((item) => {
              return [
                {
                  ...item,
                  afterSaleType: AfterSalesBusinessType.退货,
                  price: item.salePrice,
                  amount:
                    retainNumberTwoDecimal(
                      Number(item.applyNum) * Number(item.salePrice),
                    ) || 0,
                  refundAmount:
                    retainNumberTwoDecimal(
                      Number(item.applyNum) * Number(item.salePrice),
                    ) || 0,
                },
                {
                  ...item,
                  id: `${item.id}-copy`,
                  afterSaleType: AfterSalesBusinessType.换货,
                  price: item.salePrice,
                  amount:
                    retainNumberTwoDecimal(
                      Number(item.applyNum) * Number(item.salePrice),
                    ) || 0,
                  refundAmount:
                    retainNumberTwoDecimal(
                      Number(item.applyNum) * Number(item.salePrice),
                    ) || 0,
                },
              ];
            });
            break;
          }
          case AfterSalesBusinessType.补发: {
            newDataSource = dealDataSource?.map((item) => {
              return {
                ...item,
                afterSaleType: v?.afterSaleType,
                refundAmount:
                  retainNumberTwoDecimal(
                    Number(item.applyNum) * Number(item.salePrice),
                  ) || 0,
                amount: 0,
                price: item.salePrice,
              };
            });
            break;
          }
        }

        form?.setFieldsValue({
          saleReturnOrderDetailRequests: newDataSource,
        });
        setDataSource(newDataSource);
        clearOriginalGoods();
        setTimeout(() => {
          editableTableRef?.current?.validateFields?.();
        }, 300);
      }
      if (
        'refundPostAmount' in v ||
        'sellerCompensateAmount' in v ||
        'buyerCompensateAmount' in v
      ) {
        const refundAmount = calculateRefundAmount;
        form.setFieldsValue({
          refoundAmount: retainNumberTwoDecimal(
            refundAmount +
              (Number(v.refundPostAmount) || 0) +
              (Number(sellerCompensateAmount) || 0) -
              (Number(buyerCompensateAmount) || 0),
          ),
        });
      }
    },
    [
      // dataSource,
      form,
      editableTableRef,
      calculateRefundAmount,
      clearOriginalGoods,
      onRestoreDataSource,
      buyerCompensateAmount,
      sellerCompensateAmount,
      formValues?.logisticsId,
      formValues?.logisticsName,
      formValues?.logisticsNo,
    ],
  );

  /***计算退款金额
   * 明细变化重新计算应退金额，其中期货退款
   * 退货、退款：应退金额=各商品（单价*退款数量）之和+退运费金额；
   * 补发： 不参与计算
   * 换货： 应退金额=退运费金额
   */
  // 仅在依赖变化时更新应退金额，不清缓存
  useEffect(() => {
    const currentRefundPostAmount = refundPostAmount
      ? Number(refundPostAmount)
      : 0;
    let refoundAmount = 0;
    if (afterSaleType !== AfterSalesBusinessType.补发) {
      refoundAmount = calculateRefundAmount + currentRefundPostAmount;
    }

    form.setFieldsValue({
      refoundAmount: retainNumberTwoDecimal(
        refoundAmount +
          (Number(sellerCompensateAmount) || 0) -
          (Number(buyerCompensateAmount) || 0),
      ),
    });
  }, [
    calculateRefundAmount,
    form,
    afterSaleType,
    refundPostAmount,
    buyerCompensateAmount,
    sellerCompensateAmount,
  ]);

  // 只在卸载时清缓存，避免中途把缓存清掉
  useEffect(() => {
    return () => {
      clearOriginalGoods();
      timer.current = undefined;
    };
  }, [
    calculateRefundAmount,
    form,
    afterSaleType,
    refundPostAmount,
    clearOriginalGoods,
    sellerCompensateAmount,
    buyerCompensateAmount,
  ]);

  /**
   * 获取明细id
   * 注： 由于退换和补发可以换商品所以其id只是作为联动计算依据并非真实id所以需要重置
   */
  const getSaleOrderDetailId = useCallback(
    (id: string, relatedItemId?: string): string | null => {
      if (relatedItemId) {
        return null;
      }
      if (id?.includes('-copy')) {
        return id.replace('-copy', '');
      }
      return id;
    },
    [],
  );

  /**商品数据格式化 */
  const formatGoodsData = (data: AfterSaleOrderCreateUpdateDetailRequest[]) => {
    return data.map(
      (
        el: AfterSaleOrderCreateUpdateDetailRequest,
      ): Omit<AfterSaleOrderCreateUpdateDetailRequest, 'id'> => {
        const {
          goodsPic,
          goodsId,
          goodsCode,
          goodsName,
          skuId,
          skuCode,
          skuName,
          applyNum,
          amount,
          refundAmount,
          price,
          totalAmount,
          afterSaleType,
          purchasePrice,
          purchaseAmount,
          saleOrderId,
          salePrice,
          combine,
          giftFlag,
          id,
          relatedItemId,
          virtualDelivery,
        } = el;
        return {
          goodsPic,
          goodsId,
          goodsCode,
          goodsName,
          skuId,
          skuCode,
          skuName,
          refundType: afterSaleType,
          applyNum,
          refundAmount,
          price,
          salePrice,
          amount,
          purchasePrice,
          purchaseAmount,
          combine,
          giftFlag,
          virtualDelivery,
          saleOrderDetailId: getSaleOrderDetailId(id, relatedItemId),
          ...(relatedItemId
            ? {
                changeOriginalSaleOrderDetailId: relatedItemId?.includes(
                  '-copy',
                )
                  ? relatedItemId?.replace('-copy', '')
                  : relatedItemId,
              }
            : {}),
        };
      },
    );
  };

  /***表单数据格式化 */
  const formatData = (formData: AfterSaleFormType) => {
    const {
      saleOrderId,
      afterSaleType,
      returnLogisticsName,
      returnLogisticsNo,
      remark,
      refundWarehouseId,
      refundReason,
      deliveryAddress,
      receiverName,
      refundPostAmount,
      // amount,
      receiverMobile,
      supplierDistributionRemark,
      buyerCompensateProjectId,
      buyerCompensateAmount,
      sellerCompensateProjectId,
      sellerCompensateAmount,
    } = formData;
    const [province, city, area, town] = deliveryAddress?.addressId ?? [];
    const addressIdArr = deliveryAddress?.addressId ?? [];
    const lastAddressObj =
      addressIdArr.length > 0
        ? addressIdArr[addressIdArr.length - 1]
        : undefined;
    const lastAddressId =
      lastAddressObj &&
      typeof lastAddressObj === 'object' &&
      'value' in lastAddressObj
        ? (lastAddressObj as { value: string | number }).value
        : lastAddressObj;
    return {
      saleOrderId,
      afterSaleType,
      returnLogisticsName: returnLogisticsName?.label || '',
      returnLogisticsNo,
      refundReason: refundReason?.key || '',
      refundWarehouseId,
      lastAddressId,
      province: province?.label,
      city: city?.label,
      area: area?.label,
      town: town?.label,
      receiverName,
      receiverMobile,
      oaid: formValues?.oaid,
      receiverInfoExtJson: formValues?.receiverInfoExtJson,
      saleOrderDetailRequestList: formatGoodsData(dataSource),
      receiverAddress: deliveryAddress?.receiverAddress,
      refundPostAmount: Number(refundPostAmount) || 0,
      remark: remark?.afterSaleAttachment?.remark,
      attachmentList: remark?.afterSaleAttachment?.attachmentUrlList,
      buyerCompensateProjectId:
        buyerCompensateProjectId &&
        (afterSaleType === AfterSalesBusinessType.退货 ||
          afterSaleType === AfterSalesBusinessType.拒收退货)
          ? (buyerCompensateProjectId as unknown as IOption)?.value
          : undefined,
      buyerCompensateAmount:
        afterSaleType === AfterSalesBusinessType.退货 ||
        afterSaleType === AfterSalesBusinessType.拒收退货
          ? buyerCompensateAmount
          : undefined,
      sellerCompensateProjectId:
        sellerCompensateProjectId &&
        afterSaleType === AfterSalesBusinessType.退款
          ? (sellerCompensateProjectId as unknown as IOption)?.value
          : undefined,
      sellerCompensateAmount:
        afterSaleType === AfterSalesBusinessType.退款
          ? sellerCompensateAmount
          : undefined,
      supplierDistributionRemark:
        supplierDistributionRemark?.afterSaleAttachment?.remark || '',
      supplierDistributionAttachmentList:
        supplierDistributionRemark?.afterSaleAttachment?.attachmentUrlList ||
        [],
    };
  };

  /***提交表单*/
  const handleSave = async (flag?: string) => {
    const res = await form.validateFields();
    const tableRes = await editableTableRef?.current?.validateFields();

    if (tableRes) {
      const data = formatData(res);
      if (Number(res?.refoundAmount) < 0) {
        msgWarn('应退金额不能小于0');
        return;
      }

      const resData = await createAfterSaleOrder({
        ...data,
        ...(flag ? { [flag]: true } : {}),
        saveAfterAutoConfirm,
      });

      if (resData.success) {
        if (autoNext) {
          form.resetFields();
          setData([]);
        } else {
          closeAndRefreshPrevTab();
        }
      }
    }
  };

  /**智能识别 */
  const handleAddressRecognitionEcho = useCallback(
    (obj: AddressRecognitionData) => {
      const { name, phone, tel, lastNode, detailAddress } = obj;
      form?.setFieldValue('receiverName', name);
      form?.setFieldValue('receiverMobile', phone);
      form?.setFieldValue(
        ['deliveryAddress', 'receiverAddress'] as unknown as [string, number],
        detailAddress,
      );
      if (lastNode) {
        form?.setFieldValue(
          ['deliveryAddress', 'addressId'] as unknown as [string, number],
          [lastNode],
        );
        addressCascaderRef?.current?.onManualTriggerEcho([lastNode]);
      }
    },
    [form],
  );
  const getCloudWarehouseList = useCallback(
    async (selectedItem?: SaleOrderItem) => {
      const { id, warehouseId, warehouseName, qiMenSupplierFlag, ...rest } =
        selectedItem || {};
      const res = await getWarehouseSelect({
        permission: false,
      });
      let isCloudWarehouse = false;
      if (res.success && res.data && Array.isArray(res.data.tableList)) {
        const warehouseInfo = res.data.tableList.find(
          (el) => el.value === warehouseId,
        );
        if (warehouseInfo?.cloudWarehouseDockingId) {
          isCloudWarehouse = true;
        }
      }
      if (qiMenSupplierFlag || isCloudWarehouse) {
        setIsCloudWarehouse?.(true);
      }

      form?.setFieldsValue({
        saleOrderId: id,
        //注意这里是从订单哪里选择了一个订单做售后单，这个售后类型只是默认值
        afterSaleType: AfterSalesBusinessType.退货,
        refundWarehouseId: warehouseId,
        refundWarehouseName: warehouseName,
        ...rest,
      });

      onSelectGoods(
        (
          tabSearch?.selectGoods as AfterSaleOrderCreateUpdateDetailRequest[]
        )?.map((el) => ({
          ...el,
          billId: id,
        })),
      );

      setFormValuesCb({
        saleOrderId: id,
        afterSaleType: AfterSalesBusinessType.退货,
        ...selectedItem,
      });
      if ('requestIdleCallback' in window) {
        requestIdleCallback(() => {
          setInitLoading(false);
          clearTabSearch();
        });
      } else {
        setTimeout(() => {
          setInitLoading(false);
          clearTabSearch();
        }, 0);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tabSearch],
  );
  useLayoutEffect(() => {
    if (tabSearch) {
      setInitLoading(true);
      const selectedItem = tabSearch?.selectSaleOrder?.[0] as
        | SaleOrderItem
        | undefined;
      void getCloudWarehouseList(selectedItem);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabSearch]);

  const createBusinessType = useMemo(
    () => ReverseOrderBillBusinessMapping[formValues?.businessType || 1],
    [formValues?.businessType],
  );
  return {
    form,
    createBusinessType,
    onRowDataChange,
    saleOrderId,
    dataSource,
    onSelectGoods,
    columns: getColumns(),
    getOrderAddBaseInfoConfigs,
    getOrderAddOthersConfigs,
    onValuesChange,
    afterSaleType,
    handleSave,
    editableTableRef,
    formValues,
    setSaveAfterAutoConfirm,
    saveAfterAutoConfirm,
    selectedKeys,
    setSelectedKeys,
    autoNext,
    removeGoods,
    setAutoNext,
    submitLoading,
    initLoading,
    handleAddressRecognitionEcho,
    getAmountConfigs,
    myAndSupplierDistributionRemark,
    isCloudWarehouse,
    onSelectedGoods,
    exchangeLoading,
    receiverInfo,
    returnLogisticsNo,
  };
};
