import {
  Condition,
  Flex,
  Form,
  FormOutlined,
  Popover,
  RangePicker,
  Typography,
  type IOption,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { CalculatePriceInputBasicPrice } from '@slt/biz-ui';
import { basicDistributorMerchantSelectInput } from '@slt/services';
import { createStyles } from 'antd-style';
import type { Dayjs } from 'dayjs';
import { useCallback, useState, type PropsWithChildren } from 'react';
import { ClientSelect } from '../../appConfigForm/formComponents/ClientSelect';
import { PriceDetail } from '../priceDetail/PriceDetail';
import { BatchControlDistributorModal } from './BatchControlDistributorModal';

type Props = {
  basicPriceType: {
    label: string;
    value: number;
  };
  data?: CommonRecord[];
};

export const SetPriceFakeTable = (props: Props) => {
  const { basicPriceType, data } = props;

  const { styles } = useStyles();

  const form = Form.useFormInstance();

  const [selectedDistributors, setSelectedDistributor] = useState<IOption[]>(
    [],
  );
  const [selectedTime, setSelectedTime] = useState<[Dayjs, Dayjs] | undefined>(
    undefined,
  );

  const onBatchSetDistributor = useCallback(() => {
    const allValue = form.getFieldsValue();
    const newValue: CommonRecord = {};
    Object.keys(allValue).forEach((key: string) => {
      const tempValue = {
        ...allValue[key],
        controlPriceRangeList: allValue[key]?.controlPriceRangeList?.map(
          (item: CommonRecord) => {
            return {
              ...item,
              controlDistributorArr: selectedDistributors,
            };
          },
        ),
      };
      newValue[key] = tempValue;
    });
    form.setFieldsValue(newValue);
  }, [form, selectedDistributors]);

  const onOpenDistributorChange = useCallback(
    (open: boolean) => {
      if (!open) {
        if (selectedDistributors.length) {
          onBatchSetDistributor();
        }
      } else {
        setSelectedDistributor([]);
      }
    },
    [onBatchSetDistributor, selectedDistributors.length],
  );

  const onBatchSetTime = useCallback(() => {
    const allValue = form.getFieldsValue();
    const newValue: CommonRecord = {};
    Object.keys(allValue).forEach((key: string) => {
      const tempValue = {
        ...allValue[key],
        controlPriceRangeList: allValue[key]?.controlPriceRangeList?.map(
          (item: CommonRecord) => {
            return {
              ...item,
              limitTime: selectedTime,
            };
          },
        ),
      };
      newValue[key] = tempValue;
    });
    form.setFieldsValue(newValue);
  }, [form, selectedTime]);

  const onOpenTimeChange = useCallback(
    (open: boolean) => {
      if (!open) {
        onBatchSetTime();
      } else {
        setSelectedTime(undefined);
      }
    },
    [onBatchSetTime],
  );

  const handleDistributorConfirm = (values: CommonRecord) => {
    const allValue = form.getFieldsValue();
    const newValue: CommonRecord = {};
    Object.keys(allValue).forEach((key: string) => {
      const tempValue = {
        ...allValue[key],
        controlPriceRangeList: allValue[key]?.controlPriceRangeList?.map(
          (item: CommonRecord) => {
            return {
              ...item,
              controlDistributorArr: values.controlDistributorArr,
              controlDistributorType: values.controlDistributorType,
            };
          },
        ),
      };
      newValue[key] = tempValue;
    });
    form.setFieldsValue(newValue);
  };

  return (
    <Flex vertical className="w-full border-l-[1px] border-t-[1px]" gap={0}>
      <Flex className={styles.tableHeader}>
        <Cell width={162}>
          <Typography.Text className="text-[14px]">商品信息</Typography.Text>
        </Cell>
        {basicPriceType.value !== CalculatePriceInputBasicPrice.固定值 ? (
          <Cell width={90}>
            <Typography.Text className="text-[14px]">
              {basicPriceType.label}
            </Typography.Text>
          </Cell>
        ) : null}

        <Flex vertical gap={0} flex={1}>
          <Cell width="100%">
            <Typography.Text className="text-[14px]">
              平台控价规则
            </Typography.Text>
          </Cell>
          <Flex className="w-full">
            <Cell width={144} required>
              <Typography.Text className="text-center text-[14px]">
                控价范围
              </Typography.Text>
            </Cell>
            <Cell width={124} required>
              <Typography.Text className="text-[14px]">
                控价平台
              </Typography.Text>
            </Cell>
            <Cell width={310}>
              <Typography.Text className="text-[14px]">
                控价分销商
              </Typography.Text>
              <BatchControlDistributorModal
                onConfirm={handleDistributorConfirm}
              />
            </Cell>
            <Cell width={236}>
              <Typography.Text className="text-[14px]">
                控价有效期
              </Typography.Text>
              <Typography.Text className="text-description">
                （未添加代表长期有效）
              </Typography.Text>
              <Popover
                overlayClassName="w-[240px]"
                trigger="click"
                onOpenChange={onOpenTimeChange}
                content={
                  <RangePicker
                    allowClear
                    className="w-full"
                    size="small"
                    value={selectedTime}
                    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
                    //@ts-ignore
                    onChange={setSelectedTime}
                  />
                }
              >
                <FormOutlined className="text-description hover:cursor-pointer hover:!text-primary" />
              </Popover>
            </Cell>
            <Cell flex={1}>
              <Typography.Text>操作</Typography.Text>
            </Cell>
          </Flex>
        </Flex>
      </Flex>
      {data?.map((item) => {
        return (
          <Form.Item name={item.goodsSkuId} noStyle key={item.goodsSkuId}>
            <PriceDetail
              basicPriceType={basicPriceType}
              name={item.goodsSkuId}
            />
          </Form.Item>
        );
      })}
    </Flex>
  );
};

type CellProps = {
  width?: number | string;
  required?: boolean;
  flex?: number;
};

const Cell = (props: PropsWithChildren<CellProps>) => {
  const { children, required, width, flex } = props;
  return (
    <Flex
      style={{
        width,
      }}
      className="flex-shrink-0 border-b-[1px] border-r-[1px] px-[8px] py-[4px]"
      align="center"
      justify="center"
      flex={flex}
    >
      <Condition visible={required}>
        <Typography.Text className="text-[14px] text-error">*</Typography.Text>
      </Condition>
      {children}
    </Flex>
  );
};

const useStyles = createStyles(({ token }) => ({
  tableHeader: {
    backgroundColor: 'rgb(250, 250, 250)',
    position: 'sticky',
    top: -24,
    zIndex: 10,
  },
}));
