import {
  Button,
  Flex,
  Form,
  InputNumber,
  LinkButton,
  Modal,
  msgWarn,
  PopoverFormItem,
  Table,
  TableOperationGroup,
  Tag,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import { DefaultFareFormItem } from './DefaultFareFormItem';
import {
  type FareCalculateParams,
  type FareCalculateResultDTO,
  type PriceItem,
  type RegionItem,
  type RegionPriceItem,
} from '@slt/services';
import { DesignateRegionModal } from '@/components/biz/designateRegionModal/DesignateRegionModal';
import {
  inputNumberProps,
  priceInputNumberWidth,
  weightInputNumberWidth,
} from '@/constants/fare';
import { produce } from 'immer';
import { useStyles } from './styles';
import { useMutation } from '@slt/net-query';
import { useCallback, useMemo, useState } from 'react';
import { formatRegionName } from './utils';
import type { YTRequest } from '@slt/net';
import type { RegionTreeOption } from '@slt/biz-ui';
import { isNil } from 'lodash-es';
import { correctNumPrecision } from '@slt/base-utils';

const step = 0.0001;

interface Props {
  disabled?: boolean;
  mockCalculateFn: (
    data: FareCalculateParams,
  ) => YTRequest<FareCalculateResultDTO>;
}

export const FareCalculate = ({ mockCalculateFn, disabled }: Props) => {
  const form = Form.useFormInstance();
  const { styles } = useStyles();

  const [mockWeight, setMockWeight] = useState<number | undefined>();

  const fareCalculate = Form.useWatch('fareCalculate', form);
  const limitRegionList = Form.useWatch('limitRegionList', form);

  /** 指定地区运费和限售区域区域互斥 */
  const regionKeys = useMemo(() => {
    const keys: string[] = [];

    [...(limitRegionList || []), ...(fareCalculate || [])]?.forEach(
      (item: any) => {
        const regionKeys =
          item.regionList?.map(
            (region: RegionItem) =>
              region.districtId || region.cityId || region.provinceId,
          ) || [];

        keys.push(...regionKeys);
      },
    );

    return keys;
  }, [fareCalculate, limitRegionList]);

  const handleAddWeightRange = (index: number) => {
    const fareCalculate = form.getFieldValue('fareCalculate');

    const lastPriceItem = fareCalculate[index].priceList?.at(-1);
    const value = produce(fareCalculate, (draft: any) => {
      draft[index].priceList.push({
        presetWeight: false,
        weightStart: !isNil(lastPriceItem?.weightEnd)
          ? correctNumPrecision(Number(lastPriceItem?.weightEnd) + step)
          : undefined,
      });
    });

    form.setFieldValue('fareCalculate', value);
  };

  const handleDeleteWeightRange = (index: number, priceIndex: number) => {
    Modal.confirm({
      title: '提示',
      content: '要删除此重量范围吗？',
      onOk: () => {
        const fareCalculate = form.getFieldValue('fareCalculate');
        const value = produce(fareCalculate, (draft: any) => {
          draft[index].priceList.splice(priceIndex, 1);
        });

        form.setFieldValue('fareCalculate', value);

        validateAllWeightRange(index);
      },
    });
  };

  const handleDeleteRegion = (index: number) => {
    Modal.confirm({
      title: '提示',
      content: '要删除此指定地区运费吗？',
      onOk: () => {
        const fareCalculate = form.getFieldValue('fareCalculate');
        const value = produce(fareCalculate, (draft: any) => {
          draft.splice(index, 1);
        });

        form.setFieldValue('fareCalculate', value);
      },
    });
  };

  const handleAddRegion = (value: RegionItem[]) => {
    const fareCalculate = form.getFieldValue('fareCalculate') || [];
    const newValue = produce(fareCalculate, (draft: any) => {
      draft.push({
        regionList: value,
        priceList: [{ presetWeight: true }],
      });
    });

    form.setFieldValue('fareCalculate', newValue);
  };

  const handleEditRegion = (index: number, value: RegionItem[]) => {
    const fareCalculate = form.getFieldValue('fareCalculate');
    const newValue = produce(fareCalculate, (draft: any) => {
      draft[index].regionList = value;
    });

    form.setFieldValue('fareCalculate', newValue);
  };

  const validateWeightRange = ({ fullField }: any, value: number) => {
    const [listName, index, priceListName, priceIndex, field] =
      fullField.split('.');
    const priceList =
      form.getFieldValue([listName, index, priceListName]) || [];
    const currentRange = priceList[priceIndex];

    // 检查当前范围的起始值和结束值
    if (field === 'weightStart') {
      if (
        currentRange.weightEnd !== undefined &&
        value >= currentRange.weightEnd
      ) {
        return Promise.reject('起始重量必须小于结束重量');
      }
    }
    if (field === 'weightEnd') {
      if (
        currentRange.weightStart !== undefined &&
        value <= currentRange.weightStart
      ) {
        return Promise.reject('结束重量必须大于起始重量');
      }
    }

    // 检查与其他范围是否有交叉
    for (let i = 0; i < priceList.length; i++) {
      if (i === Number(priceIndex) || priceList[i].presetWeight) {
        continue;
      }

      const range = priceList[i];
      if (
        typeof range.weightStart !== 'number' ||
        typeof range.weightEnd !== 'number'
      ) {
        continue;
      }

      if (
        field === 'weightStart' &&
        value === range.weightStart &&
        currentRange.weightEnd === range.weightEnd
      ) {
        return Promise.reject('重量范围不能与其他范围交叉');
      }

      if (
        field === 'weightEnd' &&
        currentRange.weightStart === range.weightStart &&
        value === range.weightEnd
      ) {
        return Promise.reject('重量范围不能与其他范围交叉');
      }

      if (value >= range.weightStart && value < range.weightEnd) {
        return Promise.reject('重量范围不能与其他范围交叉');
      }
    }

    return Promise.resolve();
  };

  // 触发重量范围交叉校验
  const validateAllWeightRange = (index: number) => {
    const priceList = form.getFieldValue(['fareCalculate', index, 'priceList']);
    const validateFields: (string | number)[][] = [];

    for (let i = 0; i < priceList.length; i++) {
      if (typeof priceList[i]?.weightStart === 'number') {
        validateFields.push([
          'fareCalculate',
          index,
          'priceList',
          i,
          'weightStart',
        ]);
      }

      if (typeof priceList[i]?.weightEnd === 'number') {
        validateFields.push([
          'fareCalculate',
          index,
          'priceList',
          i,
          'weightEnd',
        ]);
      }
    }

    form.validateFields(validateFields);
  };

  const { mutate } = useMutation(mockCalculateFn);

  // 模拟计算
  const handleMockCalculate = async () => {
    if (!mockWeight) {
      msgWarn('请先输入重量');
      return;
    }

    // 校验默认运费
    form
      .validateFields([['defaultFare'], ['fareCalculate']], {
        recursive: true,
      })
      .then(async () => {
        const { defaultFare, calculateMethod, fareCalculate } =
          form.getFieldsValue() ?? {};

        const defaultFareData: RegionPriceItem = {
          preset: true,
          priceList: [
            {
              presetWeight: true,
              ...defaultFare,
            },
          ],
        };

        const regionFareData: RegionPriceItem[] =
          fareCalculate?.map((item: any) => ({
            preset: false,
            ...item,
          })) ?? [];

        const { success, data } = await mutate({
          weight: mockWeight,
          calculateMethod,
          regionPriceList: [defaultFareData, ...regionFareData],
        });

        if (success && data) {
          const defaultFare = data.regionPriceList.find((item) => item.preset);
          const regionFare = data.regionPriceList.filter(
            (item) => !item.preset,
          );

          form.setFieldValue(
            ['defaultFare', 'resultAmount'],
            defaultFare?.priceList?.[0].resultAmount,
          );

          regionFare.forEach((item, index) => {
            item.priceList.forEach((priceItem, priceIndex) => {
              form.setFieldValue(
                [
                  'fareCalculate',
                  index,
                  'priceList',
                  priceIndex,
                  'resultAmount',
                ],
                priceItem.resultAmount,
              );
            });
          });
        }
      })
      .catch(() => {
        //
      });
  };

  /**复制 */
  const handleCopy = useCallback(
    (index: number) => {
      const fareCalculate = form.getFieldValue('fareCalculate');
      const priceItem = fareCalculate[index] || {};
      const value = produce(fareCalculate, (draft: any) => {
        draft.push({
          ...priceItem,
          regionList: [],
        });
      });

      form.setFieldValue('fareCalculate', value);
    },
    [form],
  );

  const columns: TableColumnType<any>[] = [
    {
      title: '指定地区',
      key: 'regionList',
      width: 400,
      render: (_: any, _record: any, index: number) => {
        const value: RegionItem[] = form.getFieldValue([
          'fareCalculate',
          index,
          'regionList',
        ]);

        const regionName = formatRegionName(value);

        return (
          <Typography.Paragraph
            className="!mb-0 w-full"
            ellipsis={{ rows: 2, tooltip: true }}
          >
            {regionName}
          </Typography.Paragraph>
        );
      },
    },
    {
      title: '重量范围（kg）',
      key: 'priceList',
      width: 280,
      render: (_: any, __: any, index: number) => {
        const priceList: PriceItem[] =
          form.getFieldValue(['fareCalculate', index, 'priceList']) || [];

        return (
          <Flex
            vertical={priceList.length > 1}
            justify={priceList.length > 1 ? undefined : 'space-between'}
            align={priceList.length > 1 ? undefined : 'center'}
            gap={4}
          >
            <Flex vertical gap={4}>
              {priceList.map((item, priceIndex) => {
                if (item.presetWeight) {
                  return (
                    <Typography.Text className="leading-8 text-description">
                      默认，不限制重量
                    </Typography.Text>
                  );
                }

                return (
                  <Flex key={priceIndex} gap={4}>
                    <PopoverFormItem
                      name={[index, 'priceList', priceIndex, 'weightStart']}
                      rules={[
                        { required: true, message: '请输入起始重量' },
                        { validator: validateWeightRange },
                      ]}
                    >
                      <InputNumber
                        placeholder="请输入"
                        {...inputNumberProps.weight}
                        style={{ width: weightInputNumberWidth }}
                        disabled={disabled}
                        onBlur={() => {
                          validateAllWeightRange(index);
                        }}
                      />
                    </PopoverFormItem>
                    <Typography.Text className="font-[monospace] leading-8">
                      -
                    </Typography.Text>
                    <PopoverFormItem
                      name={[index, 'priceList', priceIndex, 'weightEnd']}
                      rules={[
                        { required: true, message: '请输入结束重量' },
                        { validator: validateWeightRange },
                      ]}
                    >
                      <InputNumber
                        placeholder="请输入"
                        {...inputNumberProps.weight}
                        style={{ width: weightInputNumberWidth }}
                        disabled={disabled}
                        onBlur={() => {
                          validateAllWeightRange(index);
                        }}
                      />
                    </PopoverFormItem>
                    {!disabled ? (
                      <Typography.Link
                        className="ml-base flex-none leading-8"
                        onClick={() =>
                          handleDeleteWeightRange(index, priceIndex)
                        }
                      >
                        删除
                      </Typography.Link>
                    ) : null}
                  </Flex>
                );
              })}
            </Flex>
            {!disabled ? (
              <Flex>
                <Typography.Link onClick={() => handleAddWeightRange(index)}>
                  添加重量范围
                </Typography.Link>
              </Flex>
            ) : null}
          </Flex>
        );
      },
    },
    {
      title: '首重（kg）',
      key: 'firstWeight',
      render: (_: any, __: any, index: number) => {
        const priceList: PriceItem[] =
          form.getFieldValue(['fareCalculate', index, 'priceList']) || [];

        return (
          <Flex
            vertical
            gap={4}
            className={!disabled && priceList.length > 1 ? 'mb-md' : ''}
          >
            {priceList.map((item, priceIndex) => {
              return (
                <PopoverFormItem
                  key={priceIndex}
                  name={[index, 'priceList', priceIndex, 'firstWeight']}
                  rules={[{ required: true, message: '请输入首重' }]}
                >
                  <InputNumber
                    placeholder="请输入"
                    disabled={disabled}
                    {...inputNumberProps.weight}
                    style={{ width: weightInputNumberWidth }}
                  />
                </PopoverFormItem>
              );
            })}
          </Flex>
        );
      },
    },
    {
      title: '首重运费（元）',
      key: 'firstFare',
      render: (_: any, __: any, index: number) => {
        const priceList: PriceItem[] =
          form.getFieldValue(['fareCalculate', index, 'priceList']) || [];

        return (
          <Flex
            vertical
            gap={4}
            className={!disabled && priceList.length > 1 ? 'mb-md' : ''}
          >
            {priceList.map((item, priceIndex) => {
              return (
                <PopoverFormItem
                  key={priceIndex}
                  name={[index, 'priceList', priceIndex, 'firstFare']}
                  rules={[{ required: true, message: '请输入首重运费' }]}
                >
                  <InputNumber
                    placeholder="请输入"
                    {...inputNumberProps.price}
                    disabled={disabled}
                    style={{ width: priceInputNumberWidth }}
                  />
                </PopoverFormItem>
              );
            })}
          </Flex>
        );
      },
    },
    {
      title: '续重（kg）',
      key: 'renewWeight',
      render: (_: any, __: any, index: number) => {
        const priceList: PriceItem[] =
          form.getFieldValue(['fareCalculate', index, 'priceList']) || [];

        return (
          <Flex
            vertical
            gap={4}
            className={!disabled && priceList.length > 1 ? 'mb-md' : ''}
          >
            {priceList.map((item, priceIndex) => {
              return (
                <PopoverFormItem
                  key={priceIndex}
                  name={[index, 'priceList', priceIndex, 'renewWeight']}
                  rules={[{ required: true, message: '请输入续重' }]}
                >
                  <InputNumber
                    placeholder="请输入"
                    {...inputNumberProps.weight}
                    disabled={disabled}
                    style={{ width: weightInputNumberWidth }}
                  />
                </PopoverFormItem>
              );
            })}
          </Flex>
        );
      },
    },
    {
      title: '续重运费（元）',
      key: 'renewFare',
      render: (_: any, __: any, index: number) => {
        const priceList: PriceItem[] =
          form.getFieldValue(['fareCalculate', index, 'priceList']) || [];

        return (
          <Flex
            vertical
            gap={4}
            className={!disabled && priceList.length > 1 ? 'mb-md' : ''}
          >
            {priceList.map((item, priceIndex) => {
              return (
                <PopoverFormItem
                  key={priceIndex}
                  name={[index, 'priceList', priceIndex, 'renewFare']}
                  rules={[{ required: true, message: '请输入续重运费' }]}
                >
                  <InputNumber
                    placeholder="请输入"
                    {...inputNumberProps.price}
                    disabled={disabled}
                    style={{ width: priceInputNumberWidth }}
                  />
                </PopoverFormItem>
              );
            })}
          </Flex>
        );
      },
    },
    {
      title: '',
      key: 'resultAmount',
      width: 100,
      render: (_: any, __: any, index: number) => {
        const priceList: PriceItem[] =
          form.getFieldValue(['fareCalculate', index, 'priceList']) || [];

        return (
          <Flex
            vertical
            align="start"
            gap={4}
            className={!disabled && priceList.length > 1 ? 'mb-md' : ''}
          >
            {priceList.map((_, priceIndex) => {
              const resultAmount = form.getFieldValue([
                'fareCalculate',
                index,
                'priceList',
                priceIndex,
                'resultAmount',
              ]);

              return resultAmount ? (
                <Tag
                  key={priceIndex}
                  bordered={false}
                  color="processing"
                  className="leading-7"
                >
                  {resultAmount}
                </Tag>
              ) : (
                <div className="h-xl" />
              );
            })}
          </Flex>
        );
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_: any, __: any, index: number) => {
        const regionList = form.getFieldValue([
          'fareCalculate',
          index,
          'regionList',
        ]);

        const currentRegionKeys: string[] =
          regionList?.map(
            (region: RegionItem) =>
              region.districtId || region.cityId || region.provinceId,
          ) ?? [];

        const disabledValue = regionKeys?.filter(
          (key) => !currentRegionKeys?.includes(key),
        );

        const defaultValue = regionList?.map((item: RegionItem) => {
          const value: RegionTreeOption[] = [
            {
              value: item.provinceId,
              label: item.province,
            },
          ];

          if (item.cityId && item.city) {
            value.push({
              value: item.cityId,
              label: item.city,
            });

            if (item.districtId && item.district) {
              value.push({
                value: item.districtId,
                label: item.district,
              });
            }
          }

          return value;
        });

        return (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <Typography.Link onClick={() => handleDeleteRegion(index)}>
                    删除
                  </Typography.Link>
                ),
                key: 'delete',
                show: !disabled,
              },
              {
                label: (
                  <DesignateRegionModal
                    title="运费指定地区"
                    trigger={<Typography.Link>修改地区</Typography.Link>}
                    defaultValue={defaultValue}
                    disabledValue={disabledValue}
                    onChange={(value) => handleEditRegion(index, value)}
                  />
                ),
                key: 'update',
                show: !disabled,
              },
              {
                label: (
                  <Typography.Link onClick={() => handleCopy(index)}>
                    复制
                  </Typography.Link>
                ),
                key: 'copy',
                show: !disabled,
              },
            ]}
          />
        );
      },
    },
  ];

  return (
    <Flex vertical className="pt-[6px]">
      <Typography.Text className="mb-xs text-description">
        除指定地区外，其余地区运费采用：“默认运费”
      </Typography.Text>
      <Form.Item label="默认运费" required style={{ marginBottom: 0 }}>
        <DefaultFareFormItem
          disabled={disabled}
          mockWeight={mockWeight}
          setMockWeight={setMockWeight}
          onMockCalculate={handleMockCalculate}
        />
      </Form.Item>
      <Flex gap={24} align="center" className="py-xs">
        <Typography.Text>指定地区运费</Typography.Text>
        {!disabled ? (
          <DesignateRegionModal
            title="运费指定地区"
            trigger={<LinkButton sceneType="add">添加地区</LinkButton>}
            disabledValue={regionKeys}
            onChange={handleAddRegion}
          />
        ) : null}
      </Flex>
      <Form.List name="fareCalculate">
        {(fields) => (
          <Table
            id="1732796785154"
            className={styles.fareCalculateStyle}
            resizableHeader={false}
            columnsSetting={false}
            dataSource={fields}
            columns={columns}
            pagination={false}
            rowKey={(field) => field.key}
          />
        )}
      </Form.List>
    </Flex>
  );
};
