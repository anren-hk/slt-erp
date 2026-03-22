import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { CalculatePriceInput } from '../calculatePriceInput/CalculatePriceInput';
import type { BillTypeEnum } from '@slt/utils';
import { enumToOptions, maxInputFourDecimal } from '@slt/utils';

import {
  Flex,
  Form,
  FormOutlined,
  InputNumber,
  Modal,
  msgWarn,
  Radio,
  SysTooltip,
  Typography,
  type RadioChangeEvent,
  type StrOption,
  useSessionStorage,
} from '@slt/base-ui';
import { useQuery } from '@slt/net-query';
import {
  customFieldList,
  type GoodsInfoFieldCustomSetting,
} from '@slt/services';
import { FieldCustomBusinessType, FieldCustomFieldType } from '@slt/utils';
import { BillGetCalculatePriceType, type PriceCalculateType } from './types';
import { CalculatePriceInputOperator } from '../calculatePriceInput/types';
import { isNil } from 'lodash-es';
import { parseJSON } from '@slt/base-utils';

type Props = {
  /**弹窗名字 */
  name: string;
  /**提示 */
  tooltip?: string | ReactNode;
  /**是否展示 */
  showBatchInput?: boolean;
  children: ReactNode;
  /**获取得到的价格值 */
  getPriceByInput: (price?: number) => void;
  /** 获取公式的百分比、符号、小数 */
  getPriceByFormula?: (value: PriceCalculateType) => void;
  /***过滤的价格类型 */
  filterPriceCalculateType?: BillGetCalculatePriceType[];
  supplierId?: string | number;
  warehouseId?: string | number;
  consumerId?: string | number;
  userId?: number;
  billType?: BillTypeEnum;
};

enum ModifyType {
  '直接修改' = 1,
  '公式修改' = 2,
}

type FormValues = {
  price?: number;
  modifyMode: ModifyType;
  priceCalculate: PriceCalculateType;
};

