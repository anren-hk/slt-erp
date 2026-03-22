import { useDistributionLevelPriceConfig } from '@/hooks/data/useDistributionLevelPriceConfig';
import {
  ColumnWidth,
  Condition,
  DeleteOutlined,
  EditableTable,
  Flex,
  Form,
  InputNumber,
  inputNumberProps,
  message,
  PlusOutlined,
  SysTooltip,
  Typography,
  type EditableTableColumnType,
  type EditableTableRef,
  type RcTableReference,
  MAX_AUTO_CORRECT_IMAGE_SIZE,
  type NewUploadFile,
} from '@slt/base-ui';
import {
  echoUploadImg,
  maxInputPrice,
  maxInputWeight,
  ResourceAssociateEnum,
  type DistributionLevel,
} from '@slt/utils';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type LegacyRef,
  type MutableRefObject,
  type RefObject,
} from 'react';
import { v4 as uuidv4 } from 'uuid';
import { BatchModify } from './BatchModify';
import {
  LevelDistributionPrice,
  type CalculatePriceValue,
} from './LevelDistributionPrice';
import {
  calcPriceByLevelPriceSetting,
  calcRowLevelPrice,
  formatInitialDistributionSku,
  type DistributionSkuType,
} from './utils';
import { isNil, toNumber } from 'lodash-es';
import { GoodsSelect } from './GoodsSelect';
import {
  basicGoodsCombinationGoodsInfoId,
  type DistributionSku,
} from '@slt/services';
import { SelectPackages } from '@/components/biz';
import { useQuery } from '@slt/net-query';
import type { GoodsStoreInfoFormValues } from './GoodsStoreInfoForm';
import { useGoodsStoreInfoContext } from '../context';
import type { CommonRecord } from '@slt/base-utils';
import { useAuthCheckMap } from '@/hooks/useAuthCheckMap';
import { DistributionSkuCode } from './DistributionSkuCode';
import type { CombinationGoodsFormData } from '@/pages/combinationGoodsDetail/types';
import { PriceType } from '@/pages/combinationGoodsDetail/components/keyInfo/PriceInput';
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';

interface Props {
  pricingPriceRef: MutableRefObject<number | undefined>;
  type: 'add' | 'edit' | 'view';
  goodsId?: string;
  editableTableRef: RefObject<EditableTableRef>;
  isComboGoods: boolean;
  isDistributedGoods: boolean;
  redistributionStatus?: number;
  value?: Record<string, any>[];
  onChange?: (value: Record<string, any>[]) => void;
  isView?: boolean;
  importSkuListRef: MutableRefObject<Map<string, DistributionSkuType>>;
}

