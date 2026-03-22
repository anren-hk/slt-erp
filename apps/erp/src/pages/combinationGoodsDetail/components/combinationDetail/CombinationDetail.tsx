import { AddGoodsSkuModal, GoodsSkuDistributionType } from '@/components/biz';
import {
  ColumnWidth,
  EditableTable,
  Flex,
  Form,
  LinkButton,
  message,
  Partition,
  Modal,
  Condition,
  usePageContext,
} from '@slt/base-ui';
import {
  toNumber,
  retainNumberTwoDecimal,
  retainNumberFourDecimal,
  retainNumberSixDecimal,
} from '@slt/base-utils';
import { EnableGoodsEnum, calculateApportionmentRatio } from '@slt/utils';
import dayjs from 'dayjs';
import { add, divide, isNil } from 'lodash-es';
import { useCallback, useState, useRef, useEffect, useMemo } from 'react';
import { useCombinationDetailColumns } from './useCombinationDetailColumns';
import { PriceType } from '../keyInfo/PriceInput';
import { PriceTypeEnum, type CombinationGoodsDTO } from '../../types';
import type {
  CombinationDetailProps,
  CombinationGoodsFormData,
  CombinationDetailItem,
} from '../../types';
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';

type Props = CombinationDetailProps & {
  value?: CombinationGoodsDTO[];
  onChange?: (value: CombinationGoodsDTO[]) => void;
  handleFormValuesChange: (
    change: Partial<CombinationGoodsFormData>,
  ) => Promise<CombinationDetailItem[]>;
  isEditMode: boolean;
};

