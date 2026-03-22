import type { RadioChangeEvent } from '@slt/base-ui';
import {
  ApiSelect,
  Condition,
  Flex,
  Form,
  RangeInputNumber,
  RangePicker,
  Select,
  Typography,
  Radio,
  type FormItemProps,
} from '@slt/base-ui';
import { toNumber, type CommonRecord } from '@slt/base-utils';
import { CalculatePriceInputBasicPrice } from '@slt/biz-ui';
import {
  basicDistributorMerchantSelectInput,
  basicPlatformTypeSelectInput,
} from '@slt/services';
import { createStyles } from 'antd-style';
import { isNil } from 'lodash-es';
import { useCallback, useMemo, type PropsWithChildren } from 'react';
import { ClientSelect } from '../../appConfigForm/formComponents/ClientSelect';
import {
  ControlDistributorType,
  getPriceFieldName,
} from '../setCommodityPriceModal/utils';
import { enumToOptions } from '@slt/utils';

type Props = {
  value?: CommonRecord;
  basicPriceType: {
    label: string;
    value: number;
  };
  name: string;
  onChange?: (value: CommonRecord) => void;
};

export const PriceDetail = (props: Props) => {
  const { value, basicPriceType, name } = props;

  const { styles, cx } = useStyles();

  const isEmpty = useMemo(() => {
    return !value?.controlPriceRangeList?.length;
  }, [value]);

  const form = Form.useFormInstance();

  const basePrice = useMemo(() => {
    return value?.[getPriceFieldName(basicPriceType.value)];
  }, [basicPriceType, value]);

  const clearControlDistributorArr = useCallback(
    (e: RadioChangeEvent, name: string, index: number) => {
      if (e.target.value === ControlDistributorType.全部分销商) {
        const allValues = form.getFieldsValue();
        const currentList = allValues[name]?.controlPriceRangeList || [];

        const updatedList = [...currentList];

        if (updatedList[index]) {
          delete updatedList[index].controlDistributorArr;
        }

        form.setFieldsValue({
          ...allValues,
          [name]: {
            ...allValues[name],
            controlPriceRangeList: updatedList,
          },
        });
      }
    },
    [form],
  );

  return (
    <Flex key={value?.goodsSpuId} className="w-full border-r-[1px]">
      <Flex
        vertical
        className={cx(
          'w-[162px] flex-shrink-0 border-b-[1px] border-r-[1px] p-[8px]',
          styles.hoverBg,
        )}
        justify="center"
      >
        <Typography.Text ellipsis title={value?.goodsNo}>
          商品编码：{value?.goodsNo}
        </Typography.Text>
        <Typography.Text ellipsis title={value?.goodsName}>
          商品名称：{value?.goodsName}
        </Typography.Text>
        <Typography.Text ellipsis title={value?.goodsSkuNo}>
          规格编码：{value?.goodsSkuNo}
        </Typography.Text>
        <Typography.Text ellipsis title={value?.goodsSkuName}>
          规格名称：{value?.goodsSkuName}
        </Typography.Text>
      </Flex>
      {basicPriceType.value !== CalculatePriceInputBasicPrice.固定值 ? (
        <Flex
          vertical
          className={cx(
            'w-[90px] flex-shrink-0 border-[0.5px] p-[8px]',
            styles.hoverBg,
          )}
          align="center"
          justify="center"
        >
          <Typography.Text ellipsis>
            {basePrice ? Number(basePrice).toFixed(2) : ''}
          </Typography.Text>
        </Flex>
      ) : null}
      <Flex className="w-full" vertical>
        <Form.List name={[name, 'controlPriceRangeList']}>
          {(fields, { add, remove }, { errors }) => {
            return (
              <Flex vertical flex={1}>
                <Flex vertical>
                  {fields.map((field, index) => {
                    const getAllControlPlatformArr = () => {
                      let tempArr: CommonRecord[] = [];
                      const length = fields?.length;
                      if (length) {
                        const allValue =
                          form.getFieldsValue()?.[name]?.controlPriceRangeList;
                        for (let i = 0; i < length; i++) {
                          if (i !== index) {
                            const item = allValue?.[i];
                            const controlPlatformArr = item?.controlPlatformArr;
                            if (controlPlatformArr) {
                              tempArr = [...tempArr, ...controlPlatformArr];
                            }
                          }
                        }
                      }
                      return tempArr.map((item) => item.value).join(',');
                    };

                    const selectedArr = getAllControlPlatformArr();

                    return (
                      <Flex
                        key={field.key}
                        className={cx('border-b-[1px]', styles.hoverBg)}
                      >
                        <FormItem
                          name={[index, 'controlPrice']}
                          width={144}
                          rules={[
                            {
                              validator: (_, value) => {
                                const valueStart = toNumber(value?.start);
                                const valueEnd = toNumber(value?.end);
                                if (isNil(valueStart) && isNil(valueEnd)) {
                                  return Promise.reject(
                                    '最低价、最高价至少设置1个',
                                  );
                                }
                                if (
                                  !isNil(valueStart) &&
                                  !isNil(valueEnd) &&
                                  valueStart > valueEnd
                                ) {
                                  return Promise.reject('最低价不能大于最高价');
                                }
                                return Promise.resolve();
                              },
                            },
                          ]}
                        >
                          <RangeInputNumber
                            precision={2}
                            startInputProps={{ size: 'small' }}
                            endInputProps={{ size: 'small' }}
                          />
                        </FormItem>

                        <FormItem
                          width={124}
                          name={[index, 'controlPlatformArr']}
                          rules={[
                            { required: true, message: '请选择控价平台' },
                          ]}
                        >
                          <ApiSelect
                            request={basicPlatformTypeSelectInput}
                            dropdownStyle={{
                              height: '200px',
                            }}
                            virtual
                            labelInValue
                            mode="multiple"
                            className="w-full"
                            size="small"
                            customizeOptions={(data) => {
                              return data
                                .filter((item) => item.value !== '60044')
                                .map((item) => {
                                  return (
                                    <Select.Option
                                      {...item}
                                      value={item.extra}
                                      key={item.extra}
                                      disabled={selectedArr.includes(
                                        item.extra.toString(),
                                      )}
                                    >
                                      {item.key}
                                    </Select.Option>
                                  );
                                });
                            }}
                          />
                        </FormItem>

                        <Flex
                          className="h-full px-[8px]"
                          vertical
                          justify="center"
                          style={{ width: '310px' }}
                        >
                          <Form.Item
                            name={[index, 'controlDistributorType']}
                            className="mb-[5px]"
                          >
                            <Radio.Group
                              className="w-full"
                              options={enumToOptions(ControlDistributorType)}
                              onChange={(e: RadioChangeEvent) => {
                                clearControlDistributorArr(e, name, index);
                              }}
                            />
                          </Form.Item>

                          <Form.Item
                            noStyle
                            dependencies={[
                              [
                                name,
                                'controlPriceRangeList',
                                index,
                                'controlDistributorType',
                              ],
                            ]}
                          >
                            {({ getFieldValue }) => {
                              const controlDistributorType = getFieldValue([
                                name,
                                'controlPriceRangeList',
                                index,
                                'controlDistributorType',
                              ]);

                              return (
                                <Condition
                                  visible={
                                    controlDistributorType !==
                                    ControlDistributorType.全部分销商
                                  }
                                >
                                  <Form.Item
                                    name={[index, 'controlDistributorArr']}
                                    className="mb-[5px]"
                                    rules={[
                                      {
                                        required: true,
                                        message: '请选择分销商',
                                      },
                                    ]}
                                  >
                                    <ClientSelect
                                      request={
                                        basicDistributorMerchantSelectInput
                                      }
                                      dropdownStyle={{
                                        height: '200px',
                                      }}
                                      params={{
                                        enable: true,
                                      }}
                                      labelInValue
                                      className="w-full"
                                      size="small"
                                      allowClear
                                      mode="multiple"
                                    />
                                  </Form.Item>
                                </Condition>
                              );
                            }}
                          </Form.Item>
                        </Flex>

                        <FormItem width={236} name={[index, 'limitTime']}>
                          <RangePicker
                            allowClear
                            className="w-full"
                            size="small"
                          />
                        </FormItem>

                        <Flex
                          flex={1}
                          className="px-[8px] py-[14px]"
                          align="center"
                          justify="center"
                        >
                          <Typography.Link
                            onClick={() => {
                              remove(index);
                            }}
                          >
                            删除
                          </Typography.Link>
                        </Flex>
                      </Flex>
                    );
                  })}
                </Flex>
                <Flex
                  className={cx(
                    'w-full border-b-[1px] px-[8px] py-[14px]',
                    styles.hoverBg,
                  )}
                >
                  <Typography.Link
                    onClick={() => {
                      add({
                        controlDistributorType:
                          ControlDistributorType.全部分销商,
                      });
                    }}
                  >
                    +添加控价规则
                  </Typography.Link>
                </Flex>
                <Condition visible={isEmpty}>
                  <div
                    className={cx(
                      'w-full flex-1 border-y-[0.5px]',
                      styles.hoverBg,
                    )}
                  />
                </Condition>
              </Flex>
            );
          }}
        </Form.List>
      </Flex>
    </Flex>
  );
};

const FormItem = (
  props: PropsWithChildren<{ width: number } & FormItemProps>,
) => {
  const { children, width, ...rest } = props;
  return (
    <Flex className="h-full px-[8px] py-[14px]" style={{ width }}>
      <Form.Item className="mb-0 flex flex-1 flex-col" {...rest}>
        {children}
      </Form.Item>
    </Flex>
  );
};

const useStyles = createStyles(({ token, css }) => ({
  hoverBg: css`
    &:hover {
      background-color: ${token.colorFillAlter};
    }
  `,
}));
