import { Form, msgSuccess, msgWarn, type EditableTableRef } from '@slt/base-ui';
import { useCallback, useRef, useState } from 'react';
import { cloneDeep, isNil } from 'lodash-es';

import { useMutation } from '@slt/net-query';
import {
  basicQueryDistributionGoodsListSkuMultiplePrice,
  supplierPriceBookCreate,
  supplierPriceBookUpdateFormula,
  type BasicGoodsPageSkuDTO,
  type SupplierPriceBookVO,
} from '@slt/services';

import {
  SingleOrBatchModifyType,
  priceTypeOptions,
  type AddSpecialPriceProps,
} from '../../type';
import { useEditableTableValidatorRules } from '@slt/biz-ui';

type FormValues = {
  /** 供应商 */
  supplierIdList: string[];
  /** 商品信息 */
  goodsList?: SupplierPriceBookVO[];
};

export const mergeGoodsWithPriceData = (
  goodsList: SupplierPriceBookVO[],
  priceData: SupplierPriceBookVO[],
  idFliedName: string,
  fieldMapping: Record<string, string> = {},
) => {
  const priceDataMap = priceData.reduce((map, item) => {
    const mappedItem = {};

    Object.keys(item).forEach((key) => {
      if (!(key in fieldMapping)) {
        mappedItem[key] = item[key];
      }
    });

    Object.keys(fieldMapping).forEach((sourceKey) => {
      if (sourceKey in item) {
        mappedItem[fieldMapping[sourceKey]] = item[sourceKey];
      }
    });

    map[item.id] = mappedItem;
    return map;
  }, {});

  return goodsList.map((goodsItem) => {
    const matchingPriceData = priceDataMap[goodsItem[idFliedName]];
    if (matchingPriceData) {
      return {
        ...goodsItem,
        ...matchingPriceData,
        id: goodsItem.id,
      };
    }

    return goodsItem;
  });
};

