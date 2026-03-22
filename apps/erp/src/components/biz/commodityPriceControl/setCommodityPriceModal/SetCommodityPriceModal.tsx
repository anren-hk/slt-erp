import {
  Alert,
  Button,
  Flex,
  Form,
  Modal,
  msgSuccess,
  Typography,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import {
  CalculatePriceInput,
  CalculatePriceInputBasicPrice,
  type CalculatePrice,
} from '@slt/biz-ui';
import { net } from '@slt/net';
import { useMutation } from '@slt/net-query';
import {
  basicGoodsPriceControlDetail,
  basicGoodsPriceControlSetting,
} from '@slt/services';
import dayjs from 'dayjs';
import { useCallback, useEffect, useMemo, type ReactNode } from 'react';
import { SetPriceFakeTable } from '../setPriceFakeTable/SetPriceFakeTable';
import {
  calculateOptions,
  checkFormulaCanCalc,
  ControlDistributorType,
  getBasicPriceType,
  getRealPrice,
  priceTypeOptions,
} from './utils';
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';

type Props = {
  open: boolean;
  isAdd: boolean;
  distributionSpuIds?: string[];
  onClose: () => void;
  reloadTable: () => void;
};

export const SetCommodityPriceModal = (props: Props) => {
  const { open, distributionSpuIds, isAdd, onClose, reloadTable } = props;

  const [batchSetForm] = Form.useForm<CommonRecord>();

  const basicPrice = Form.useWatch(['lowestPrice', 'basicPrice'], batchSetForm);

  const [form] = Form.useForm<CommonRecord>();

  const onLowestPriceChange = useCallback(
    async (value: CalculatePrice) => {
      const highestPrice = await batchSetForm.getFieldValue('highestPrice');
      // 当最低价价格类型切换时，最高价价格类型也跟着切换
      if (highestPrice?.basicPrice !== value?.basicPrice) {
        batchSetForm.setFieldValue('highestPrice', {
          operator: calculateOptions[0].value,
          percentage: 100,
          ...highestPrice,
          basicPrice: value?.basicPrice,
        });
      }
    },
    [batchSetForm],
  );

  const {
    data: detailData,
    isMutating,
    mutate: fetchDetail,
  } = useMutation(basicGoodsPriceControlDetail, {
    mutationOptions: {
      onSuccess: (data) => {
        const initValue = data?.data?.reduce((prev, curr) => {
          const { controlPriceRangeList, ...rest } = curr;

          const getLimitTime = (startTime: string, endTime: string) => {
            if (
              endTime.includes('2099-12-31') &&
              (dayjs(startTime).isBefore(dayjs(), 'day') ||
                dayjs(startTime).isSame(dayjs(), 'day'))
            ) {
              return undefined;
            } else {
              return [dayjs(startTime), dayjs(endTime)];
            }
          };

          const getControlPriceRangeList = () => {
            if (controlPriceRangeList) {
              return controlPriceRangeList?.map((item: CommonRecord) => {
                return {
                  controlPrice: {
                    start: item?.controlPriceStart,
                    end: item?.controlPriceEnd,
                  },
                  controlPlatformArr: item?.controlPlatformList?.map(
                    (platformItem: CommonRecord) => ({
                      label: platformItem?.name,
                      value: platformItem?.code,
                    }),
                  ),
                  limitTime: getLimitTime(
                    item?.limitStartTime,
                    item?.limitEndTime,
                  ),
                  controlDistributorArr: item?.controlDistributorList?.map(
                    (item: CommonRecord) => ({
                      label: item?.merchantCustomName,
                      value: item?.id,
                    }),
                  ),
                  controlDistributorType: item?.controlDistributorType,
                  id: item?.id,
                };
              });
            }
            if (isAdd) {
              return [
                {
                  controlDistributorType: ControlDistributorType.全部分销商,
                },
              ];
            }
          };

          prev[curr.goodsSkuId] = {
            ...rest,
            controlPriceRangeList: getControlPriceRangeList(),
          };
          return prev;
        }, {});
        form.setFieldsValue(initValue ?? {});
      },
    },
  });

  useEffect(() => {
    if (distributionSpuIds?.length && open) {
      form.resetFields();
      batchSetForm.resetFields();
      fetchDetail({ goodsSpuIds: distributionSpuIds });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, distributionSpuIds]);

  const onClickToBatchSet = useCallback(() => {
    const { lowestPrice, highestPrice } = batchSetForm.getFieldsValue();
    const values = form.getFieldsValue();
    const newValues: CommonRecord = {};
    // 校验 当选择公式计算，即非固定值选项时，校验公式是否可计算
    const checkCanCalc = checkFormulaCanCalc(lowestPrice, highestPrice);
    if (!checkCanCalc) {
      // 都不能计算，不回填
      return;
    }

    Object.keys(values).map((key) => {
      const value = values[key];
      newValues[key] = {
        ...value,
        controlPriceRangeList: value?.controlPriceRangeList?.map(
          (item: CommonRecord) => {
            const { start, end } = item?.controlPrice ?? {};
            const priceRange =
              getRealPrice(
                lowestPrice?.basicPrice,
                value,
                lowestPrice,
                highestPrice,
              ) ?? {};
            return {
              ...item,
              // 如果新的范围价没返回，则取原来的范围价
              controlPrice: {
                start: 'start' in priceRange ? priceRange.start : start,
                end: 'end' in priceRange ? priceRange.end : end,
              },
            };
          },
        ),
      };
    });
    form.setFieldsValue(newValues);
    setTimeout(() => {
      const nameList = Object.keys(values).reduce((prev: string[], key) => {
        return [
          ...(newValues[key]?.controlPriceRangeList?.map(
            (item: CommonRecord, index: number) => {
              return [key, 'controlPriceRangeList', index, 'controlPrice'];
            },
          ) ?? []),
          ...prev,
        ];
      }, []);
      form.validateFields(nameList);
    }, 0);
  }, [batchSetForm, form]);

  const onClickOk = useCallback(() => {
    form.submit();
  }, [form]);

  const onSubmit = useCallback(
    async (values: CommonRecord) => {
      const newArr = Object.keys(values).map((key) => {
        const tempValue = values[key];
        return {
          goodsPriceControlId: tempValue?.goodsPriceControlId,
          distributionSpuId: tempValue?.distributionSpuId,
          distributionSkuId: tempValue?.distributionSkuId,
          goodsSpuId: tempValue?.goodsSpuId,
          goodsSkuId: tempValue?.goodsSkuId,
          controlPriceRangeList:
            tempValue?.controlPriceRangeList?.map((item: CommonRecord) => {
              return {
                controlPriceStart: item?.controlPrice?.start,
                controlPriceEnd: item?.controlPrice?.end,
                controlPlatformArr: item?.controlPlatformArr?.map(
                  (item: CommonRecord) => item.value,
                ),
                controlDistributorType: item?.controlDistributorType,
                controlDistributorArr: item?.controlDistributorArr?.map(
                  (item: CommonRecord) => item.value,
                ),
                limitStartTime:
                  dayjs(item?.limitTime?.[0]).format('YYYY-MM-DD') +
                  ' 00:00:00',
                limitEndTime:
                  dayjs(item?.limitTime?.[1] ?? '2099-12-31').format(
                    'YYYY-MM-DD',
                  ) + ' 23:59:59',
                id: item?.id,
              };
            }) ?? [],
        };
      });
      const response = await net.fetch(
        basicGoodsPriceControlSetting({ priceControlRequests: newArr }),
      );
      if (response.success) {
        msgSuccess('设置成功');
        reloadTable();
        onClose();
      }
    },
    [onClose, reloadTable],
  );

  const { costVisible } = useCostAuthContext();

  const priceTypeOptionsWithAuth = useMemo(() => {
    // 如果没有成本查看权限，则去掉最低售价、固定成本价
    if (!costVisible) {
      return priceTypeOptions.filter((item) => {
        return item.label !== '固定成本价';
      });
    }
    return priceTypeOptions;
  }, [costVisible]);

  return (
    <Modal
      title="设置商品控价"
      type="edit"
      size="xl"
      open={open}
      width={1162}
      onOk={onClickOk}
      onCancel={onClose}
    >
      <Alert
        showIcon
        message="仅支持对自有商品设置控价，分销商品继承供应商的控价规则。平台订单破价后，会自动打上【低于控价】【高于控价】标签。"
      />
      <Title
        title="批量设置"
        description="（支持通过固定金额、最低售价、标准售价、基础分销价、成本价、定价六种方式快速设置所选商品的控价范围）"
      />
      <Form
        form={batchSetForm}
        enableUnsavedWarning={false}
        initialValues={{
          lowestPrice: {
            basicPrice: CalculatePriceInputBasicPrice.固定值,
          },
          highestPrice: {
            basicPrice: CalculatePriceInputBasicPrice.固定值,
          },
        }}
      >
        <Flex gap={8}>
          <Flex vertical gap={8}>
            <Form.Item
              className="mb-0"
              name="lowestPrice"
              label={
                <Typography.Text className="text-warning">
                  最低价
                  <Typography.Text className="text-text"> = </Typography.Text>
                </Typography.Text>
              }
            >
              <CalculatePriceInput
                priceTypeOptions={priceTypeOptionsWithAuth}
                calculateOptions={calculateOptions}
                onChange={onLowestPriceChange}
              />
            </Form.Item>
            <Form.Item
              className="mb-0"
              name="highestPrice"
              label={
                <Typography.Text className="text-error">
                  最高价
                  <Typography.Text className="text-text"> = </Typography.Text>
                </Typography.Text>
              }
            >
              <CalculatePriceInput
                priceTypeOptions={priceTypeOptionsWithAuth}
                calculateOptions={calculateOptions}
                basicPriceSelectProps={{ disabled: true }}
              />
            </Form.Item>
          </Flex>
          <Flex align="end">
            <Button type="primary" onClick={onClickToBatchSet}>
              确定
            </Button>
          </Flex>
        </Flex>
      </Form>
      <Title
        title="控价设置结果"
        description="（最终以规格上的“控价范围”为准）"
      />
      <Form form={form} enableUnsavedWarning={false} onFinish={onSubmit}>
        <SetPriceFakeTable
          basicPriceType={getBasicPriceType(basicPrice)}
          data={detailData?.data}
        />
      </Form>
    </Modal>
  );
};

type TitleProps = {
  title: ReactNode;
  description: ReactNode;
};

const Title = (props: TitleProps) => {
  const { title, description } = props;
  return (
    <Flex className="py-[12px]" gap={8} align="center">
      <Typography.Text className="text-[16px] font-[500]">
        {title}
      </Typography.Text>
      <Typography.Text className="text-description">
        {description}
      </Typography.Text>
    </Flex>
  );
};
