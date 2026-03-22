import {
  Flex,
  Form,
  Modal,
  msgSuccess,
  Spin,
  Typography,
  type ModalProps,
} from '@slt/base-ui';
import { parseJSON } from '@slt/base-utils';
import { useMutation, useQuery } from '@slt/net-query';
import {
  basicGoodsDistributionLevelPriceAddOrUpdate,
  basicGoodsDistributionLevelPriceFindOne,
  type BasicGoodsDistributionLevelPriceFindOneDTO,
} from '@slt/services';
import { useEffect, useState } from 'react';
import { CalculatePriceInput } from '../calculatePriceInput/CalculatePriceInput';
import type { CalculatePriceInputBasicPrice } from '../calculatePriceInput/types';
import {
  calculateOptions,
  defaultPriceTypeOptions,
  levelOptions,
} from './constants';

export * from './constants';

export type LevelPriceModalProps = Omit<ModalProps, 'type' | 'onOk'> & {
  cacheType?: number;
  description?: React.ReactNode;
  priceTypeOptions?: typeof defaultPriceTypeOptions;
  onOk?: (values: LevelPriceFormValues) => void;
};

export enum OperatorTypeEnum {
  Add = 1,
  Subtract = 2,
  Multiply = 3,
  Divide = 4,
}

export type LevelPriceFormValues = Record<
  string,
  {
    basicPrice?: CalculatePriceInputBasicPrice;
    operator: OperatorTypeEnum;
    percentage: number;
    fixedValue: number | null;
  }
>;

const initialValues = levelOptions.reduce<LevelPriceFormValues>((acc, cur) => {
  acc[cur.value] = {
    basicPrice: undefined,
    operator: 1,
    percentage: 100,
    fixedValue: 0,
  };
  return acc;
}, {});

/**
 * 分销价设置弹窗
 */
export const LevelPriceModal = (props: LevelPriceModalProps) => {
  const {
    cacheType,
    description,
    priceTypeOptions: priceTypeOptionsFromProps = defaultPriceTypeOptions,
    onOk,
    onBeforeTrigger,
    ...restProps
  } = props;
  const [form] = Form.useForm<LevelPriceFormValues>();
  const [details, setDetails] = useState<
    | ({
        levelPriceData: LevelPriceFormValues;
      } & BasicGoodsDistributionLevelPriceFindOneDTO)
    | undefined
  >(undefined);

  const {
    data,
    isLoading: initialLoading,
    reload,
  } = useQuery(basicGoodsDistributionLevelPriceFindOne({ type: cacheType }), {
    queryOptions: {
      enabled: false,
    },
  });

  useEffect(() => {
    if (data) {
      const levelPriceData = parseJSON<LevelPriceFormValues>(
        data.extensionRule,
        'object',
      );
      setDetails({
        ...data,
        levelPriceData,
      });
      form.setFieldsValue(levelPriceData);
    }
  }, [form, data]);

  const { mutate: addOrUpdate } = useMutation(
    basicGoodsDistributionLevelPriceAddOrUpdate,
  );

  const handleOk = (cb: () => void) => {
    form.validateFields().then(async (values) => {
      if (cacheType) {
        // 有cacheType则调接口存配置
        const { success } = await addOrUpdate({
          id: details?.id,
          extensionRule: JSON.stringify(values),
          type: cacheType,
        });

        if (success) {
          msgSuccess('设置成功');
          cb?.();
          onOk?.(values);
        }
      } else {
        cb?.();
        onOk?.(values);
      }
    });
  };

  const handleBeforeTrigger = async () => {
    const trigger = (await onBeforeTrigger?.()) ?? true;
    if (cacheType && trigger) {
      reload();
    }
    return trigger;
  };

  return (
    <Modal
      {...restProps}
      type="edit"
      size="m"
      onOk={handleOk}
      onBeforeTrigger={handleBeforeTrigger}
    >
      <Spin spinning={initialLoading} className="pl-sm">
        {description}
        <Form
          id="levelPrice"
          enableUnsavedWarning={false}
          name="levelPrice"
          form={form}
          labelWidth={70}
          initialValues={initialValues}
        >
          {levelOptions?.map((item) => {
            const { label, value } = item;
            return (
              <Flex key={value}>
                <Form.Item label={`${label}分销价=`} name={value}>
                  <CalculatePriceInput
                    priceTypeOptions={priceTypeOptionsFromProps}
                    calculateOptions={calculateOptions}
                    basicPriceSelectProps={{
                      allowClear: true,
                    }}
                  />
                </Form.Item>
              </Flex>
            );
          })}
        </Form>
        <Typography.Text type="secondary">
          注：最终价格会自动四舍五入，保留2位小数
        </Typography.Text>
      </Spin>
    </Modal>
  );
};