export const CombinationDetail = (props: Props) => {
  const {
    value,
    editableTableRef,
    isViewMode,
    isEditMode,
    distributionType,
    onChange,
    handleFormValuesChange,
  } = props;
  const { id: pageId } = usePageContext();
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);

  const { batchSetRevealWhileEditing } = useCostAuthContext();

  const form = Form.useFormInstance<CombinationGoodsFormData>();
  // 从表单中获取priceType，如果没有则设置默认值
  const { priceType: priceTypeFormValue } = form.getFieldsValue();
  const priceType = priceTypeFormValue || PriceTypeEnum.UNIT_PRICE;
  const isDistribution = useMemo(
    () => distributionType === '2',
    [distributionType],
  );
  // 上一轮明细供应商快照，用于识别用户手动追加项
  const prevDetailSuppliersRef = useRef<
    { id: string | number; name: string }[]
  >([]);

  useEffect(() => {
    if (!isEditMode) {
      return;
    }
    if (!value?.length) {
      return;
    }
    if (prevDetailSuppliersRef.current?.length) {
      return;
    }

    const supplierMap = new Map<
      string,
      { id: string | number; name: string }
    >();
    value.forEach((item) => {
      item?.skuSupplierInfoList?.forEach((supplier) => {
        if (supplier.supplierId && supplier.supplierName) {
          supplierMap.set(supplier.supplierId, {
            id: supplier.supplierId,
            name: supplier.supplierName,
          });
        }
      });
    });

    prevDetailSuppliersRef.current = Array.from(supplierMap.values()).map(
      (s) => ({
        id: s.id,
        name: s.name,
      }),
    );
  }, [isEditMode, value, distributionType]);

  const reconcileSuppliers = (
    previousCombo: { value: string | number; label: string }[] = [],
    previousDetail: { id: string | number; name: string }[] = [],
    newDetail: { id: string | number; name: string }[] = [],
  ) => {
    const prevComboMap = new Map<
      string,
      { value: string | number; label: string }
    >();
    previousCombo.forEach((s) => prevComboMap.set(String(s.value), s));

    const prevDetailSet = new Set<string>(
      previousDetail.map((d) => String(d.id)),
    );
    const newDetailMap = new Map<
      string,
      { id: string | number; name: string }
    >();
    newDetail.forEach((d) => newDetailMap.set(String(d.id), d));

    // 用户手动追加集合 = 上次组合 − 上次明细
    const manualAdded = new Map<
      string,
      { value: string | number; label: string }
    >();
    previousCombo.forEach((s) => {
      const key = String(s.value);
      if (!prevDetailSet.has(key)) {
        manualAdded.set(key, s);
      }
    });

    // 新组合 = 用户手动追加新明细取并集
    const result = new Map<string, { value: string | number; label: string }>();
    manualAdded.forEach((s, key) => result.set(key, s));
    newDetailMap.forEach((d, key) => {
      const existed = prevComboMap.get(key);
      result.set(key, existed ?? { value: d.id, label: d.name });
    });

    return Array.from(result.values());
  };

  // 更新供应商列表（取所有非赠品商品的供应商并集），本质上组合品的供应商应该是明细供应商的超集
  const updateSupplierList = useCallback(
    (dataSource: CombinationGoodsDTO[] = []) => {
      // 收集所有明细供应商
      const supplierMap = new Map<string, { id: string; name: string }>();
      dataSource.forEach((item) => {
        item?.skuSupplierInfoList?.forEach((supplier) => {
          if (supplier.supplierId && supplier.supplierName) {
            supplierMap.set(supplier.supplierId, {
              id: supplier.supplierId,
              name: supplier.supplierName,
            });
          }
        });
      });

      // 计算当前明细供应商列表
      const newDetailList = Array.from(supplierMap.values()).map((s) => ({
        id: s.id,
        name: s.name,
      }));

      // 获取上一轮组合与上一轮明细
      const { supplierList } = form.getFieldsValue();
      const previousCombo = supplierList || [];
      const previousDetail = prevDetailSuppliersRef.current || [];

      // 根据超集策略得到新的组合供应商
      const nextSupplierList = reconcileSuppliers(
        previousCombo,
        previousDetail,
        newDetailList,
      );

      // 更新表单中的供应商列表
      form.setFieldValue('supplierList', nextSupplierList);

      // 更新上一轮明细快照
      prevDetailSuppliersRef.current = newDetailList;
    },
    [form, distributionType],
  );

  // 提取检测为空状态的方法
  const getEmptyStatus = (
    dataSourceOrigin: CombinationGoodsDTO[],
    dataSource: CombinationGoodsDTO[],
    isDistribution: boolean,
  ) => {
    const targetSource = isDistribution ? dataSource : dataSourceOrigin;

    return {
      isDetailPriceEmpty: dataSourceOrigin.every((el) => isNil(el.price)),
      isDetailReferenceCostEmpty: targetSource.every((el) =>
        isNil(el.referenceCost),
      ),
      isWeightEmpty: dataSourceOrigin.every((el) => isNil(el.weight)),
      isStandardPriceEmpty: targetSource.every((el) => isNil(el.standardPrice)),
    };
  };

  // 更新标准售价和基本信息中的定价、固定成本价
  const updateStandardPrice = useCallback(
    (dataSourceOrigin: CombinationGoodsDTO[]) => {
      const dataSource = dataSourceOrigin.filter((el) => !el.gift);
      //如果原来的明细固定成本价和定价都是空的，那么更新的值就应该时空而不是0
      const {
        isDetailPriceEmpty,
        isDetailReferenceCostEmpty,
        isWeightEmpty,
        isStandardPriceEmpty,
      } = getEmptyStatus(dataSourceOrigin, dataSource, isDistribution);
      const totalAmount = isDetailPriceEmpty
        ? undefined
        : dataSourceOrigin.reduce((sum, item) => {
            return add(
              sum,
              Number(item.price || 0) * Number(item?.goodsNum || 1),
            );
          }, 0);

      // 计算明细中定价和固定成本价的总和
      const totalAmountPrice = dataSource.reduce((sum, item) => {
        return add(sum, toNumber(item.amount) ?? 0);
      }, 0);

      const totalReferenceCost = isDetailReferenceCostEmpty
        ? undefined
        : (isDistribution ? dataSource : dataSourceOrigin).reduce(
            (sum, item) => {
              return add(
                sum,
                Number(item?.referenceCost || 0) * Number(item?.goodsNum || 1),
              );
            },
            0,
          );

      //计算明细中的重量之和 = （数量*明细weight）
      const totalWeight = dataSourceOrigin.reduce((sum, item) => {
        return add(
          sum,
          Number(item?.weight || 0) * Number(item?.goodsNum ?? 1),
        );
      }, 0);
      //计算标准售价
      const totalStandardPrice = dataSource?.reduce((sum, item) => {
        return add(
          sum,
          Number(item?.standardPrice || 0) * Number(item?.goodsNum ?? 1),
        );
      }, 0);
      const fields = form.getFieldsValue();
      const keyInfoPrice = fields.price as
        | { priceType?: PriceType }
        | undefined;
      const keyInfoReferenceCost = fields.referenceCost as
        | { priceType?: PriceType }
        | undefined;

      if (keyInfoPrice?.priceType !== PriceType.MANUAL) {
        form?.setFieldValue('price', {
          priceType: PriceType.AUTO,
          value: isDetailPriceEmpty
            ? undefined
            : retainNumberTwoDecimal(totalAmount ?? 0),
        });
      }
      if (keyInfoReferenceCost?.priceType !== PriceType.MANUAL) {
        form?.setFieldValue('referenceCost', {
          priceType: PriceType.AUTO,
          value: isDetailReferenceCostEmpty
            ? undefined
            : retainNumberFourDecimal(totalReferenceCost ?? 0),
        });
      }

      // 获取当前价格信息
      const { priceInfo } = form.getFieldsValue() || [{}];
      const currentPriceInfo = priceInfo || [{}];
      // 创建新的价格信息数组，确保第一个元素存在
      const updatedPriceInfo = [...currentPriceInfo];
      if (!updatedPriceInfo[0]) {
        updatedPriceInfo[0] = {};
      }

      const newSaleInfo = {
        ...updatedPriceInfo[0],
        ...(dataSourceOrigin?.length !== 0 &&
        currentPriceInfo[0]?.standardPrice?.type !== PriceType.MANUAL
          ? {
              standardPrice: {
                type: PriceType.AUTO,
                value: isStandardPriceEmpty
                  ? undefined
                  : retainNumberTwoDecimal(totalStandardPrice ?? 0),
              },
            }
          : {}),
        ...(currentPriceInfo[0]?.weight?.type !== PriceType.MANUAL &&
        dataSourceOrigin?.length !== 0
          ? {
              weight: {
                type: PriceType.AUTO,
                value: isWeightEmpty
                  ? undefined
                  : retainNumberSixDecimal(totalWeight ?? 0),
              },
            }
          : {}),
      };

      updatedPriceInfo[0] = newSaleInfo;
      // 更新表单中的价格信息
      form.setFieldValue('priceInfo', updatedPriceInfo);
    },
    [form, isDistribution],
  );

  /**
   * 处理成本价权限控制
   * 根据明细价格类型进行区分控制处理
   */
  const handleCostAuthControl = useCallback(
    (priceTypeParam: PriceTypeEnum, dataSource: CombinationGoodsDTO[] = []) => {
      if (
        [PriceTypeEnum.REFERENCE_COST, PriceTypeEnum.PURCHASE_PRICE].includes(
          priceTypeParam,
        )
      ) {
        batchSetRevealWhileEditing(dataSource ?? [], 'tempId', false);
      } else {
        batchSetRevealWhileEditing(dataSource ?? [], 'tempId', true);
      }
    },
    [batchSetRevealWhileEditing],
  );

  // 处理价格类型变更
  const handlePriceTypeChange = useCallback(
    async (newPriceType: PriceTypeEnum) => {
      // 将priceType存储在表单中，确保保存时能获取到最新值
      form.setFieldValue('priceType', newPriceType);
      const resUpdateData = await handleFormValuesChange?.({
        priceType: newPriceType,
      });

      const updateNewestValue = resUpdateData?.length ? resUpdateData : value;

      handleCostAuthControl(
        newPriceType,
        updateNewestValue as CombinationGoodsDTO[],
      );

      // 根据新的价格类型更新所有商品的对应价
      if (updateNewestValue && updateNewestValue.length > 0) {
        const updatedValue = updateNewestValue.map((item) => {
          const newUnitPrice = item[newPriceType];
          const newAmount = item.goodsNum
            ? retainNumberTwoDecimal(item.goodsNum * Number(newUnitPrice || 0))
            : undefined;

          return {
            ...item,
            unitPrice: item?.gift ? undefined : newUnitPrice,
            amount: item?.gift ? undefined : newAmount,
          };
        });

        // 重新计算分摊比例 - 使用取尾差算法
        const totalAmount = updatedValue.reduce((sum, item) => {
          return add(sum, toNumber(item.amount) ?? 0);
        }, 0);

        // 使用取尾差算法计算分摊比例
        const apportionmentResult = calculateApportionmentRatio(
          updatedValue.map((item) => ({
            ...item,
            amount: toNumber(item.amount) ?? 0,
            gift: Boolean(item.gift),
          })),
          totalAmount,
        );

        // 将结果转换回原始格式
        const finalValue =
          apportionmentResult?.map((result, index) => ({
            ...updatedValue[index],
            apportionmentRatio: result.apportionmentRatio,
          })) ?? [];

        onChange?.(finalValue);
        // 更新标准售价
        updateStandardPrice(finalValue);
      }
    },
    [
      form,
      handleFormValuesChange,
      value,
      handleCostAuthControl,
      onChange,
      updateStandardPrice,
    ],
  );

  const { columns } = useCombinationDetailColumns({
    isViewMode,
    distributionType,
    priceType,
    onPriceTypeChange: handlePriceTypeChange,
  });

  const dealSelectGoods = (values: CombinationGoodsDTO[]) => {
    const tableValuesTotalAmount =
      value?.reduce((sum, item) => {
        return add(sum, toNumber(item.amount) ?? 0);
      }, 0) ?? 0;
    const selectedTotalAmount = values.reduce((sum, item) => {
      const selectedPrice = item[priceType] || 0;
      return add(sum, toNumber(selectedPrice) ?? 0);
    }, 0);

    const totalAmount = add(tableValuesTotalAmount, selectedTotalAmount);
    const newValues = values.map((item, index) => {
      const { id, goodsId, ...rest } = item;
      const selectedPrice = item[priceType];
      return {
        ...item,
        gift: false,
        goodsNum: 1,
        tempId: dayjs().valueOf() + index,
        sourceSpuId: goodsId,
        sourceSkuId: item.id,
        unitPrice: toNumber(selectedPrice),
        amount: toNumber(selectedPrice),
        apportionmentRatio:
          totalAmount && selectedPrice
            ? toNumber(
                (
                  divide(toNumber(selectedPrice) ?? 0, totalAmount) * 100
                ).toFixed(2),
              )
            : undefined,
      };
    });
    const newTableValue = value?.map((item) => {
      return {
        ...item,
        apportionmentRatio:
          totalAmount && !item.gift && item.amount
            ? toNumber(
                (divide(toNumber(item.amount) ?? 0, totalAmount) * 100).toFixed(
                  2,
                ),
              )
            : undefined,
      };
    });

    const newValue = [...(newTableValue || []), ...newValues];

    const apportionmentResult = calculateApportionmentRatio(
      newValue.map((item) => ({
        ...item,
        amount: toNumber(item.amount) ?? 0,
        gift: Boolean(item.gift),
      })),
      totalAmount,
    );

    // 将结果转换回原始格式
    const finalValue =
      apportionmentResult?.map((result, index) => ({
        ...newValue[index],
        apportionmentRatio: result.apportionmentRatio,
      })) ?? [];
    form.setFieldValue('goodsCombinationList', finalValue);
    handleCostAuthControl(priceType, finalValue);
    // 更新标准售价
    updateStandardPrice(finalValue);
    updateSupplierList(finalValue);
  };

  const handleSelectedGoods = (selectDataSource: CombinationGoodsDTO[]) => {
    // 检查selectDataSource中的id是否已经存在value中了，如果已经存在则不添加进去自动过滤并提示
    const existIds =
      value?.map((item) =>
        isEditMode ? item.sourceSkuId || item.id : item.id,
      ) ?? [];

    const duplicateGoods = selectDataSource.filter((item) =>
      existIds.includes(item.id),
    );
    let values = selectDataSource;
    if (duplicateGoods.length > 0) {
      const duplicateNames = duplicateGoods
        .map((item) => item.goodsSkuNo || item.goodsSkuName)
        .filter(Boolean)
        .join('、');

      Modal.confirm({
        title: '提示',
        content: `${duplicateNames}已存在，是否继续添加？`,
        okText: '过滤重复数据',
        cancelText: '继续添加',
        onOk() {
          values = selectDataSource.filter(
            (item) => !existIds.includes(item.id),
          );
          dealSelectGoods(values);
        },
        onCancel() {
          dealSelectGoods(selectDataSource);
        },
      });
    } else {
      dealSelectGoods(selectDataSource);
    }
  };

  const handleSave = useCallback(
    (
      record: CombinationGoodsDTO | undefined,
      dataSource: CombinationGoodsDTO[] | undefined,
      changed: CombinationGoodsDTO | undefined,
    ) => {
      if (changed) {
        let newDataSource = dataSource || [];
        Object.keys(changed).forEach((key) => {
          if (key === 'unitPrice') {
            newDataSource = newDataSource.map((item) => {
              if (item.tempId === record?.tempId) {
                const unitPriceValue = toNumber(changed.unitPrice) ?? 0;
                const newAmount = item.goodsNum
                  ? retainNumberTwoDecimal(item.goodsNum * unitPriceValue)
                  : undefined;
                return {
                  ...item,
                  amount: newAmount,
                };
              } else {
                return item;
              }
            });
          } else if (key === 'amount') {
            newDataSource = newDataSource.map((item) => {
              if (item.tempId === record?.tempId) {
                const amountValue = toNumber(item.amount) ?? 0;
                const goodsNumValue = toNumber(item.goodsNum) ?? 0;
                return {
                  ...item,
                  unitPrice: goodsNumValue
                    ? (amountValue / goodsNumValue).toFixed(4)
                    : undefined,
                };
              } else {
                return item;
              }
            });
          } else if (key === 'gift') {
            newDataSource = newDataSource.map((item) => {
              if (item.tempId === record?.tempId) {
                return {
                  ...item,
                  apportionmentRatio: undefined,
                  amount: undefined,
                  unitPrice: undefined,
                };
              } else {
                return item;
              }
            });
          } else if (key === 'goodsNum') {
            newDataSource = newDataSource.map((item) => {
              if (item.tempId === record?.tempId) {
                const goodsNumValue = toNumber(changed.goodsNum) ?? 0;
                const unitPriceValue = toNumber(item.unitPrice) ?? 0;
                return {
                  ...item,
                  amount:
                    goodsNumValue && unitPriceValue !== undefined
                      ? retainNumberTwoDecimal(goodsNumValue * unitPriceValue)
                      : undefined,
                };
              } else {
                return item;
              }
            });
          }

          if (key !== 'apportionmentRatio') {
            let totalAmount = 0;
            newDataSource.forEach((item) => {
              totalAmount += toNumber(item.amount) ?? 0;
            });

            newDataSource = newDataSource.map((item) => {
              return {
                ...item,
                apportionmentRatio: (() => {
                  if (!item.gift && totalAmount && item.amount) {
                    return (
                      Math.floor(
                        ((toNumber(item.amount) ?? 0) / totalAmount) *
                          100 *
                          100,
                      ) / 100
                    );
                  }
                  if (item.gift) {
                    return 0;
                  }
                  return undefined;
                })(),
              };
            });

            const apportionmentResult = calculateApportionmentRatio(
              newDataSource.map((item) => ({
                ...item,
                amount: toNumber(item.amount) ?? 0,
                gift: Boolean(item.gift),
              })),
              totalAmount,
            );

            // 将结果转换回原始格式
            newDataSource =
              apportionmentResult?.map((result, index) => ({
                ...newDataSource[index],
                apportionmentRatio: result.apportionmentRatio,
              })) ?? [];
          }

          onChange?.(newDataSource);
          // 更新标准售价
          updateStandardPrice(newDataSource);
          updateSupplierList(newDataSource);
        });
      } else {
        onChange?.(dataSource || []);
      }
    },
    [onChange, updateStandardPrice, updateSupplierList],
  );

  const handleDelete = useCallback(() => {
    if (!selectedKeys.length) {
      message.warning('请先选择数据');
      return;
    }

    const newList = value?.filter(
      (item) => !selectedKeys.includes(item.tempId),
    );
    onChange?.(newList ?? []);
    updateStandardPrice(newList ?? []);
    updateSupplierList(newList ?? []);
  }, [selectedKeys, value, onChange, updateStandardPrice, updateSupplierList]);

  return (
    <Partition
      title="组合明细"
      id={`combinationDetail-${pageId}`}
      className="flex-1"
    >
      <Flex vertical>
        <AddGoodsSkuModal
          title="商品选择"
          tableId="1732784572320"
          selectionType="checkbox"
          hideColumnKeys={['price', 'goodsTypeName']}
          trigger={(onClick) => {
            return (
              <Condition visible={!isViewMode}>
                <Flex gap={12}>
                  <LinkButton sceneType="add" onClick={onClick}>
                    添加商品
                  </LinkButton>
                  <LinkButton sceneType="delete" onClick={handleDelete}>
                    删除商品
                  </LinkButton>
                </Flex>
              </Condition>
            );
          }}
          extraParams={{
            enable: EnableGoodsEnum.启用,
            availability: distributionType === '1' ? undefined : [1],
            ...(distributionType === '1' ? {} : { sign: 1 }),
          }}
          onOk={handleSelectedGoods}
          distributionTypes={
            distributionType === '1'
              ? [GoodsSkuDistributionType['商品']]
              : [GoodsSkuDistributionType['分销']]
          }
          initialDistributionType={
            distributionType === '1'
              ? GoodsSkuDistributionType['商品']
              : GoodsSkuDistributionType['分销']
          }
        />
        <EditableTable
          columnsSetting
          resizableHeader
          showIndex
          rowKey="tempId"
          id={`${distributionType}_1735523347888`}
          rowSelection={{
            type: 'checkbox',
            columnWidth: ColumnWidth.Checkbox,
            selectedRowKeys: selectedKeys,
            onChange: (selectedRowKeys) => {
              setSelectedKeys(selectedRowKeys as string[]);
            },
          }}
          dataSource={value}
          columns={columns}
          pagination={false}
          handleSave={handleSave}
          ref={editableTableRef}
          scroll={{ y: 200 }}
        />
      </Flex>
    </Partition>
  );
};