export const SpecificationDetails = (props: Props) => {
  const {
    pricingPriceRef,
    type,
    goodsId,
    isComboGoods,
    isDistributedGoods,
    redistributionStatus,
    value = [],
    editableTableRef,
    onChange,
    importSkuListRef,
    isView = false,
  } = props;

  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);

  const skuCodeRef = useRef<Record<string, string>>({});

  const { levelPriceConfig, reloadLevelPriceConfig } =
    useDistributionLevelPriceConfig({ type: 2 });

  const { data: comboGoodsDetail, isLoading: comboGoodsDetailLoading } =
    useQuery<CombinationGoodsFormData>(
      basicGoodsCombinationGoodsInfoId({ id: goodsId! }),
      {
        queryOptions: {
          enabled: isComboGoods && !!goodsId,
        },
      },
    );

  const { weightDisabled, standardPriceDisabled } = useMemo(() => {
    return {
      weightDisabled: comboGoodsDetail?.weightSource === PriceType.AUTO,
      standardPriceDisabled:
        comboGoodsDetail?.standardPriceSource === PriceType.AUTO,
    };
  }, [comboGoodsDetail]);

  const form = Form.useFormInstance<GoodsStoreInfoFormValues>();

  const { platformInfo } = useGoodsStoreInfoContext();

  const { batchSetRevealWhileEditing } = useCostAuthContext();

  const distributionSpuCode = Form.useWatch(['distributionSpuCode'], form);
  const distributionSpuName = Form.useWatch(['distributionSpuName'], form);
  const resource = Form.useWatch(['resource'], form);

  const { authCheckMap } = useAuthCheckMap();
  const priceValidator = useMemo(() => {
    return {
      validator: (_: unknown, value: number) => {
        // 新增时使用导入的商品商品定价；编辑使用铺货资料上的
        const price =
          type === 'add' ? pricingPriceRef.current : platformInfo?.pricingPrice;
        if (
          !isNil(price) &&
          !isNil(value) &&
          toNumber(value) > toNumber(price)
        ) {
          return Promise.reject(new Error(`不能超过定价${price}`));
        } else {
          return Promise.resolve();
        }
      },
    };
  }, [platformInfo?.pricingPrice, pricingPriceRef, type]);

  const handleBatchModify = useCallback(
    (key: string, val: number) => {
      if (key === 'costPrice') {
        // 直接修改显示全部
        batchSetRevealWhileEditing(value, 'key', true);
      }

      onChange?.([
        ...value.map((item) => {
          const newItem = { ...item, [key]: val };

          if (
            ['basicDistributionPrice', 'lowestPrice', 'standardPrice'].includes(
              key,
            ) &&
            levelPriceConfig
          ) {
            calcRowLevelPrice(
              key as any,
              newItem,
              levelPriceConfig as Record<
                DistributionLevel,
                CalculatePriceValue
              >,
            );
          }

          return newItem;
        }),
      ]);
    },
    [onChange, value, batchSetRevealWhileEditing, levelPriceConfig],
  );

  const handleRowLevelPriceChange = useCallback(
    (
      type: 'basicDistributionPrice' | 'lowestPrice' | 'standardPrice',
      rowIndex?: number,
    ) => {
      if (!levelPriceConfig) {
        return;
      }

      setTimeout(() => {
        onChange?.(
          value.map((item, index) => {
            const newItem = { ...item };

            if (rowIndex === index) {
              calcRowLevelPrice(
                type,
                newItem,
                levelPriceConfig as Record<
                  DistributionLevel,
                  CalculatePriceValue
                >,
              );
            }

            return newItem;
          }),
        );
      });
    },
    [levelPriceConfig, value, onChange],
  );

  const columns = useMemo((): EditableTableColumnType<CommonRecord>[] => {
    return [
      {
        title: '规格图',
        dataIndex: 'imageUrl',
        key: 'imageUrl',
        valueType: 'singleImageUpload',
        fieldProps: {
          readonly: isView,
          noClick: true,
          customUploadType: {
            'image/png': ['.png'],
            'image/jpeg': ['.jpg', '.jpeg'],
          },
          maxSingleSize: MAX_AUTO_CORRECT_IMAGE_SIZE,
          checkAfterUpload: true,
          checkRules: {
            acceptSuffix: ['.png', '.jpg', '.jpeg'],
            maxSize: 10,
          },
          extraElementRender: (props: any) => (
            <SelectPackages
              {...props}
              resourceType={ResourceAssociateEnum.平台铺货资料}
              createRelatedAuthId="2110"
              accept={['.png', '.jpg', '.jpeg']}
              basicInfo={{
                id: '',
                code: distributionSpuCode,
                name: distributionSpuName,
              }}
              checkboxMode="single"
              relatedPackage={resource}
              onRelatedPackage={(data) => {
                if (data[0]) {
                  form.setFieldValue('resource', {
                    id: data[0].resourceId,
                    name: data[0].resourceName,
                  });

                  if (data[0].cover) {
                    if (data[0].mainPicList.length) {
                      form.setFieldValue(
                        'mainImage',
                        data[0].mainPicList.map((item) =>
                          echoUploadImg(item.url),
                        ),
                      );
                      if (data[0].detailPicList.length) {
                        form.setFieldValue(
                          'detailImage',
                          data[0].detailPicList.map((item) =>
                            echoUploadImg(item.url),
                          ),
                        );
                      }
                    }
                  }
                }

                return true;
              }}
            />
          ),
        },
        formItemProps: {
          rules: [
            {
              validator: (_, value: NewUploadFile[]) => {
                if (!value) {
                  return Promise.resolve();
                }

                if (
                  value?.some((item) => item?.checkedInfo?.result === false) ||
                  value?.some((item) => item?.isCorrected)
                ) {
                  // 需要占位，不让无法撑开formItem
                  return Promise.reject(new Error('\u200B'));
                }

                return Promise.resolve();
              },
            },
          ],
        },
      },
      {
        title: '规格编码',
        titleRender: (text) => (
          <Flex gap={4}>
            <Typography.Text type="danger">*</Typography.Text>
            {text}
          </Flex>
        ),
        key: 'distributionSkuCode',
        valueType: 'input',
        fieldProps: {
          maxLength: 50,
        },
        renderFormItem: (record, index) => {
          return (
            <DistributionSkuCode
              form={form}
              index={index ?? 0}
              disabled={
                isComboGoods ||
                isDistributedGoods ||
                isView ||
                (!authCheckMap.goodsStoreInfo.editGoodsInfoCode &&
                  type === 'edit' &&
                  Boolean(record?.id))
              }
              skuCodeRef={skuCodeRef}
              onAutoImport={(data) => {
                if (data.goodsSkuId) {
                  importSkuListRef.current?.set(data.goodsSkuId, data);
                }
              }}
            />
          );
        },
      },
      {
        title: '规格名称',
        titleRender: (text) => (
          <Flex gap={4}>
            <Typography.Text type="danger">*</Typography.Text>
            {text}
          </Flex>
        ),
        key: 'distributionSkuName',
        valueType: 'input',
        fieldProps: {
          maxLength: 100,
          disabled: isComboGoods,
        },
      },
      {
        title: '重量(kg)',
        key: 'weight',
        titleRender: (text) => {
          if (weightDisabled) {
            // 不可编辑
            return (
              <Flex gap={4}>
                <Typography.Text>{text}</Typography.Text>
                <SysTooltip
                  title={
                    <>
                      1、组合品的重量为取明细重量时，则不支持录入，始终和组合品的重量保持一致
                      <br />
                      2、组合品的重量为手动录入时，则支持录入，修改后会同步修改组合品的重量
                    </>
                  }
                />
              </Flex>
            );
          }

          return (
            <BatchModify
              title={text}
              fieldProps={{
                ...inputNumberProps.milliGramWeight,
                min: 0,
                max: maxInputWeight,
              }}
              handleSubmit={(val) => handleBatchModify('weight', val)}
            />
          );
        },
        valueType: 'inputNumber',
        fieldProps: {
          ...inputNumberProps.milliGramWeight,
          min: 0,
          max: maxInputWeight,
          disabled: weightDisabled,
        },
      },
      {
        title: '库存',
        key: 'stock',
        valueType: 'inputNumber',
        titleRender: (text) => (
          <Flex gap={4}>
            <Typography.Text>{text}</Typography.Text>
            <SysTooltip
              title={
                <>
                  1、如果是自有商品，则取的是【库存查询】中该商品规格的&quot;可销售库存&quot;，如果是分销商品，则取的是【分销商品管理中】中该商品规格的&quot;供应商库存&quot;
                  <br />
                  2、商品上架选品市场后，将展示该库存数据给分销商
                  <br />
                  3、如果给分销商设置了库存同步规则，则分销商在选品市场查看该商品时，展示的为库存同步规则中库存数据
                </>
              }
            />
          </Flex>
        ),
        fieldProps: {
          ...inputNumberProps.int,
          min: 0,
          max: 9999999,
          defaultValue: 0,
          disabled: true,
        },
      },
      {
        title: '成本价',
        key: 'costPrice',
        valueType: 'inputNumberWithAuth',
        titleRender: (text) => (
          <BatchModify
            title={
              <Flex gap={4}>
                <Typography.Text>{text}</Typography.Text>
                <SysTooltip
                  title={
                    <>
                      1、如果是自有商品，则通过商品信息同步过来的时候会自动获取当前规格的实际成本（库存查询该规格的成本均价）
                      <br />
                      2、如果是分销商品，则通过分销商品同步过来的时候会自动获取当前规格的分销价
                      <br />
                      3、平台资料的成本价会保存在铺货资料中，不会实时同步，仅作展示
                    </>
                  }
                />
              </Flex>
            }
            fieldProps={{
              ...inputNumberProps.price,
              min: 0,
              max: maxInputPrice,
            }}
            handleSubmit={(val) => handleBatchModify('costPrice', val)}
          />
        ),
        fieldProps: {
          ...inputNumberProps.price,
          min: 0,
          max: maxInputPrice,
        },
      },
      {
        title: '最低售价',
        key: 'lowestPrice',
        valueType: 'inputNumber',
        titleRender: (text) => (
          <BatchModify
            title={text}
            fieldProps={{
              ...inputNumberProps.price,
              min: 0,
              max: maxInputPrice,
            }}
            handleSubmit={(val) => handleBatchModify('lowestPrice', val)}
          />
        ),
        formItemProps: {
          rules: [
            ({ getFieldValue }) => ({
              validator(_, value) {
                const standardPrice = getFieldValue('standardPrice') as number;
                if (
                  !isNil(value) &&
                  !isNil(standardPrice) &&
                  Number(standardPrice) < Number(value)
                ) {
                  return Promise.reject(new Error('不能超过标准售价'));
                }
                return Promise.resolve();
              },
            }),
          ],
          dependencies: ['standardPrice'],
        },
        renderFormItem: (_, index) => {
          return (
            <InputNumber
              {...inputNumberProps.price}
              min={0}
              max={maxInputPrice}
              size="small"
              placeholder="请输入"
              onBlur={() => handleRowLevelPriceChange('lowestPrice', index)}
            />
          );
        },
      },
      {
        title: '标准售价',
        width: ColumnWidth.Remark,
        key: 'standardPrice',
        valueType: 'inputNumber',
        titleRender: (text) => {
          if (standardPriceDisabled) {
            // 不可编辑
            return (
              <Flex gap={4}>
                <Typography.Text>{text}</Typography.Text>
                <SysTooltip
                  title={
                    <>
                      1、组合品的标准售价为取明细标准售价时，则不支持录入，始终和组合品的标准售价保持一致
                      <br />
                      2、组合品的标准售价为手动录入时，则支持录入，修改后会同步修改组合品的标准售价
                    </>
                  }
                />
              </Flex>
            );
          }

          return (
            <BatchModify
              title={text}
              fieldProps={{
                ...inputNumberProps.price,
                min: 0,
                max: maxInputPrice,
              }}
              handleSubmit={(val) => handleBatchModify('standardPrice', val)}
            />
          );
        },
        formItemProps: {
          rules: [priceValidator],
          validateTrigger: ['onChange', 'onBlur'],
        },
        renderFormItem: (_, index) => {
          return (
            <InputNumber
              {...inputNumberProps.price}
              min={0}
              max={maxInputPrice}
              disabled={standardPriceDisabled}
              size="small"
              placeholder="请输入"
              onBlur={() => handleRowLevelPriceChange('standardPrice', index)}
            />
          );
        },
      },
      {
        title: '基础分销价',
        width: ColumnWidth.Remark,
        key: 'basicDistributionPrice',
        valueType: 'inputNumber',
        titleRender: (text) => (
          <BatchModify
            title={
              <Flex>
                <Typography.Text strong className="required_col" />
                {text}
              </Flex>
            }
            fieldProps={{
              ...inputNumberProps.price,
              min: 0,
              max: maxInputPrice,
            }}
            handleSubmit={(val) =>
              handleBatchModify('basicDistributionPrice', val)
            }
          />
        ),
        formItemProps: {
          rules: [priceValidator],
          validateTrigger: ['onChange', 'onBlur'],
        },
        renderFormItem: (_, index) => {
          return (
            <InputNumber
              {...inputNumberProps.price}
              min={0}
              max={maxInputPrice}
              size="small"
              placeholder="请输入"
              onBlur={() =>
                handleRowLevelPriceChange('basicDistributionPrice', index)
              }
            />
          );
        },
      },
      {
        title: '1级分销价',
        key: 'l1',
        valueType: 'inputNumber',
        titleRender: (text) => (
          <BatchModify
            title={text}
            fieldProps={{
              ...inputNumberProps.price,
              min: 0,
              max: maxInputPrice,
            }}
            handleSubmit={(val) => handleBatchModify('l1', val)}
          />
        ),
        fieldProps: {
          ...inputNumberProps.price,
          min: 0,
          max: maxInputPrice,
        },
        formItemProps: {
          rules: [
            {
              validator: (_, value) => {
                if (value < 0) {
                  return Promise.reject(new Error('价格不能小于0'));
                } else {
                  return Promise.resolve();
                }
              },
            },
          ],
        },
      },
      {
        title: '2级分销价',
        key: 'l2',
        valueType: 'inputNumber',
        titleRender: (text) => (
          <BatchModify
            title={text}
            fieldProps={{
              ...inputNumberProps.price,
              min: 0,
              max: maxInputPrice,
            }}
            handleSubmit={(val) => handleBatchModify('l2', val)}
          />
        ),
        fieldProps: {
          ...inputNumberProps.price,
          min: 0,
          max: maxInputPrice,
        },
        formItemProps: {
          rules: [
            {
              validator: (_, value) => {
                if (value < 0) {
                  return Promise.reject(new Error('价格不能小于0'));
                } else {
                  return Promise.resolve();
                }
              },
            },
          ],
        },
      },
      {
        title: '3级分销价',
        key: 'l3',
        valueType: 'inputNumber',
        titleRender: (text) => (
          <BatchModify
            title={text}
            fieldProps={{
              ...inputNumberProps.price,
              min: 0,
              max: maxInputPrice,
            }}
            handleSubmit={(val) => handleBatchModify('l3', val)}
          />
        ),
        fieldProps: {
          ...inputNumberProps.price,
          min: 0,
          max: maxInputPrice,
        },
        formItemProps: {
          rules: [
            {
              validator: (_, value) => {
                if (value < 0) {
                  return Promise.reject(new Error('价格不能小于0'));
                } else {
                  return Promise.resolve();
                }
              },
            },
          ],
        },
      },
      {
        title: '4级分销价',
        key: 'l4',
        valueType: 'inputNumber',
        titleRender: (text) => (
          <BatchModify
            title={text}
            fieldProps={{
              ...inputNumberProps.price,
              min: 0,
              max: maxInputPrice,
            }}
            handleSubmit={(val) => handleBatchModify('l4', val)}
          />
        ),
        fieldProps: {
          ...inputNumberProps.price,
          min: 0,
          max: maxInputPrice,
        },
        formItemProps: {
          rules: [
            {
              validator: (_, value) => {
                if (value < 0) {
                  return Promise.reject(new Error('价格不能小于0'));
                } else {
                  return Promise.resolve();
                }
              },
            },
          ],
        },
      },
      {
        title: '5级分销价',
        key: 'l5',
        valueType: 'inputNumber',
        titleRender: (text) => (
          <BatchModify
            title={text}
            fieldProps={{
              ...inputNumberProps.price,
              min: 0,
              max: maxInputPrice,
            }}
            handleSubmit={(val) => handleBatchModify('l5', val)}
          />
        ),
        fieldProps: {
          ...inputNumberProps.price,
          min: 0,
          max: maxInputPrice,
        },
        formItemProps: {
          rules: [
            {
              validator: (_, value) => {
                if (value < 0) {
                  return Promise.reject(new Error('价格不能小于0'));
                } else {
                  return Promise.resolve();
                }
              },
            },
          ],
        },
      },
    ];
  }, [
    authCheckMap.goodsStoreInfo.editGoodsInfoCode,
    distributionSpuCode,
    distributionSpuName,
    form,
    handleBatchModify,
    handleRowLevelPriceChange,
    importSkuListRef,
    isComboGoods,
    isDistributedGoods,
    isView,
    priceValidator,
    resource,
    standardPriceDisabled,
    type,
    weightDisabled,
  ]);

  const handleAddRow = useCallback(() => {
    const distributionSpuName = '默认规格';

    onChange?.([
      ...value,
      {
        key: uuidv4(),
        distributionSkuName:
          value.length === 0 ? distributionSpuName : undefined,
      },
    ]);
  }, [value, onChange]);

  useEffect(() => {
    if (value.length === 0) {
      handleAddRow();
    }
  }, [value.length, handleAddRow]);

  const handleDeleteRow = () => {
    const filteredValue = value?.filter(
      (value) => !selectedKeys.includes(value.key),
    );

    if (filteredValue?.length === 0) {
      message.warning('至少保留一个规格');
      return;
    }

    onChange?.(filteredValue);
    setSelectedKeys([]);
  };

  const handleSave = (record?: Record<string, any>) => {
    if (!record) {
      return;
    }

    onChange?.(value.map((item) => (item.key === record.key ? record : item)));
  };

  const handleLevelDistributionPriceSuccess = (
    config: Record<DistributionLevel, CalculatePriceValue>,
  ) => {
    void reloadLevelPriceConfig();

    const pricingPrice =
      type === 'add' ? pricingPriceRef.current : platformInfo?.pricingPrice;

    const skuList = value.map((item) => {
      const { basicDistributionPrice, standardPrice, lowestPrice } = item;

      return {
        basicDistributionPrice: !isNil(basicDistributionPrice)
          ? Number(basicDistributionPrice)
          : undefined,
        standardPrice: !isNil(standardPrice)
          ? Number(standardPrice)
          : undefined,
        lowestPrice: !isNil(lowestPrice) ? Number(lowestPrice) : undefined,
        price: !isNil(pricingPrice) ? Number(pricingPrice) : undefined,
      };
    });

    const result = calcPriceByLevelPriceSetting(config, skuList);

    onChange?.(
      value.map((item, index) => {
        const target = result[index];

        const newItem = { ...item };

        if (target) {
          Object.entries(target).forEach(([key, val]) => {
            if (typeof val === 'number') {
              newItem[key] = val;
            }
          });
        }

        return newItem;
      }),
    );
  };

  const handleGoodsSelectSuccess = (list: DistributionSku[]) => {
    const newList = formatInitialDistributionSku(list) as Record<string, any>[];
    const result = levelPriceConfig
      ? calcPriceByLevelPriceSetting(
          levelPriceConfig as Record<DistributionLevel, CalculatePriceValue>,
          newList.map((item) => {
            const { basicDistributionPrice, standardPrice, lowestPrice } = item;

            return {
              basicDistributionPrice: !isNil(basicDistributionPrice)
                ? Number(basicDistributionPrice)
                : undefined,
              standardPrice: !isNil(standardPrice)
                ? Number(standardPrice)
                : undefined,
              lowestPrice: !isNil(lowestPrice)
                ? Number(lowestPrice)
                : undefined,
            };
          }),
        )
      : [];

    onChange?.([
      ...value,
      ...newList.map((item, index) => {
        const target = result[index];

        const newItem = { ...item };

        if (target) {
          Object.entries(target).forEach(([key, val]) => {
            if (typeof val === 'number') {
              newItem[key] = val;
            }
          });
        }

        return newItem;
      }),
    ]);
  };

  return (
    <Flex vertical className="w-full gap-xs pt-xxs">
      <Condition visible={!isView}>
        <Flex className="w-full gap-sm">
          {!isComboGoods ? (
            <>
              {isDistributedGoods ? (
                <GoodsSelect
                  goodsId={goodsId}
                  defaultSelectedKeys={value.map(
                    (item) => item.distributionSkuCode,
                  )}
                  trigger={
                    <Typography.Link className="flex gap-xxs">
                      <PlusOutlined />
                      添加规格
                    </Typography.Link>
                  }
                  onSuccess={handleGoodsSelectSuccess}
                />
              ) : (
                <Typography.Link
                  className="flex gap-xxs"
                  onClick={handleAddRow}
                >
                  <PlusOutlined />
                  添加行
                </Typography.Link>
              )}
              <Typography.Link
                className="flex gap-xxs"
                onClick={handleDeleteRow}
              >
                <DeleteOutlined />
                删除行
              </Typography.Link>
            </>
          ) : null}
          <LevelDistributionPrice
            onSuccess={handleLevelDistributionPriceSuccess}
          />
        </Flex>
      </Condition>
      <EditableTable
        ref={editableTableRef as unknown as LegacyRef<RcTableReference>}
        columnsSetting={false}
        resizableHeader
        showIndex
        id="1730530206761"
        rowKey="key"
        columns={columns}
        dataSource={value}
        pagination={false}
        rowSelection={
          isView || isComboGoods
            ? undefined
            : {
                type: 'checkbox',
                columnWidth: ColumnWidth.Checkbox,
                selectedRowKeys: selectedKeys,
                getCheckboxProps: (record: any) => ({
                  disabled: !!record?.id && redistributionStatus === 1,
                }),
                onChange: (selectedRowKeys) => {
                  setSelectedKeys(selectedRowKeys as string[]);
                },
              }
        }
        loading={comboGoodsDetailLoading}
        scroll={{ y: 200 }}
        handleSave={handleSave}
      />
      {isDistributedGoods ? (
        <Typography.Text type="secondary">
          说明：
          <br />
          1、编辑分销商品，规格编码不支持修改，避免修改后的规格编码供应商的编码不一致，导致向供应商推单失败
          <br />
          2、保存商品后，规格的基础分销价，1～5级分销价后，会自动同步到分销商品管理
        </Typography.Text>
      ) : null}
    </Flex>
  );
};
