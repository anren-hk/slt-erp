import { useMaterialEnums } from '@/pages/goodsStoreInfo/hooks/useMaterialEnums';

import {
  Form,
  InputNumber,
  Modal,
  msgInfo,
  msgSuccess,
  msgWarn,
  Radio,
  Typography,
  type ModalRef,
  type RadioChangeEvent,
} from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import {
  basicGoodsSkuPrice,
  supplierPriceBookUpdateDirectly,
  supplierPriceBookUpdateFormula,
  type SupplierPriceBookVO,
} from '@slt/services';
import { CalculatePriceInput, type BizTableRef } from '@slt/biz-ui';

import {
  Fragment,
  useCallback,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  ModifyType,
  pricesType,
  priceTypeOptions,
  SingleOrBatchModifyType,
  type CalculatePriceListType,
  type ModifySupplierCostPriceDTO,
} from '../../type';
import { retainNumberFourDecimal, type CommonRecord } from '@slt/base-utils';
import { maxInputFourDecimal } from '@slt/utils';
import ModalPriceFilter from '../modalPriceFilter/ModalPriceFilter';
import { useOpenTaxRate } from '@/store/system';
import { isNil } from 'lodash-es';
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';

type Props = {
  type: 'single' | 'batch' | 'add';
  record?: SupplierPriceBookVO;
  authId: string;
  title: string;
  triggerName: string | ReactNode;
  basePrice: number;
  tableRef?: React.RefObject<BizTableRef<SupplierPriceBookVO>>;
  initValues?: CommonRecord;
  dataSource?: SupplierPriceBookVO[];
  handleChangePrice?: (
    data: SupplierPriceBookVO[],
    basicPriceType?: number,
  ) => void;
};

