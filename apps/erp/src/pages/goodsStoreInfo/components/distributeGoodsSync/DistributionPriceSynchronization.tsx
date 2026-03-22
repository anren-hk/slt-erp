import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Form,
  Modal,
  Typography,
  Button,
  Flex,
  Radio,
  msgSuccess,
  Spin,
  Condition,
  SysTooltip,
} from '@slt/base-ui';

import { DistributionLevel } from '@slt/utils';
import { useMutation, useQuery } from '@slt/net-query';
import {
  basicGoodsDistributionLevelPriceAddOrUpdate,
  basicGoodsDistributionLevelPriceFindOne,
} from '@slt/services';

import { useMaterialEnums } from '@/pages/goodsStoreInfo/hooks/useMaterialEnums';
import {
  CalculatePriceInput,
  CalculatePriceInputBasicPrice,
  type BizTableRef,
} from '@slt/biz-ui';
import { parseJSON, type CommonRecord } from '@slt/base-utils';
import { isNil } from 'lodash-es';

interface PriceLevelValue {
  basicPrice: number | null;
  percentage: number;
  operator: number;
  fixedValue: number;
}

interface FormValues {
  BASE: PriceLevelValue;
  L1: PriceLevelValue;
  L2: PriceLevelValue;
  L3: PriceLevelValue;
  L4: PriceLevelValue;
  L5: PriceLevelValue;
  precision: number;
}

type Props = {
  authId: string;

  tableRef: React.RefObject<BizTableRef<CommonRecord>>;
};

