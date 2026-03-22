import { useEffect, useMemo, useState } from 'react';
import { Form, Modal, msgSuccess, Spin, Typography } from '@slt/base-ui';
import { DistributionLevel } from '@slt/utils';
import { CalculatePriceInput } from '@/pages/goodsStoreInfo/components/CalculatePriceInput';
import { useMutation, useQuery } from '@slt/net-query';
import {
  basicGoodsDistributionLevelPriceAddOrUpdate,
  basicGoodsDistributionLevelPriceFindOne,
} from '@slt/services';
import { parseJSON } from '@slt/base-utils';

const operatorList = [
  {
    value: 1,
    label: '+',
  },
  {
    value: 2,
    label: '-',
  },
];

const priceTypes = [
  {
    value: 1,
    label: '基础分销价',
  },
  {
    value: 3,
    label: '最低售价',
  },
  {
    value: 4,
    label: '标准售价',
  },
  {
    value: 6,
    label: '定价',
  },
  {
    value: 5,
    label: '固定值',
  },
];

export type CalculatePriceValue = {
  basicPrice: number;
  percentage: number;
  operator: number;
  fixedValue: number;
};

interface Props {
  onSuccess?: (values: Record<DistributionLevel, CalculatePriceValue>) => void;
}

export const LevelDistributionPrice = ({ onSuccess }: Props) => {
  const [initialValues, setInitialValues] = useState<any>();

  const [form] = Form.useForm<any>();

  const initialValue = useMemo(() => {
    return {
      basicPrice: undefined,
      percentage: 100,
      operator: 1,
      fixedValue: 0,
    };
  }, []);

  const {
    data: initialData,
    isLoading: initialLoading,
    reload,
  } = useQuery(basicGoodsDistributionLevelPriceFindOne({ type: 2 }), {
    queryOptions: {
      enabled: false,
    },
  });

  useEffect(() => {
    if (initialData) {
      setInitialValues({
        ...parseJSON<any>(initialData.extensionRule, 'object'),
      });
    }
  }, [form, initialData]);

  useEffect(() => {
    form.resetFields();
  }, [initialValues]);

  const { mutate: addOrUpdate } = useMutation(
    basicGoodsDistributionLevelPriceAddOrUpdate,
  );

  const onOk = (cb: () => void) => {
    form.validateFields().then(async (values) => {
      const { success } = await addOrUpdate({
        id: initialData?.id,
        extensionRule: JSON.stringify(values),
        type: 2,
      });

      if (success) {
        msgSuccess('设置成功');
        cb?.();
        onSuccess?.(values);
      }
    });
  };

  const handleBeforeTrigger = () => {
    reload().then(() => {
      form.resetFields();
    });

    return true;
  };

  return (
    <Modal
      type="edit"
      size="m"
      title="批量设置1~5级分销价"
      trigger={<Typography.Link>批量设置1~5级分销价</Typography.Link>}
      onBeforeTrigger={handleBeforeTrigger}
      onOk={onOk}
    >
      <Spin spinning={initialLoading}>
        <Typography.Text className="leading-8">
          如果分销价设置的按公式计算，则后续新增商品时，针对所有商品的所有sku都会自动应用该公式
        </Typography.Text>
        <Form
          form={form}
          enableUnsavedWarning={false}
          initialValues={initialValues}
        >
          <Form.Item
            label="1级分销价="
            name={DistributionLevel.L1}
            initialValue={initialValue}
          >
            <CalculatePriceInput
              priceTypes={priceTypes}
              operatorList={operatorList}
              basicPriceSelectProps={{
                allowClear: true,
              }}
            />
          </Form.Item>
          <Form.Item
            label="2级分销价="
            name={DistributionLevel.L2}
            initialValue={initialValue}
          >
            <CalculatePriceInput
              priceTypes={priceTypes}
              operatorList={operatorList}
              basicPriceSelectProps={{
                allowClear: true,
              }}
            />
          </Form.Item>
          <Form.Item
            label="3级分销价="
            name={DistributionLevel.L3}
            initialValue={initialValue}
          >
            <CalculatePriceInput
              priceTypes={priceTypes}
              operatorList={operatorList}
              basicPriceSelectProps={{
                allowClear: true,
              }}
            />
          </Form.Item>
          <Form.Item
            label="4级分销价="
            name={DistributionLevel.L4}
            initialValue={initialValue}
          >
            <CalculatePriceInput
              priceTypes={priceTypes}
              operatorList={operatorList}
              basicPriceSelectProps={{
                allowClear: true,
              }}
            />
          </Form.Item>
          <Form.Item
            label="5级分销价="
            name={DistributionLevel.L5}
            initialValue={initialValue}
          >
            <CalculatePriceInput
              priceTypes={priceTypes}
              operatorList={operatorList}
              basicPriceSelectProps={{
                allowClear: true,
              }}
            />
          </Form.Item>
        </Form>
        <Typography.Text className="text-description">
          注：最终价格会自动四舍五入，保留2位小数
        </Typography.Text>
      </Spin>
    </Modal>
  );
};