export const EditPrice = (props: Props) => {
  const {
    type,
    record,
    authId,
    title,
    basePrice: propsBasePrice,
    tableRef,
    triggerName,
    initValues,
    dataSource,
    handleChangePrice,
  } = props;
  const { id } = record || {};
  const openTaxRate = useOpenTaxRate();
  const { batchSetRevealWhileEditing } = useCostAuthContext();

  const prePriceText = useMemo(
    () => (openTaxRate ? '指定单价' : '折前单价'),
    [openTaxRate],
  );
  const isBatch = useMemo(() => type === 'batch', [type]);
  const isAdd = useMemo(() => type === 'add', [type]);
  const isSingle = useMemo(() => type === 'single', [type]);

  const MAX_NUMBER = 99999999.99;
  const PRE_PRICE = `请输入${prePriceText}${isBatch ? '，为空视为不更新' : ''}`;
  const DISCOUNT = `请输入，范围0-10${isBatch ? '，为空视为不更新' : ''}`;

  const [modifyMode, setModifyType] = useState<ModifyType>(
    ModifyType['直接修改'],
  );
  const [filterPriceDataSource, setFilterPriceDataSource] = useState<
    SupplierPriceBookVO[]
  >([]);
  const [calculatePriceList, setCalculatePriceList] = useState<
    CalculatePriceListType[]
  >([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const modalRef = useRef<ModalRef>(null);
  const [form] = Form.useForm<ModifySupplierCostPriceDTO>();
  const { operator: operatorList } = useMaterialEnums();

  const onBeforeTrigger = () => {
    if (isAdd && !dataSource?.length) {
      msgWarn('请先选择商品');
      return false;
    }

    const selectedRowKeys =
      tableRef?.current?.getSelectedRows().selectedRowKeys;
    if (isBatch && !selectedRowKeys?.length) {
      msgInfo('请先勾选数据');
      modalRef.current?.onClose();
      return false;
    }

    setModifyType(ModifyType['直接修改']);
    form.resetFields();

    if (initValues) {
      form.setFieldsValue(initValues);
    }
    return true;
  };

  const initialValue = useMemo(() => {
    return {
      basicPrice: propsBasePrice,
      percentage: 100,
      operator: 1,
      fixedValue: 0,
    };
  }, [propsBasePrice]);

  const { mutate: mutateSupplierPriceBookUpdateDirectly } = useMutation(
    supplierPriceBookUpdateDirectly,
  );
  const { mutate: mutateSupplierPriceBookUpdateFormula } = useMutation(
    supplierPriceBookUpdateFormula,
  );

  const { mutate: mutateBasicGoodsSkuPrice } = useMutation(basicGoodsSkuPrice);

  const handleRadioChange = (e: RadioChangeEvent) => {
    setModifyType(e.target.value);
  };

  // 通过skuId查询商品的价格：标准、成本.....
  const selectPriceBySkuId = useCallback(
    async (ids: string) => {
      const res = await mutateBasicGoodsSkuPrice({ ids });
      if (res.success && res.data) {
        return res.data;
      } else {
        return [];
      }
    },
    [mutateBasicGoodsSkuPrice],
  );

  // 公式计算价格
  const calculatePrice = useCallback(
    (
      price: number | string,
      percentage: number,
      operator: number,
      fixedValue: number,
    ) => {
      if (isNil(price)) {
        return undefined;
      }

      let result = Number(price) * (percentage / 100);

      // 根据 operator 判断加法或减法
      if (operator === 1) {
        result += fixedValue;
      } else if (operator === 2) {
        result -= fixedValue;
      }

      // 保留两位小数
      result = Math.round(result * 10000) / 10000;
      if (result > MAX_NUMBER) {
        result = MAX_NUMBER;
      }
      return retainNumberFourDecimal(result);
    },
    [],
  );

  // 直接修改逻辑
  const directlyModifyPrice = useCallback(
    async (idList: string[]) => {
      const { prePrice, discount } = form.getFieldsValue();
      let updateType;
      if (isBatch) {
        updateType = SingleOrBatchModifyType['批量编辑修改'];
      }

      if (isSingle) {
        updateType = SingleOrBatchModifyType['单个编辑修改'];
      }

      const filteredDiscount = discount === null ? undefined : Number(discount);
      const filtereDPrePrice = prePrice === null ? undefined : Number(prePrice);

      const res = await mutateSupplierPriceBookUpdateDirectly({
        idList,
        prePrice: filtereDPrePrice,
        discount: filteredDiscount,
        updateType,
      });

      if (res.success) {
        modalRef.current?.onClose();
        tableRef?.current?.reload();
        msgSuccess('修改成功');
      }
    },
    [form, isSingle, isBatch, mutateSupplierPriceBookUpdateDirectly, tableRef],
  );

  // 公式修改逻辑
  // 1、根据skuId查询商品价格
  // 2、查找当前的价格类型是否有，没有就放在没有的数组里，有的话计算价格到价格数组里面
  const formulaModifyPrice = useCallback(
    async (skuId: string, list: SupplierPriceBookVO[], addType = false) => {
      const filterNOTypePriceList: SupplierPriceBookVO[] = [];
      const calculatePriceList: CalculatePriceListType[] = [];
      let basicPriceType = 0;
      const skuPriceList = await selectPriceBySkuId(skuId);
      if (skuPriceList.length) {
        // 开始计算和提取价格类型
        const { priceCalculate } = form.getFieldsValue();

        if (priceCalculate) {
          const { basicPrice, percentage, operator, fixedValue } =
            priceCalculate;
          // 开始遍历list
          basicPriceType = basicPrice;

          list.forEach((v) => {
            const item = skuPriceList.find((j) => j.id === v.skuId);

            if (item) {
              const price = item[pricesType[basicPrice]];

              // 计算
              const prePrice = calculatePrice(
                price,
                percentage,
                operator,
                fixedValue,
              );

              let updateType;
              if (isBatch) {
                updateType = SingleOrBatchModifyType['批量编辑修改'];
              }

              if (isSingle) {
                updateType = SingleOrBatchModifyType['单个编辑修改'];
              }

              const param = addType
                ? {
                    ...v,
                    prePrice,
                  }
                : { id: v.id, prePrice, updateType };
              calculatePriceList.push(param);
            }
          });
        }
      }

      return { filterNOTypePriceList, calculatePriceList, basicPriceType };
    },
    [calculatePrice, form, selectPriceBySkuId, isSingle, isBatch],
  );

  const batchSupplierPriceBookUpdateFormula = useCallback(
    async (list: CalculatePriceListType[]) => {
      const res = await mutateSupplierPriceBookUpdateFormula(list);
      if (res.success) {
        tableRef?.current?.reload();
        modalRef.current?.onClose();
        msgSuccess('修改成功');
      }
    },
    [tableRef, mutateSupplierPriceBookUpdateFormula],
  );

  const onOk = async () => {
    if (modifyMode === ModifyType['直接修改'] && isSingle) {
      if (id) {
        await directlyModifyPrice([id]);
      }
    }

    if (modifyMode === ModifyType['直接修改'] && isBatch) {
      const selectedRowKeys =
        tableRef?.current?.getSelectedRows().selectedRowKeys;

      if (selectedRowKeys) {
        await directlyModifyPrice(selectedRowKeys);
      }
    }

    if (modifyMode === ModifyType['公式修改'] && isSingle) {
      if (record) {
        const { skuId } = record;
        if (skuId) {
          const {
            filterNOTypePriceList,
            calculatePriceList: calculatePriceLists,
          } = await formulaModifyPrice(skuId, [record]);
          setCalculatePriceList(calculatePriceLists);
          if (filterNOTypePriceList.length) {
            setFilterPriceDataSource(filterNOTypePriceList);
            setIsModalOpen(true);
          } else {
            await batchSupplierPriceBookUpdateFormula(calculatePriceLists);
          }
        }
      }
    }

    if (modifyMode === ModifyType['公式修改'] && isBatch) {
      const { selectedRows } = tableRef?.current?.getSelectedRows() || {};

      if (selectedRows?.length) {
        const idsList = selectedRows.map((v) => v.skuId);
        const { filterNOTypePriceList, calculatePriceList } =
          await formulaModifyPrice(idsList.join(','), selectedRows);
        setCalculatePriceList(calculatePriceList);
        if (filterNOTypePriceList.length && calculatePrice.length) {
          setFilterPriceDataSource(filterNOTypePriceList);
          setIsModalOpen(true);
        } else {
          await batchSupplierPriceBookUpdateFormula(calculatePriceList);
        }
      }
    }

    if (modifyMode === ModifyType['直接修改'] && isAdd) {
      const { prePrice } = form.getFieldsValue();
      const data = dataSource?.map((v) => {
        return {
          ...v,
          prePrice,
        };
      });

      if (data?.length) {
        // 直接修改显示全部
        batchSetRevealWhileEditing?.(data, 'id', true);
        handleChangePrice?.(data);
      }

      modalRef.current?.onClose();
    }

    if (modifyMode === ModifyType['公式修改'] && isAdd) {
      const data = dataSource?.map((v) => {
        return {
          ...v,
          skuId: v.skuId || v.id,
        };
      });

      // 开始获取请求计算
      if (data?.length) {
        const idsList = data.map((v) => v.skuId);
        const { calculatePriceList, basicPriceType } = await formulaModifyPrice(
          idsList.join(','),
          data,
          true,
        );

        // 直接返回
        handleChangePrice?.(calculatePriceList, basicPriceType);
        modalRef.current?.onClose();
        // 公式修改隐藏全部
        batchSetRevealWhileEditing?.(dataSource ?? [], 'id', false);
      }
    }
  };

  const handleOk = useCallback(async () => {
    // 关闭的逻辑
    const closeModal = () => {
      setIsModalOpen(false);
      modalRef.current?.onClose();
    };

    if (isAdd) {
      handleChangePrice?.(calculatePriceList);
      closeModal(); // 关闭模态框
      return;
    }

    if (isBatch || isSingle) {
      if (calculatePriceList.length) {
        await batchSupplierPriceBookUpdateFormula(calculatePriceList);
      } else {
        msgInfo('过滤后，没有可修改的数据');
      }
    }

    tableRef?.current?.reload();
    closeModal(); // 关闭模态框
  }, [
    batchSupplierPriceBookUpdateFormula,
    calculatePriceList,
    handleChangePrice,
    tableRef,
    isSingle,
    isAdd,
    isBatch,
  ]);

  return (
    <>
      <Modal
        type="edit"
        size="m"
        title={title}
        ref={modalRef}
        trigger={
          isBatch || isAdd ? (
            <Typography.Text
              authId={authId}
              onClick={() => {
                modalRef.current?.onOpen();
              }}
            >
              {triggerName}
            </Typography.Text>
          ) : (
            <Typography.Link authId={authId}>{triggerName}</Typography.Link>
          )
        }
        onBeforeTrigger={onBeforeTrigger}
        onOk={onOk}
      >
        <Form
          form={form}
          labelCol={{ span: 3 }}
          initialValues={{
            modifyMode: ModifyType['直接修改'],
          }}
          enableUnsavedWarning={false}
        >
          <Form.Item name="modifyMode">
            <Radio.Group
              onChange={handleRadioChange}
              options={[
                { label: '直接修改', value: 1 },
                { label: '公式修改', value: 2 },
              ]}
            />
          </Form.Item>
          {modifyMode === ModifyType['直接修改'] ? (
            <Fragment>
              <Form.Item label={prePriceText} name="prePrice">
                <InputNumber
                  className="w-full"
                  min={0}
                  step={0.0001}
                  precision={4}
                  max={maxInputFourDecimal}
                  placeholder={PRE_PRICE}
                />
              </Form.Item>

              {type !== 'add' ? (
                <Form.Item label="折扣" name="discount">
                  <InputNumber
                    className="w-full"
                    min={0}
                    max={10}
                    step={0.1}
                    precision={2}
                    placeholder={DISCOUNT}
                  />
                </Form.Item>
              ) : null}
            </Fragment>
          ) : (
            <Form.Item
              label={`${prePriceText}=`}
              name="priceCalculate"
              initialValue={initialValue}
            >
              <CalculatePriceInput
                priceTypeOptions={priceTypeOptions}
                calculateOptions={operatorList}
                inputPricePrecision={4}
              />
            </Form.Item>
          )}
        </Form>
        <Typography.Text className="text-description">
          注：最终价格会自动四舍五入，保留4位小数
        </Typography.Text>
      </Modal>
      <ModalPriceFilter
        isModalOpen={isModalOpen}
        dataSource={filterPriceDataSource}
        handleCancel={() => {
          setIsModalOpen(false);
        }}
        type={type}
        handleOk={handleOk}
      />
    </>
  );
};
