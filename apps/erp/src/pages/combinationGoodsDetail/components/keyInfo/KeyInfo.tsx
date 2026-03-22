import {
  getFieldCustomTitle,
  SetGoodsTag,
  useFieldCustom,
} from '@/components/biz';
import {
  ConfigForm,
  Flex,
  msgWarn,
  Partition,
  SettingOutlined,
  Typography,
  type FormItemConfigDTO,
  usePageContext,
  SysTooltip,
} from '@slt/base-ui';
import { useAuthCheckMap } from '@/hooks/useAuthCheckMap';
import { enumTransformArray, isEmptyValue } from '@slt/base-utils';
import { net } from '@slt/net';
import { basicGoodsCheckOuterId, customNumberFieldGet } from '@slt/services';
import { FieldCustomBusinessType, FieldCustomFieldType } from '@slt/utils';
import { isValidElement, useMemo } from 'react';
import { CombinationPrintType, OrderDisplayMethod } from '../../constants/data';
import { authIdsMap } from '@/constants/authIds';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { GoodsCategoryCascader } from '@slt/biz-ui';
import { PriceInput } from './PriceInput';
import type { KeyInfoProps } from '../../types';
import { MerchantCreateCategorySelect } from '@/components/biz/appConfigForm/formComponents/MerchantCreateCategorySelect';
import { CategoryTreeTypeEnum } from '@/constants/common';
import { useTabSearchParams } from '@/store/system';
import { noAuthMessage } from '@/constants/messageText';
import { CustomGoodsNumberFields } from './customGoodsNumberFields';
import { useQuery } from '@slt/net-query';

type Props = KeyInfoProps;