export const DistributionPriceSynchronization = (props: Props) => {
  const { authId, tableRef } = props;
  const [initialValues, setInitialValues] = useState({});
  const [form] = Form.useForm<FormValues>();

  const { priceTypes, operator: operatorList } = useMaterialEnums();

  const priceTypeOptions = useMemo(() => {
    return priceTypes
      .filter(
        (r) =>
          r.value !== CalculatePriceInputBasicPrice['成本价'] &&
          r.value !== CalculatePriceInputBasicPrice['固定值'],
      )
      ?.map((val) => ({
        ...val,
        label: val.label === '基础分销价' ? '分销价' : val.label,
      }));
  }, [priceTypes]);

  const initialValue = useMemo(() => {
    return {
      basicPrice: null,
      percentage: 100,
      operator: 1,
      fixedValue: 0,
      precision: 2,
    };
  }, []);

  const {
    data: initialData,
    isLoading: initialLoading,
    reload,
  } = useQuery(basicGoodsDistributionLevelPriceFindOne({ type: 3 }), {
    queryOptions: {
      enabled: true,
    },
  });

  const onBeforeTrigger = () => {
    if (initialData?.id) {
      reload().then(() => {
        form.resetFields();
      });
    } else {
      form.resetFields();
    }

    return true;
  };

  useEffect(() => {
    if (initialData) {
      setInitialValues({
        ...parseJSON(initialData.extensionRule, 'object'),
      });
    }
  }, [form, initialData]);

  useEffect(() => {
    form.resetFields();
  }, [form, initialValues]);

  const { mutate: addOrUpdate } = useMutation(
    basicGoodsDistributionLevelPriceAddOrUpdate,
  );

  const onOk = useCallback(
    (cb: () => void) => {
      {
        form
          .validateFields()
          .then(async (values) => {
            const { L1, L2, L3, L4, L5, BASE, precision } = values;

            const extensions = {
              precision,
              BASE: {
                basicPrice: BASE.basicPrice,
                percentage: BASE.percentage,
                operator: BASE.operator,
                fixedValue: BASE.fixedValue,
              },

              [DistributionLevel.L1]: {
                basicPrice: L1.basicPrice,
                percentage: L1.percentage,
                operator: L1.operator,
                fixedValue: L1.fixedValue,
              },

              [DistributionLevel.L2]: {
                basicPrice: L2.basicPrice,
                percentage: L2.percentage,
                operator: L2.operator,
                fixedValue: L2.fixedValue,
              },

              [DistributionLevel.L3]: {
                basicPrice: L3.basicPrice,
                percentage: L3.percentage,
                operator: L3.operator,
                fixedValue: L3.fixedValue,
              },

              [DistributionLevel.L4]: {
                basicPrice: L4.basicPrice,
                percentage: L4.percentage,
                operator: L4.operator,
                fixedValue: L4.fixedValue,
              },

              [DistributionLevel.L5]: {
                basicPrice: L5.basicPrice,
                percentage: L5.percentage,
                operator: L5.operator,
                fixedValue: L5.fixedValue,
              },
            };

            const params = initialData?.id ? { id: initialData?.id } : {};
            const { success } = await addOrUpdate({
              ...params,
              extensionRule: JSON.stringify(extensions),
              type: 3,
            });

            if (success) {
              msgSuccess('设置成功');
              cb?.();
              reload();
            }
          })
          .catch(() => {});
      }
    },
    [addOrUpdate, form, initialData?.id, reload],
  );

  const isHighlight = useMemo(() => {
    return initialLoading ? false : !initialData?.id;
  }, [initialData?.id, initialLoading]);

  return (
    <Modal
      type="edit"
      size="m"
      title="分销价格同步设置"
      trigger={
        <Flex gap={3} align="center">
          <Button authId={authId} danger={isHighlight}>
            <Flex gap={3}>
              <Condition visible={isHighlight}>
                <SysTooltip
                  title={
                    <div>
                      暂未设置分销商品同步后的1~5级分销价规则，可能会导致分销商订单中的结算价格为0
                    </div>
                  }
                  placement="top"
                />
              </Condition>
              分销价格同步设置
            </Flex>
          </Button>
        </Flex>
      }
      onBeforeTrigger={onBeforeTrigger}
      onOk={onOk}
    >
      <Spin spinning={initialLoading}>
        <Flex vertical className="mb-[5px]">
          <Typography.Text>
            设置后：在同步后，规格的分销价将根据以下公式自动计算填充
          </Typography.Text>
          <Typography.Text>
            未设置：在同步后，规格的基础分销价为0，1~5级分销价为空，可能会导致分销商订单中的结算价格为0
          </Typography.Text>
        </Flex>
        <Form
          form={form}
          labelCol={{ span: 4 }}
          enableUnsavedWarning={false}
          initialValues={{
            precision: 2,
            ...initialValues,
          }}
        >
          <Form.Item
            label="基础分销价="
            name="BASE"
            initialValue={initialValue}
            rules={[
              {
                required: true,
                validator: (_, value: any) => {
                  if (isNil(value?.basicPrice)) {
                    return Promise.reject(new Error('请选择价格类型'));
                  }

                  if (isNil(value?.fixedValue)) {
                    return Promise.reject(new Error('请输入基础分销价'));
                  }

                  return Promise.resolve();
                },
              },
            ]}
          >
            <CalculatePriceInput
              priceTypeOptions={priceTypeOptions}
              calculateOptions={operatorList}
            />
          </Form.Item>
          <Form.Item
            label="1级分销价="
            name={DistributionLevel.L1}
            initialValue={initialValue}
          >
            <CalculatePriceInput
              priceTypeOptions={priceTypeOptions}
              calculateOptions={operatorList}
            />
          </Form.Item>
          <Form.Item
            label="2级分销价="
            name={DistributionLevel.L2}
            initialValue={initialValue}
          >
            <CalculatePriceInput
              priceTypeOptions={priceTypeOptions}
              calculateOptions={operatorList}
            />
          </Form.Item>
          <Form.Item
            label="3级分销价="
            name={DistributionLevel.L3}
            initialValue={initialValue}
          >
            <CalculatePriceInput
              priceTypeOptions={priceTypeOptions}
              calculateOptions={operatorList}
            />
          </Form.Item>
          <Form.Item
            label="4级分销价="
            name={DistributionLevel.L4}
            initialValue={initialValue}
          >
            <CalculatePriceInput
              priceTypeOptions={priceTypeOptions}
              calculateOptions={operatorList}
            />
          </Form.Item>
          <Form.Item
            label="5级分销价="
            name={DistributionLevel.L5}
            initialValue={initialValue}
          >
            <CalculatePriceInput
              priceTypeOptions={priceTypeOptions}
              calculateOptions={operatorList}
            />
          </Form.Item>

          <Form.Item label="小数位数设置" name="precision">
            <Radio.Group
              options={[
                {
                  label: '保留1位小数',
                  value: 1,
                },
                {
                  label: '保留2位小数',
                  value: 2,
                },
                { label: '四舍五入取整', value: 3 },
              ]}
            />
          </Form.Item>
        </Form>
      </Spin>
    </Modal>
  );
};