/** 批量修改价格弹窗 */
export const BatchModifyModal = (props: Props) => {
  const {
    name,
    children,
    showBatchInput = true,
    tooltip,
    getPriceByInput,
    getPriceByFormula,
    filterPriceCalculateType,
    supplierId,
    warehouseId,
    consumerId,
    billType,
  } = props;
  const { value, setValue } = useSessionStorage<string>({
    key: `${billType}-batchModifyModal-${name}`,
    type: 'string',
  });

  const { data: customFieldsData, isLoading } = useQuery(
    customFieldList({
      businessType: FieldCustomBusinessType.商品,
      show: true,
    }),
  );
  const customFields: GoodsInfoFieldCustomSetting[] = useMemo(
    () =>
      (customFieldsData || []).filter(
        (item: GoodsInfoFieldCustomSetting) =>
          item.fieldType === FieldCustomFieldType.数值,
      ),
    [customFieldsData],
  );

  const [open, setOpen] = useState(false);
  const [modifyMode, setModifyType] = useState<ModifyType>(
    ModifyType['直接修改'],
  );

  const [form] = Form.useForm<FormValues>();

  const initialValue = useMemo(() => {
    return {
      basicPrice: BillGetCalculatePriceType.基础分销价,
      percentage: 100,
      operator: 1,
      fixedValue: 0,
    };
  }, []);

  const onOk = useCallback(() => {
    const {
      price,
      modifyMode,
      priceCalculate: priceCalculateValue,
    } = form.getFieldsValue();
    const priceCalculate = priceCalculateValue;
    if (modifyMode === ModifyType['公式修改']) {
      if (`${priceCalculate.basicPrice}`.includes('-customFiled')) {
        priceCalculate.isNumberCustomFiled = true;
        priceCalculate.basicPrice = `${priceCalculate.basicPrice}`.replace(
          '-customFiled',
          '',
        );
      }
      if (
        priceCalculate.basicPrice === BillGetCalculatePriceType.客户价格 &&
        (isNil(consumerId) || consumerId === '')
      ) {
        msgWarn('当前单据未选择客户，请先选择');
        return;
      }
      if (
        priceCalculate.basicPrice === BillGetCalculatePriceType.仓库成本价 &&
        isNil(warehouseId)
      ) {
        msgWarn('当前单据未选择仓库，请先选择');
        return;
      }
      if (
        priceCalculate.basicPrice === BillGetCalculatePriceType.供应商价格 &&
        isNil(supplierId)
      ) {
        msgWarn('当前单据未选择供应商，请先选择');
        return;
      }

      const storedValue = {
        modifyMode,
        priceCalculate: {
          ...initialValue,
          basicPrice: priceCalculate.basicPrice,
          isNumberCustomFiled: priceCalculate.isNumberCustomFiled,
        },
      };
      setValue(JSON.stringify(storedValue));

      getPriceByFormula?.(priceCalculate);
      setOpen(false);
    } else {
      const storedValue = {
        modifyMode,
      };
      setValue(JSON.stringify(storedValue));
      getPriceByInput?.(price);
      setOpen(false);
    }
  }, [
    form,
    getPriceByFormula,
    getPriceByInput,
    setValue,
    supplierId,
    warehouseId,
    consumerId,
    initialValue,
  ]);

  const handleRadioChange = (e: RadioChangeEvent) => {
    const modifyMode = e.target.value as ModifyType;
    setModifyType(modifyMode);
    form.setFieldsValue({
      modifyMode,
      price: undefined,
    });
  };

  const updateFormValues = useMemo(() => {
    return {
      modifyMode: modifyMode,
    };
  }, [modifyMode]);

  const getParsedCalcStorageValue = (
    value: PriceCalculateType,
  ): PriceCalculateType => {
    if (value?.basicPrice && `${value?.basicPrice}`.startsWith('field')) {
      return {
        ...value,
        basicPrice: `${value.basicPrice}-customFiled`,
      };
    }
    return value;
  };
  return (
    <Flex
      className="w-full"
      justify="space-between"
      align="center"
      onClick={(e) => e.stopPropagation()}
    >
      {/* 头部展示 */}
      <span>
        {children}
        {tooltip ? <SysTooltip title={tooltip} /> : null}
      </span>

      {showBatchInput ? (
        <FormOutlined
          className="cursor-pointer"
          onClick={() => {
            setOpen(true);
            if (value) {
              const parsed = parseJSON(value) as {
                modifyMode?: ModifyType;
                priceCalculate?: PriceCalculateType;
              };
              const storedModifyMode =
                parsed.modifyMode || ModifyType['直接修改'];
              setModifyType(storedModifyMode);
              form.setFieldsValue({
                modifyMode: storedModifyMode,
                price: undefined,
                priceCalculate:
                  storedModifyMode === ModifyType['公式修改'] &&
                  parsed.priceCalculate
                    ? getParsedCalcStorageValue(parsed.priceCalculate)
                    : initialValue,
              });
              return;
            }

            setModifyType(ModifyType['直接修改']);
            form.setFieldsValue({
              modifyMode: ModifyType['直接修改'],
              price: undefined,
              priceCalculate: initialValue,
            });
          }}
        />
      ) : null}

      {/* 点击展示modal弹窗 */}
      <Modal
        type="edit"
        title={`批量设置${name}`}
        size="m"
        onCancel={() => {
          setOpen(false);
        }}
        onOk={onOk}
        destroyOnClose
        open={open}
      >
        <Form
          form={form}
          labelCol={{ span: 3 }}
          preserve={false}
          initialValues={updateFormValues}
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
            <Form.Item label={name} name="price">
              <InputNumber
                className="w-full"
                min={0}
                step={0.0001}
                precision={4}
                max={maxInputFourDecimal}
              />
            </Form.Item>
          ) : (
            <Form.Item
              label={`${name}=`}
              name="priceCalculate"
              initialValue={initialValue}
            >
              <CalculatePriceInput
                // -1表示没有固定值
                customFixedBasicPrice={-1}
                calculateOptions={enumToOptions(CalculatePriceInputOperator, [
                  CalculatePriceInputOperator['×'],
                  CalculatePriceInputOperator['/'],
                ])}
                priceTypeOptions={[
                  ...enumToOptions(BillGetCalculatePriceType).filter(
                    (el) =>
                      !filterPriceCalculateType?.includes(
                        el.value as BillGetCalculatePriceType,
                      ) &&
                      el.value !== BillGetCalculatePriceType['自定义数值字段'],
                  ),
                  ...(customFields ?? []).map((item) => ({
                    label: item?.displayName,
                    value: `${item?.fieldCode}-customFiled`,
                  })),
                ]}
              />
            </Form.Item>
          )}
        </Form>
        <Typography.Text className="text-description">
          注：最终价格会自动四舍五入，保留4位小数
        </Typography.Text>
      </Modal>
    </Flex>
  );
};