export const KeyInfo = (props: Props) => {
  const {
    isViewMode,
    isEditMode,
    distributionType,
    isDistributionType,
    handleFormValuesChange,
  } = props;
  const { openTab } = useOpenTab();
  const { authCheckMap } = useAuthCheckMap();
  const searchParams = useTabSearchParams();
  const { id: pageId } = usePageContext();
  const id = searchParams.get('id');

  const { data: detailData } = useQuery(
    customNumberFieldGet({
      businessType: FieldCustomBusinessType.商品,
      fieldType: FieldCustomFieldType.数值,
    }),
  );

  const { getConfigForm } = useFieldCustom(FieldCustomBusinessType.商品);
  const customFieldData = useMemo(() => {
    const originalFieldData = getConfigForm(isViewMode);
    return originalFieldData.map((item) => {
      const isRequired = item?.formItemProps?.rules?.find(
        (el) => typeof el === 'object' && el?.required,
      );
      const label = item?.formItemProps?.label;
      let labelText = '';
      if (isValidElement(label) && label.props?.children) {
        labelText = Array.isArray(label.props.children)
          ? label.props.children[0]
          : '';
      } else if (typeof label === 'string') {
        labelText = label;
      }
      if (item.type === 'inputNumber') {
        const fieldCode = item.formItemProps?.name?.[1];

        const fieldData = detailData?.filter(
          (detail) => detail.desc === 'manual' || detail.desc === fieldCode,
        );

        return {
          formItemProps: {
            ...item?.formItemProps,
            rules: [
              {
                required: isRequired,
                message: '',
              },
              {
                validateTrigger: ['onBlur'],
                validator: (_: any, value: any) => {
                  if (
                    isRequired &&
                    value?.type === 1 &&
                    isEmptyValue(value?.value) &&
                    !isDistributionType
                  ) {
                    return Promise.reject(`请输入${labelText ?? ''}`);
                  }
                  if (
                    isDistributionType &&
                    (isEmptyValue(value) || isEmptyValue(value?.value)) &&
                    isRequired
                  ) {
                    return Promise.reject(`请输入${labelText}`);
                  }
                  return Promise.resolve();
                },
              },
            ],
          },
          renderFormItem: () => {
            return (
              <CustomGoodsNumberFields
                fieldData={fieldData}
                isViewMode={isViewMode}
                isEditMode={isEditMode}
                handleFormValuesChange={handleFormValuesChange}
                fieldName={item?.formItemProps?.name as string[]}
                isDistributionType={isDistributionType}
              />
            );
          },
        };
      }
      return item;
    });
  }, [
    getConfigForm,
    isViewMode,
    isDistributionType,
    detailData,
    isEditMode,
    handleFormValuesChange,
  ]);

  const configFormList = useMemo(() => {
    const list: FormItemConfigDTO[] = [
      {
        key: 'category',
        formItemProps: { label: '商家自建分类', name: 'category' },
        renderFormItem: () => (
          <MerchantCreateCategorySelect
            disabled={isViewMode}
            type={CategoryTreeTypeEnum.CombineGoods}
          />
        ),
      },
      {
        key: 'goodsNo',
        type: 'input',
        formItemProps: {
          label: '组合编码',
          name: 'goodsNo',
          rules: [
            { required: true, message: '请输入组合编码' },
            {
              validateTrigger: ['onBlur'],
              validator: async (_, value: string) => {
                if (value) {
                  return await net.fetch(
                    basicGoodsCheckOuterId({
                      outerId: value,
                      itemType: 'SPU',
                      distributionType,
                    }),
                  );
                }
                return Promise.resolve();
              },
            },
          ],
        },
        fieldProps: {
          placeholder: '请输入',
          maxLength: 50,
          showCount: true,
          disabled:
            isViewMode ||
            (!authCheckMap.combinationGoods.editGoodsInfoCode && isEditMode),
        },
      },
      {
        key: 'goodsName',
        type: 'input',
        formItemProps: {
          label: '组合名称',
          name: 'goodsName',
          rules: [{ required: true, message: '请输入组合名称' }],
        },
        colProps: { span: 12 },
        fieldProps: {
          placeholder: '请输入',
          maxLength: 100,
          showCount: true,
          disabled: isViewMode,
        },
      },
      {
        key: 'bookCategory',
        formItemProps: { label: '选品市场分类', name: 'bookCategory' },
        renderFormItem: () => (
          <GoodsCategoryCascader disabled={isViewMode} showSearch />
        ),
      },
      {
        key: 'barcode',
        type: 'input',
        formItemProps: { label: '组合条码', name: 'barcode' },
        fieldProps: {
          placeholder: '请输入',
          maxLength: 50,
          showCount: true,
          disabled: isViewMode,
        },
      },
      {
        key: 'printType',
        type: 'select',
        formItemProps: {
          label: '组合打印方式',
          name: 'printType',
          initialValue: CombinationPrintType.按组合品打印,
        },
        fieldProps: {
          placeholder: '请选择',
          disabled: isViewMode,
          allowClear: true,
          options: enumTransformArray(CombinationPrintType),
        },
      },
      {
        key: 'orderDisplayType',
        type: 'select',
        formItemProps: {
          label: '订单展示方式',
          name: 'orderDisplayType',
          initialValue: isDistributionType
            ? OrderDisplayMethod.按组合明细
            : OrderDisplayMethod.按组合,
        },
        fieldProps: {
          placeholder: '请选择',
          disabled: isViewMode || isDistributionType,
          allowClear: true,
          options: enumTransformArray(OrderDisplayMethod),
        },
      },
      {
        key: 'supplierList',
        type: 'supplierSelect',
        formItemProps: {
          label: '供应商',
          name: 'supplierList',
          tooltip: <>默认展示明细供应商的合集</>,
        },
        fieldProps: {
          placeholder: '请选择',
          disabled: true,
          allowClear: true,
          labelInValue: true,
          maxTagCount: 'responsive',
          mode: 'multiple',
          params: {
            enable: 1,
          },
        },
      },
      {
        key: 'price',
        formItemProps: {
          label: (
            <Flex>
              定价
              <SysTooltip
                title={
                  <Flex vertical>
                    <span>
                      1、选择取明细定价：则按组合明细商品数量和定价自动合计，明细商品价格发生变化后，组合品将自动重新计算，如果明细的定价为空则默认当做0处理
                    </span>
                    <span>2、选择手动录入：则需要手动填写</span>
                  </Flex>
                }
                className="cursor-help"
              />
            </Flex>
          ),
          name: 'price',
        },
        renderFormItem: () => {
          return (
            <PriceInput
              handleFormValuesChange={handleFormValuesChange}
              disabled={isViewMode}
              filedKey="price"
              autoText="明细定价"
              precision={2}
            />
          );
        },
      },
      {
        key: 'referenceCost',
        formItemProps: {
          label: (
            <Flex>
              固定成本价
              {!isDistributionType ? (
                <SysTooltip
                  title={
                    <Flex vertical>
                      <span>
                        1、选择取明细固定成本：则按组合明细商品的（数量*固定成本价）自动合计，明细商品价格发生变化后，组合品将自动重新计算，如果存在明细的固定成本价为空则默认当做0处理
                      </span>
                      <span>2、选择手动录入：则需要手动填写</span>
                    </Flex>
                  }
                  className="cursor-help"
                />
              ) : null}
            </Flex>
          ),
          name: 'referenceCost',
        },
        renderFormItem: () => {
          return (
            <PriceInput
              disabled={isViewMode}
              handleFormValuesChange={handleFormValuesChange}
              isDistributionType={isDistributionType}
              filedKey="referenceCost"
              costVisibleControl
              autoText="明细固定成本"
              precision={4}
              primaryId={isViewMode ? id : undefined}
            />
          );
        },
      },
      {
        key: 'tagInfoList',
        formItemProps: { label: '组合标签', name: 'tagInfoList' },
        renderFormItem: () => <SetGoodsTag disabled={isViewMode} />,
      },
      {
        key: 'stockSync',
        type: 'checkbox',
        formItemProps: {
          label: (
            <Flex>
              库存同步
              <SysTooltip
                title={
                  <Flex vertical>
                    <Typography.Text className="text-white">
                      1、商品设置
                    </Typography.Text>
                    <Flex>
                      2、
                      <Typography.Link
                        authId={{
                          authId: authIdsMap.inventorySync.access,
                          authType: 'text',
                        }}
                        onClick={() => {
                          openTab(routerMap.inventorySync.route);
                        }}
                      >
                        店铺商品设置
                      </Typography.Link>
                    </Flex>
                    <Flex>
                      3、
                      <Typography.Link
                        authId={{
                          authId: authIdsMap.shopManagement.access,
                          authType: 'text',
                        }}
                        onClick={() => {
                          openTab(routerMap.shopManagement.route);
                        }}
                      >
                        店铺设置
                      </Typography.Link>
                    </Flex>
                    <div>
                      <Typography.Text className="text-white">
                        此处为商品设置，3处设置均需开启才会自动同步库存
                      </Typography.Text>
                    </div>
                    <div>
                      <Typography.Text className="text-white">
                        组合商品库存是根据组合明细商品的可销库存计算而得
                      </Typography.Text>
                    </div>
                  </Flex>
                }
                className="cursor-help"
              />
            </Flex>
          ),
          name: 'stockSync',
          valuePropName: 'checked',
          hidden: isDistributionType,
        },
        fieldProps: {
          disabled: isViewMode,
          options: enumTransformArray(OrderDisplayMethod),
        },
      },
      ...customFieldData,
    ];

    return list;
  }, [
    customFieldData,
    isViewMode,
    authCheckMap.combinationGoods.editGoodsInfoCode,
    isEditMode,
    isDistributionType,
    distributionType,
    handleFormValuesChange,
    id,
    openTab,
  ]);

  const handleNavigateFieldCustomSetting = () => {
    if (!authCheckMap.fieldCustomSetting.setting) {
      msgWarn(noAuthMessage);
      return;
    }

    openTab(routerMap.fieldCustomSetting.route);
  };

  return (
    <Partition
      title="基本信息"
      id={`baseInfo${pageId}`}
      extraNode={
        !isViewMode ? (
          <Typography.Link
            className="flex gap-xxs"
            onClick={handleNavigateFieldCustomSetting}
          >
            <SettingOutlined />
            {getFieldCustomTitle(FieldCustomBusinessType.商品)}
          </Typography.Link>
        ) : null
      }
    >
      <ConfigForm list={configFormList} proportion={4} />
    </Partition>
  );
};