export const useAddSpecialPrice = (props: AddSpecialPriceProps) => {
  const {
    tableRef,
    isEdit = false,
    sceneType = 'single',
    record,
    ...rest
  } = props;
  const [visible, setVisible] = useState(false);
  const [dataSource, setDataSource] = useState<SupplierPriceBookVO[]>([]);
  const [form] = Form.useForm<FormValues>();

  const editableTableRef = useRef<EditableTableRef>(null);

  /**批量修改指定折前单价时，当前选择的价格类型 */
  const [currentBatchBasicPrice, setCurrentBatchBasicPrice] =
    useState<string>('');

  const { mutate: addSupplierPrice } = useMutation(supplierPriceBookCreate);

  const { mutate: goodsListSkuMultiplePricMutate } = useMutation(
    basicQueryDistributionGoodsListSkuMultiplePrice,
  );

  const { mutate: mutateSupplierPriceBookUpdateFormula } = useMutation(
    supplierPriceBookUpdateFormula,
  );

  const { rules } = useEditableTableValidatorRules({
    emptyMsg: '请至少添加一个商品',
    editableTableRef,
  });

  const setGoodsListFieldsValue = useCallback(
    (list: SupplierPriceBookVO[]) => {
      form.setFieldsValue({
        goodsList: list,
      });
    },
    [form],
  );

  const fetchAndMergeGoodsPriceData = useCallback(
    async (goodsList: any[], ids: string, idFliedName: string = 'skuId') => {
      const res = await goodsListSkuMultiplePricMutate({ ids });
      const dataSource = mergeGoodsWithPriceData(
        goodsList,
        res.data,
        idFliedName,
      );

      setDataSource(dataSource);
      setGoodsListFieldsValue(dataSource);
    },
    [goodsListSkuMultiplePricMutate, setGoodsListFieldsValue],
  );

  const showModal = useCallback(() => {
    if (isEdit) {
      if (sceneType !== 'batch') {
        fetchAndMergeGoodsPriceData([record], record?.skuId);
      } else {
        const selectRows = tableRef?.current?.getSelectedRows()?.selectedRows;
        if (!selectRows?.length) {
          msgWarn('请先勾选数据');
          return;
        }

        fetchAndMergeGoodsPriceData(
          selectRows,
          selectRows?.map((val) => val.skuId)?.join(','),
        );
      }
    }

    setVisible(true);
  }, [fetchAndMergeGoodsPriceData, isEdit, record, sceneType, tableRef]);

  const handleCancel = useCallback(() => {
    setVisible(false);
    form.resetFields();
    setDataSource([]);
    setCurrentBatchBasicPrice('');
  }, [form]);

  const onReload = useCallback(() => {
    tableRef.current?.reload();
  }, [tableRef]);

  const handleBatchModify = useCallback(
    (key: string, val: number | undefined) => {
      if (!isNil(val)) {
        const newList = dataSource.map((item) => ({ ...item, [key]: val }));
        setDataSource(newList);
        setGoodsListFieldsValue(newList);
        setTimeout(() => {
          editableTableRef?.current?.validateFields();
        }, 0);
      }
    },
    [dataSource, setGoodsListFieldsValue],
  );

  const handleChangePrice = useCallback(
    (data: SupplierPriceBookVO[], basicPriceType?: number) => {
      if (basicPriceType) {
        setCurrentBatchBasicPrice(() => {
          return priceTypeOptions.find((item) => item.value === basicPriceType)
            ?.label;
        });
      }
      if (data.length) {
        let newList = [...data];
        const invalidList = newList.filter(
          (item) => item.prePrice === undefined || item.prePrice < 0,
        );
        const validList = newList.filter(
          (item) => item.prePrice !== undefined && item.prePrice >= 0,
        );

        invalidList.sort((a, b) => {
          if (a?.goodsNo < b?.goodsNo) {
            return -1;
          }
          if (a?.goodsNo > b?.goodsNo) {
            return 1;
          }
          return 0;
        });

        newList = [...invalidList, ...validList];

        setDataSource(() => newList.map((val) => ({ ...val, batch: true })));
        setGoodsListFieldsValue(newList);
      }

      setTimeout(() => {
        void editableTableRef?.current?.validateFields();
      }, 0);
    },
    [setGoodsListFieldsValue],
  );

  const onSelectedGoods = useCallback(
    (list: BasicGoodsPageSkuDTO[]) => {
      const listIdMap = new Map(list?.map((item) => [item.id, item]) || []);

      const updatedDataSource =
        dataSource?.filter((item) => listIdMap.has(item.id)) || [];

      const existingIds = new Set(dataSource?.map((item) => item.id) || []);
      const filteredList = list
        ?.filter((item) => {
          return !existingIds.has(item.id);
        })
        ?.map((item) => {
          return {
            ...item,
            discount: 1,
          };
        });
      const newList = [
        ...updatedDataSource,
        ...filteredList,
      ] as SupplierPriceBookVO[];

      fetchAndMergeGoodsPriceData(
        newList,
        newList.map((val) => val.id)?.join(','),
        'id',
      );
    },
    [dataSource, fetchAndMergeGoodsPriceData],
  );

  const onDelete = useCallback(
    (index: number) => {
      const newList = cloneDeep(dataSource);
      newList.splice(index, 1);
      setDataSource(newList);
      setGoodsListFieldsValue(newList);
    },
    [dataSource, setGoodsListFieldsValue],
  );

  const onRowDataChange = useCallback(
    (list: SupplierPriceBookVO[]) => {
      setDataSource(list);
      setGoodsListFieldsValue(list);
    },
    [setGoodsListFieldsValue],
  );

  const handleOk = useCallback(() => {
    form
      .validateFields()
      .then(async (values) => {
        if (!dataSource?.length) {
          msgWarn('请先添加商品');
          return;
        }

        const { supplierIdList } = values;
        const skuItemList = dataSource?.map((item) => {
          const { id, goodsId, prePrice, discount } = item;
          return {
            spuId: goodsId || '',
            skuId: id || '',
            prePrice,
            discount,
          };
        });
        const params = !isEdit
          ? {
              supplierIdList,
              skuItemList,
            }
          : dataSource?.map((item) => {
              const { id, discount, prePrice } = item;
              return {
                id,
                prePrice,
                discount,
                updateType:
                  sceneType === 'batch'
                    ? SingleOrBatchModifyType.批量编辑修改
                    : SingleOrBatchModifyType.单个编辑修改,
              };
            });

        const res = isEdit
          ? await mutateSupplierPriceBookUpdateFormula(params)
          : await addSupplierPrice(params);
        if (res.success) {
          msgSuccess(isEdit ? '修改成功' : '新增成功');
          onReload();
          handleCancel();
        }
      })
      .catch((err) => {
        //
      });
  }, [
    form,
    dataSource,
    isEdit,
    mutateSupplierPriceBookUpdateFormula,
    addSupplierPrice,
    sceneType,
    onReload,
    handleCancel,
  ]);

  return {
    form,
    visible,
    dataSource,
    rules,
    showModal,
    handleOk,
    handleCancel,
    onDelete,
    onRowDataChange,
    onSelectedGoods,
    handleBatchModify,
    handleChangePrice,
    currentBatchBasicPrice,
    editableTableRef,
    ...rest,
  };
};
