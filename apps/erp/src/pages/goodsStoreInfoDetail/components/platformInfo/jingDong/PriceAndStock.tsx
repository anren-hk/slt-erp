import {
  Flex,
  Form,
  Input,
  InputNumber,
  inputNumberProps,
  interceptByCharacterCount,
  interceptExceedFormatter,
  msgError,
  msgInfo,
  msgSuccess,
  PlusOutlined,
  PopoverFormItem,
  SysTooltip,
  Table,
  Typography,
  type CheckboxOptionType,
  type TableColumnType,
  type UploadFile,
} from '@slt/base-ui';
import { AddPlatformInfoSkuModal } from '@/components/biz';
import { net } from '@slt/net';
import {
  basicPlatformRolloutGoodsDataSkuExtra,
  getJDComponentRule,
  type BasicPlatformRolloutGoodsDataSkuExtraDTO,
  type DistributionFindMaterialSkuPageDTO,
} from '@slt/services';
import { echoUploadImg, PlatformTypeEnum } from '@slt/utils';
import { useRequest } from 'ahooks';
import { isNil } from 'lodash-es';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useGoodsStoreInfoContext } from '../../../context';
import { BatchModify } from '../../BatchModify';
import { usePlatformInfoContext } from '../../platformInfoContext';
import { SpecificationSort } from '../SpecificationSort';
import { SpecificationInput } from './SpecificationInput';
import { getControlPriceRangeText } from '@/components/biz/commodityPriceControl/controlPriceDetailModal/utils';
import { cartesian, getDefaultValueBySku } from '../utils';
import { getTableRules, isExistInSku } from './utils';
import type { CommonRecord } from '@slt/base-utils';
import { v4 as uuidv4 } from 'uuid';
import { GoodsSpecSelect } from './GoodsSpecSelect';
import { SelectSales } from '../SelectSales';
import SalesAttributeDescModal from '../SalesAttributeDescModal';
import { CurrentGoodsSpecSelect } from './CurrentGoodsSpecSelect';
import type { FormType } from './type';
import SpecificationCodeText from '../SpecificationCodeText';
import { ReferenceCommonPlatformImage } from '../ReferenceCommonPlatformImage';
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';
import { createCostAuthColumn } from '@/utils/globalAuth';

interface Props {
  categoryList?: Array<{ value: string; label: string }>;
  salesConfig?: { id: string; name: string; isImg?: boolean }[];
  skuNameCutOff?: boolean;
}

export const PriceAndStock = (props: Props) => {
  const { categoryList, salesConfig, skuNameCutOff = false } = props;

  const form = Form.useFormInstance<FormType>();

  const selectedSales = Form.useWatch('selectedSales', form);
  const specList = Form.useWatch('specList', form);
  const rolloutSkuList = Form.useWatch('rolloutSkuList', form);

  const selectedSalesConfig = useMemo(
    () =>
      (selectedSales
        ?.map((id: string) => salesConfig?.find((item) => id === item.id))
        .filter(Boolean) as typeof salesConfig) ?? [],
    [selectedSales, salesConfig],
  );

  const options: CheckboxOptionType<string>[] =
    salesConfig?.map((item) => ({
      label: `${item.name}${item.isImg ? '（支持上传规格图）' : ''}`,
      value: item.id,
    })) ?? [];

  const { costVisible } = useCostAuthContext();

  const { data: platformInfoData } = usePlatformInfoContext();
  const { platformInfo, goodsInfo } = useGoodsStoreInfoContext();

  const [categoryLeafId, category3Id] = useMemo(() => {
    const categoryLeafId = categoryList?.at(-1)?.value;
    const category3Id = categoryList?.at(2)?.value;

    return [categoryLeafId, category3Id];
  }, [categoryList]);

  const { runAsync: runAsyncJDComponentRule } = useRequest(
    (platformCategoryId: string, platformCategory3Id: string) =>
      net.fetch(
        getJDComponentRule({
          platformCategoryId,
          platformCategory3Id,
        }),
      ),
    {
      manual: true,
    },
  );

  const [skuPrice, setSkuPrice] = useState({
    min: 0.01,
    max: 999999999.99,
  });

  // 是否是多规格
  const isMultiSaleProp = (selectedSales ?? []).length > 1;

  useEffect(() => {
    // 单个规格不自动处理销售规格
    if ((selectedSalesConfig ?? []).length <= 1) {
      return;
    }

    const rolloutSkuList =
      (form.getFieldValue('rolloutSkuList') as FormType['rolloutSkuList']) ??
      [];

    const list =
      selectedSalesConfig?.map(
        (item) =>
          specList?.[item.id]
            ?.filter((item) => item.label)
            .map((item) => item.id) ?? [],
      ) ?? [];

    const cartesianList = cartesian(list);
    const fields = selectedSalesConfig?.map((item) => item.id) ?? [];

    const hasSameContent =
      cartesianList.length === rolloutSkuList.length &&
      cartesianList.every((item) => isExistInSku(rolloutSkuList, fields, item));

    const hasSameOrder = rolloutSkuList.every((item, index) => {
      const targetCartesian = cartesianList[index] || [];

      return isExistInSku([item], fields, targetCartesian);
    });

    if (cartesianList.length && (!hasSameContent || !hasSameOrder)) {
      const newSku = cartesianList.map((ids) => {
        if (isExistInSku(rolloutSkuList, fields, ids)) {
          return rolloutSkuList.find((item) =>
            isExistInSku([item], fields, ids),
          );
        }

        return {
          id: uuidv4(),
          props: ids.filter(Boolean).reduce((acc, id, index) => {
            acc[fields[index]] = id;
            return acc;
          }, {} as CommonRecord),
        };
      });

      form.setFieldValue('rolloutSkuList', newSku);
    }
  }, [form, selectedSalesConfig, specList]);

  /**
   * 处理平台返回的京东价限制
   */
  useEffect(() => {
    if (categoryLeafId && category3Id) {
      void runAsyncJDComponentRule(categoryLeafId, category3Id).then(
        ({ data }) => {
          const validateRuleList = data?.data?.[0].validateRuleList ?? [];

          const maxPrice =
            validateRuleList.find((item) => item.validateType === 'maximum')
              ?.validateRule ?? 999999999.99;
          const forceLimitMaxValue = validateRuleList.find(
            (item) => item.validateType === 'forceLimitMaxValue',
          )?.validateRule;

          const minPrice =
            validateRuleList.find((item) => item.validateType === 'minimum')
              ?.validateRule ?? 0.01;
          const forceLimitMinValue = validateRuleList.find(
            (item) => item.validateType === 'forceLimitMinValue',
          )?.validateRule;

          setSkuPrice({
            min: forceLimitMinValue ? minPrice : 0.01,
            max: forceLimitMaxValue ? maxPrice : 999999999.99,
          });
        },
      );
    }
  }, [categoryLeafId, category3Id, runAsyncJDComponentRule]);

  const originalSkuIds = useMemo(() => {
    return platformInfo?.distributionSku?.map((item) => item.id) ?? [];
  }, [platformInfo]);

  const handleSortSpecList = (
    id: string,
    data: { id: string; label?: string; img?: UploadFile[] }[],
  ) => {
    form.setFieldValue(['specList', id], data);

    if (!isMultiSaleProp) {
      const skuList: FormType['rolloutSkuList'] = [];

      data.forEach((item) => {
        const targetSku = rolloutSkuList?.find(
          (sku) =>
            selectedSalesConfig?.[0]?.id &&
            sku.props?.[selectedSalesConfig?.[0]?.id] === item.id,
        );

        if (targetSku) {
          skuList.push(targetSku);
        }
      });

      form.setFieldValue('rolloutSkuList', skuList);
    }
  };

  const handleDeleteSpec = (id: string, valueId: string) => {
    if (isMultiSaleProp && specList?.[id]?.length === 1) {
      msgError('平台规格下至少添加一个规格值');
      return;
    }

    if (!isMultiSaleProp) {
      // 单规格：至少保留1个当前商品规格
      const isExistOriginalSku = rolloutSkuList
        ?.filter((item) => item.props?.[id] !== valueId)
        .some((item) => originalSkuIds.includes(item.skuId));

      if (!isExistOriginalSku) {
        msgError('至少保留1个当前商品规格');
        return;
      }
    }

    form.setFieldValue(
      ['specList', id],
      specList?.[id]?.filter((item) => item.id !== valueId),
    );

    form.setFieldValue(
      ['rolloutSkuList'],
      rolloutSkuList?.filter((item) => item.props?.[id] !== valueId),
    );

    msgSuccess('删除成功');
  };

  const [skuExtraList, setSkuExtraList] = useState<
    BasicPlatformRolloutGoodsDataSkuExtraDTO[]
  >([]);

  const { runAsync: getSkuExtra } = useRequest(
    (ids: string[]) =>
      net.fetch(
        basicPlatformRolloutGoodsDataSkuExtra({
          platformType: PlatformTypeEnum.京东,
          platformDistributionSkuIds: ids,
        }),
      ),
    {
      manual: true,
    },
  );

  const isExistControlPrice = useMemo(() => {
    return skuExtraList
      .filter((item) =>
        rolloutSkuList?.some(
          (sku) => sku.id === item.platformDistributionSkuId,
        ),
      )
      .some((item) => item.priceControls?.length);
  }, [rolloutSkuList, skuExtraList]);

  // 单规格：添加商品规格
  const handleAddGoodsSaleProp = (
    id: string,
    data: DistributionFindMaterialSkuPageDTO[],
  ) => {
    const addSaleProp: { id: string; label?: string; img?: UploadFile[] }[] =
      [];
    const addSku: FormType['rolloutSkuList'] = [];

    data.forEach((item: DistributionFindMaterialSkuPageDTO) => {
      const valueId = uuidv4();

      const { stock, price } = getDefaultValueBySku(item, platformInfoData);

      const { skuId, skuName, mainImageUrl } = item;

      addSaleProp.push({
        id: valueId,
        label: skuName,
        img: mainImageUrl ? [echoUploadImg(mainImageUrl)] : undefined,
      });

      addSku.push({
        id: uuidv4(),
        props: {
          [id]: valueId,
        },
        skuId,
        skuName,
        quantity: stock,
        price,
      });
    });

    form.setFieldValue(
      ['specList', id],
      [...(specList?.[id] ?? []), ...addSaleProp],
    );

    form.setFieldValue('rolloutSkuList', [
      ...(rolloutSkuList ?? []),
      ...addSku,
    ]);
  };

  // 多规格：添加规格值，无需选择 sku
  const handleAddSalePropValue = (id: string) => {
    const valueId = uuidv4();

    form.setFieldValue(['specList', id, specList?.[id]?.length ?? 0], {
      id: valueId,
    });
  };

  /**
   * 用户切换销售属性时，重置 skuList
   * - 无规格：
   *  - 平台铺货资料单规格直接带入平台铺货资料规格
   *  - 平台铺货资料多规格需要选择使用的平台铺货资料规格
   * - 单规格：
   *  - 直接带入平台铺货资料规格
   * - 多规格：
   *  - 默认每个规格增加空规格值
   */
  const handleResetSku = (newVal: string[]) => {
    const { distributionSku = [] } = platformInfo ?? {};

    if (!newVal.length) {
      // 无规格
      form.setFieldValue('specList', {});
      if (distributionSku.length === 1) {
        const { stock, price } = getDefaultValueBySku(
          distributionSku[0],
          platformInfoData,
        );

        form.setFieldValue('rolloutSkuList', [
          {
            id: uuidv4(),
            skuId: distributionSku[0].id,
            skuName: distributionSku[0].distributionSkuName,
            quantity: stock,
            price,
            extPrice: goodsInfo?.price,
          },
        ]);
      } else {
        form.setFieldValue('rolloutSkuList', [
          {
            id: uuidv4(),
          },
        ]);
      }

      return;
    }
    if (newVal.length === 1) {
      // 单规格
      const specList: Record<string, any[]> = {};
      const rolloutSkuList: any[] = [];

      specList[newVal[0]] = [];

      distributionSku.forEach((sku) => {
        const valueId = uuidv4();
        const { stock, price } = getDefaultValueBySku(sku, platformInfoData);

        specList[newVal[0]].push({
          id: valueId,
          label: skuNameCutOff
            ? interceptByCharacterCount(sku.distributionSkuName, 25)
            : sku.distributionSkuName,
          img: sku.imageUrl ? [echoUploadImg(sku.imageUrl)] : undefined,
        });

        rolloutSkuList.push({
          // 这里使用这样是因为处理无规格没有 rowKey 的问题
          id: uuidv4(),
          props: {
            [newVal[0]]: valueId,
          },
          skuId: sku.id,
          skuName: sku.distributionSkuName,
          quantity: stock,
          price,
          extPrice: goodsInfo?.price,
        });
      });

      form.setFieldValue('specList', specList);
      form.setFieldValue('rolloutSkuList', rolloutSkuList);

      return;
    }

    if (newVal.length === 2) {
      const [val1, val2] = newVal;

      form.setFieldValue('specList', {
        [val1]: [{ id: uuidv4() }],
        [val2]: [{ id: uuidv4() }],
      });
      // 重置
      form.setFieldValue('rolloutSkuList', []);
    }
  };

  useEffect(() => {
    if (rolloutSkuList?.length) {
      const skuIds = rolloutSkuList
        .map((item) => item.skuId)
        ?.filter((skuId) => {
          return (
            !isNil(skuId) &&
            !skuExtraList.some(
              (extra) => extra.platformDistributionSkuId === skuId,
            )
          );
        }) as string[];

      if (skuIds.length) {
        void getSkuExtra(skuIds).then((res) => {
          setSkuExtraList([
            ...skuExtraList,
            ...(res.data?.skuExtraInfoList ?? []),
          ]);
        });
      }
    }
  }, [getSkuExtra, rolloutSkuList, skuExtraList]);

  const handleBatchModify = (key: string, val: number) => {
    form.setFieldsValue({
      rolloutSkuList: rolloutSkuList?.map((item) => ({
        ...item,
        [key]: val,
      })),
    });
  };

  const columns: TableColumnType<any>[] = [
    ...(selectedSalesConfig ?? []).map((item) => ({
      title: item.name,
      key: item.id,
      width: 120,
      render: (_: any, _record: any, index: number) => {
        const targetId = rolloutSkuList?.[index]?.props?.[item.id];
        const text = specList?.[item.id]?.find(
          (item: any) => item.id === targetId,
        )?.label;

        if (!text) {
          return null;
        }

        return (
          <Typography.Text title={text} className="line-clamp-1">
            {text}
          </Typography.Text>
        );
      },
      onCell: (_record: any, index = 0) => {
        const prevRow = rolloutSkuList?.[index - 1];
        const nextRow = rolloutSkuList?.[index + 1];
        const record = rolloutSkuList?.[index];

        if (prevRow && prevRow?.props?.[item.id] === record?.props?.[item.id]) {
          return {
            rowSpan: 0,
          };
        }

        let rowSpan = 1;

        if (nextRow?.props?.[item.id] === record?.props?.[item.id]) {
          let count = 1;
          for (let i = index + 1; i < (rolloutSkuList?.length ?? 0); i++) {
            if (
              rolloutSkuList?.[i]?.props?.[item.id] === record?.props?.[item.id]
            ) {
              count++;
            } else {
              break;
            }
          }

          rowSpan = count;
        }

        return {
          rowSpan,
        };
      },
    })),
    ...(isMultiSaleProp
      ? [
          {
            title: '书链通规格',
            titleRender: (text: string) => {
              return (
                <Flex gap={4}>
                  <Typography.Text type="danger">*</Typography.Text>
                  {text}
                </Flex>
              );
            },
            key: 'outerSkuId',
            width: 200,
            render: (_: any, _record: any, index: number) => {
              return (
                <Form.Item
                  name={[index, 'skuId']}
                  className="mb-0"
                  rules={[
                    {
                      validator: (_, value) =>
                        value
                          ? Promise.resolve()
                          : Promise.reject(new Error('书链通规格必填')),
                    },
                  ]}
                >
                  <GoodsSpecSelect index={index} />
                </Form.Item>
              );
            },
          },
        ]
      : []),
    ...(selectedSalesConfig.length === 0
      ? [
          {
            title: '书链通规格',
            titleRender: (text: string) => {
              return (
                <Flex gap={4}>
                  <Typography.Text type="danger">*</Typography.Text>
                  {text}
                </Flex>
              );
            },
            key: 'outerSkuId',
            width: 200,
            render: (_: any, _record: any, index: number) => {
              return (
                <Form.Item
                  name={[index, 'skuId']}
                  className="mb-0"
                  rules={[
                    {
                      validator: (_, value) =>
                        value
                          ? Promise.resolve()
                          : Promise.reject(new Error('书链通规格必填')),
                    },
                  ]}
                >
                  <CurrentGoodsSpecSelect index={index} />
                </Form.Item>
              );
            },
          },
        ]
      : []),
    {
      title: '规格编码',
      key: 'specCode',
      width: 160,
      render: (_: any, _record: any, index: number) => {
        const skuId = rolloutSkuList?.[index]?.skuId;

        const skuExtra = skuExtraList.find(
          (item) => item.platformDistributionSkuId === skuId,
        );
        return (
          <SpecificationCodeText
            text={skuExtra?.platformDistributionSkuCode}
            distributionType={skuExtra?.distributionType}
          />
        );
      },
    },
    {
      title: '库存',
      titleRender: (text: string) => {
        return (
          <BatchModify
            title={
              <Flex gap={4}>
                <Typography.Text type="danger">*</Typography.Text>
                {text}
              </Flex>
            }
            fieldProps={{
              ...inputNumberProps.int,
              min: 0,
              max: 999999999,
            }}
            handleSubmit={(val) => handleBatchModify('quantity', val)}
          />
        );
      },
      key: 'quantity',
      width: 120,
      render: (_: any, _record: any, index: number) => {
        return (
          <PopoverFormItem
            name={[index, 'quantity']}
            className="mb-0"
            rules={[
              {
                validator: (_, value) => {
                  if (isNil(value)) {
                    return Promise.reject(new Error('库存数量必填'));
                  }

                  if (Number(value) < 0 || Number(value) > 999999999) {
                    return Promise.reject(
                      new Error('库存为0～999999999之间的值'),
                    );
                  }

                  return Promise.resolve();
                },
              },
            ]}
          >
            <InputNumber
              placeholder="请输入"
              {...inputNumberProps.int}
              min={0}
              max={999999999}
            />
          </PopoverFormItem>
        );
      },
    },
    {
      title: '京东价',
      titleRender: (text: string) => {
        return (
          <BatchModify
            title={
              <Flex gap={4}>
                <Typography.Text type="danger">*</Typography.Text>
                {text}
              </Flex>
            }
            fieldProps={{
              ...inputNumberProps.price,
              min: 0.01,
              max: 999999999.99,
            }}
            handleSubmit={(val) => handleBatchModify('price', val)}
          />
        );
      },
      key: 'price',
      width: 120,
      render: (_: any, _record: any, index: number) => {
        const skuId = rolloutSkuList?.[index]?.skuId;

        const skuExtra = skuExtraList.find(
          (item) => item.platformDistributionSkuId === skuId,
        );

        const [min, max] = skuExtra?.priceControls ?? [];

        return (
          <PopoverFormItem
            name={[index, 'price']}
            className="mb-0"
            rules={[
              {
                validator: (_, value) => {
                  if (isNil(value)) {
                    return Promise.reject(new Error('京东价必填'));
                  }

                  if (Number(value) < 0.01 || Number(value) > 999999999.99) {
                    return Promise.reject(
                      new Error('京东价为0.01～999999999.99之间的值'),
                    );
                  }

                  if (Number(value) < skuPrice.min) {
                    return Promise.reject(
                      new Error(`京东价需大于${skuPrice.min}`),
                    );
                  }

                  if (Number(value) > skuPrice.max) {
                    return Promise.reject(
                      new Error(`京东价需小于${skuPrice.max}`),
                    );
                  }

                  if (!isNil(min) && Number(value) < Number(min)) {
                    // 判断控价范围
                    return Promise.reject(new Error('超过供应商控价范围'));
                  }

                  if (!isNil(max) && Number(value) > Number(max)) {
                    // 判断控价范围
                    return Promise.reject(new Error('超过供应商控价范围'));
                  }

                  return Promise.resolve();
                },
              },
            ]}
          >
            <InputNumber
              placeholder="请输入"
              {...inputNumberProps.price}
              min={0.01}
              max={999999999.99}
            />
          </PopoverFormItem>
        );
      },
    },
    {
      title: '划线价',
      titleRender: (text: string) => {
        return (
          <BatchModify
            title={<Flex gap={4}>{text}</Flex>}
            fieldProps={{
              ...inputNumberProps.price,
              min: 0.01,
              max: 999999999.99,
            }}
            handleSubmit={(val) => handleBatchModify('extPrice', val)}
          />
        );
      },
      key: 'extPrice',
      width: 120,
      render: (_: any, _record: any, index: number) => {
        const price = rolloutSkuList?.[index]?.price;

        return (
          <PopoverFormItem
            name={[index, 'extPrice']}
            className="mb-0"
            rules={[
              {
                validator: (_, value) => {
                  if (
                    !isNil(value) &&
                    (Number(value) < 0.01 || Number(value) > 999999999.99)
                  ) {
                    return Promise.reject(
                      new Error('仅支持0.01~999999999.99间的2位小数'),
                    );
                  }

                  if (!isNil(value) && Number(value) < Number(price)) {
                    return Promise.reject(new Error('划线价需大于等于京东价'));
                  }
                  return Promise.resolve();
                },
              },
            ]}
          >
            <InputNumber
              placeholder="请输入"
              {...inputNumberProps.price}
              min={0.01}
              max={999999999.99}
            />
          </PopoverFormItem>
        );
      },
    },
    ...(isExistControlPrice
      ? [
          {
            title: '控价范围',
            key: 'priceRange',
            render: (_: any, _record: any, index: number) => {
              const skuId = rolloutSkuList?.[index]?.skuId;

              const skuExtra = skuExtraList.find(
                (item) => item.platformDistributionSkuId === skuId,
              );

              return getControlPriceRangeText({
                controlPriceStart: skuExtra?.priceControls?.[0],
                controlPriceEnd: skuExtra?.priceControls?.[1],
              });
            },
          },
        ]
      : []),
    createCostAuthColumn(
      {
        title: '成本价',
        key: 'costPrice',
        render: (_: any, _record: any, index: number) => {
          const skuId = rolloutSkuList?.[index]?.skuId;

          const skuExtra = skuExtraList.find(
            (item) => item.platformDistributionSkuId === skuId,
          );

          return skuExtra?.costPrice;
        },
      },
      costVisible,
    ),
    createCostAuthColumn(
      {
        title: '利润率',
        titleRender: (title) => {
          return (
            <Flex gap={4}>
              <Typography.Text>{title}</Typography.Text>
              <SysTooltip title="利润率=（售价-成本价）/成本价" />
            </Flex>
          );
        },
        key: 'profitRate',
        render: (_: any, _record: any, index: number) => {
          const skuId = rolloutSkuList?.[index]?.skuId;
          const skuPrice = rolloutSkuList?.[index]?.price;

          const skuExtra = skuExtraList.find(
            (item) => item.platformDistributionSkuId === skuId,
          );

          const costPrice = skuExtra?.costPrice;

          if (isNil(skuPrice) || isNil(costPrice)) {
            return undefined;
          }

          if (!Number(costPrice)) {
            return undefined;
          }

          const profitRate = Math.round(
            ((Number(skuPrice) - Number(costPrice)) / Number(costPrice)) * 100,
          );

          if (profitRate > 0) {
            return `${profitRate}%`;
          }

          return (
            <Typography.Text className="text-red-6">
              {profitRate}%
            </Typography.Text>
          );
        },
      },
      costVisible,
    ),
    {
      title: '定价',
      key: 'pricingPrice',
      render: (_: any, _record: any, index: number) => {
        const skuId = rolloutSkuList?.[index]?.skuId;

        const skuExtra = skuExtraList.find(
          (item) => item.platformDistributionSkuId === skuId,
        );

        return skuExtra?.pricingPrice;
      },
    },
    {
      title: '标准售价',
      key: 'standardPrice',
      render: (_: any, _record: any, index: number) => {
        const skuId = rolloutSkuList?.[index]?.skuId;

        const skuExtra = skuExtraList.find(
          (item) => item.platformDistributionSkuId === skuId,
        );

        return skuExtra?.standardPrice;
      },
    },
    {
      title: '基础分销价',
      key: 'baseDistributionPrice',
      render: (_: any, _record: any, index: number) => {
        const skuId = rolloutSkuList?.[index]?.skuId;

        const skuExtra = skuExtraList.find(
          (item) => item.platformDistributionSkuId === skuId,
        );

        return skuExtra?.basicDistributionPrice;
      },
    },
    {
      title: '最低售价',
      key: 'lowestPrice',
      render: (_: any, _record: any, index: number) => {
        const skuId = rolloutSkuList?.[index]?.skuId;

        const skuExtra = skuExtraList.find(
          (item) => item.platformDistributionSkuId === skuId,
        );

        return skuExtra?.lowestPrice;
      },
    },
  ];

  const setBatchSpuImage = useCallback(
    (id: string) => {
      const spuImgs = form.getFieldValue('imageList') as FormType['imageList'];
      const specListArr = form.getFieldValue(
        'specList',
      ) as FormType['specList'];

      if (!spuImgs?.length) {
        msgInfo('暂未上传SPU主图，无法复用');
        return;
      }

      form.setFieldsValue({
        specList: {
          ...specListArr,
          [id]: specListArr?.[id]?.reduce(
            (pre, cur) => {
              pre.push({
                ...cur,
                img: spuImgs.slice(0, 10),
              });
              return pre;
            },
            [] as { id: string; label?: string; img: UploadFile[] }[],
          ),
        },
      });
    },
    [form],
  );

  return (
    <Flex vertical gap={12} className="mx-lg">
      <Flex vertical gap={8}>
        <Flex justify="space-between" align="center">
          <Flex gap={4} align="center">
            <Typography.Text>销售属性</Typography.Text>
            <Flex>
              <Form.Item name="selectedSales" className="!mb-0">
                <SelectSales options={options} onResetSku={handleResetSku} />
              </Form.Item>
            </Flex>
          </Flex>
          <SalesAttributeDescModal
            modalTitle="京东销售属性说明"
            customInstructions={
              <Flex className="mb-[10px]">
                <Typography.Text>
                  由于京东维护铺货资料时，在选择图书商品类目后，平台会根据分类返回【商品系列】【版本】2个销售属性，系统会根据不同的情况进行自动处理，规格如下:
                </Typography.Text>
              </Flex>
            }
            {...getTableRules()}
          />
        </Flex>
        <Flex vertical gap={8}>
          {selectedSalesConfig.map((item) => (
            <Flex key={item.id} vertical className="bg-fill-quaternary p-sm">
              <Flex justify="space-between">
                <Flex gap={16}>
                  <Form.Item
                    labelCol={{ flex: '50px' }}
                    label={
                      <Typography.Text className="text-base font-strong">
                        规格名
                      </Typography.Text>
                    }
                  >
                    <Input disabled value={item.name} />
                  </Form.Item>
                </Flex>
                <SpecificationSort
                  data={specList?.[item.id] ?? []}
                  onSuccess={(data) => handleSortSpecList(item.id, data)}
                />
              </Flex>
              <Flex vertical gap={16}>
                {item.isImg ? (
                  <>
                    <Flex gap={8}>
                      <Typography.Text className="text-description">
                        规格图要求：宽高比1:1，格式JPG/JPEG/PNG，宽高大于480px，大小3M以内
                      </Typography.Text>
                      {!isMultiSaleProp ? (
                        <ReferenceCommonPlatformImage
                          type="specImages"
                          form={form}
                          updateFields={['specList', item.id]}
                          specId={item.id}
                          skuField="rolloutSkuList"
                        />
                      ) : null}
                    </Flex>

                    <Flex gap={8}>
                      <Typography.Text>批量设置</Typography.Text>
                      <Typography.Link
                        onClick={() => setBatchSpuImage(item.id)}
                      >
                        复用SPU主图到SKU
                      </Typography.Link>
                    </Flex>
                  </>
                ) : null}
                <Flex vertical>
                  <Flex>
                    <Form.List name={['specList', item.id]}>
                      {(fields) => {
                        return (
                          <Flex className="gap-x-base" wrap="wrap">
                            {fields.map((field) => (
                              <Flex key={field.key}>
                                <SpecificationInput
                                  name={['specList', item.id]}
                                  index={field.name}
                                  showImage={item.isImg}
                                  onDelete={(valueId) =>
                                    handleDeleteSpec(item.id, valueId)
                                  }
                                />
                              </Flex>
                            ))}
                          </Flex>
                        );
                      }}
                    </Form.List>
                  </Flex>
                  <Flex>
                    {isMultiSaleProp ? (
                      <Typography.Link
                        className="flex items-center gap-xxs"
                        onClick={() => handleAddSalePropValue(item.id)}
                      >
                        <PlusOutlined />
                        新增规格值
                      </Typography.Link>
                    ) : (
                      <AddPlatformInfoSkuModal
                        title="添加商品规格"
                        tableId="1738995347744"
                        selectionType="checkbox"
                        disabledItems={
                          rolloutSkuList
                            ?.map((item) => item.skuId)
                            .filter((item) => item) as string[] | undefined
                        }
                        trigger={(onClick) => (
                          <Typography.Link
                            className="flex items-center gap-xxs"
                            onClick={onClick}
                          >
                            <PlusOutlined />
                            添加商品规格
                          </Typography.Link>
                        )}
                        onOk={(data: CommonRecord[]) =>
                          handleAddGoodsSaleProp(
                            item.id,
                            data as DistributionFindMaterialSkuPageDTO[],
                          )
                        }
                      />
                    )}
                  </Flex>
                </Flex>
              </Flex>
            </Flex>
          ))}
        </Flex>
      </Flex>
      <Flex vertical gap={8}>
        <Flex gap={4}>
          <Typography.Text>价格及库存</Typography.Text>
          <Typography.Text className="text-description">
            设置规格价格及库存等信息
          </Typography.Text>
        </Flex>
        <Form.List name="rolloutSkuList">
          {(fields) =>
            fields.length ? (
              <Table
                id="1736590641353"
                rowKey="key"
                className="overflow-x-auto overflow-y-hidden"
                resizableHeader
                columnsSetting={false}
                pagination={false}
                dataSource={fields}
                columns={columns}
              />
            ) : null
          }
        </Form.List>
      </Flex>
    </Flex>
  );
};
