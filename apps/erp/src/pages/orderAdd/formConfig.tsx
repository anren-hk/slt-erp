import { ShopType } from '@/components/biz';
import { useUserInfo } from '@/store/system';
import type { FormInstance, FormItemConfigDTO, IOption } from '@slt/base-ui';
import { Flex, inputNumberProps, Typography } from '@slt/base-ui';
import { useMemo } from 'react';

import { callNumberRegexp, mobileWithExtRegexp } from '@slt/base-utils';
import { AddressCascader, type AddressCascaderRef } from '@slt/biz-ui';
import {
  basicDistributorMerchantSelectInput,
  basicShopTenantSelectPermissionFromDistributor,
  basicSupplierMerchantSelectInput,
  iacUserSelectInputMore,
  tmsUserLogisticsSelectList,
  type AccountBalanceFrontendDTO,
} from '@slt/services';
import type { CooperativeStatusEnum } from '@slt/utils';
import {
  CreateBusinessType,
  DeliveryType,
  enumToOptions,
  maxInputDecimal,
} from '@slt/utils';
import type { SalesOrderAddFormProps, SalesTotalCalcTypes } from './type';
import { validateMobileRule } from '@/utils/common';

export interface IProps {
  form: FormInstance<SalesOrderAddFormProps>;

  tenantId?: string;
  getShopOptions?: (options: IOption[]) => void;
  setCustomer?: React.Dispatch<
    React.SetStateAction<{ cooperationStatus: CooperativeStatusEnum } | null>
  >;
}

const useOrderAddFormConfig = (props: IProps) => {
  const { form, getShopOptions, setCustomer } = props;
  const { createBusinessType, distributorId } = form.getFieldsValue();
  const isGx = createBusinessType === CreateBusinessType['供销'];
  const isDx = createBusinessType === CreateBusinessType['代销'];
  const shopDisabled = (isDx || isGx) && !distributorId;
  const userInfo = useUserInfo();
  const shopRequestConfig = useMemo(() => {
    if ((isDx || isGx) && userInfo?.tenantId && distributorId?.value) {
      return {
        request: basicShopTenantSelectPermissionFromDistributor,
        params: {
          tenantId: userInfo?.tenantId || '',
          distributorId: distributorId?.value || '',
          enable: true,
        },
      };
    }
    return {
      params: {
        typeList: [ShopType.OnlineShop, ShopType.OfflineShop, 4], //排除面单店铺
        enable: true,
      },
    };
  }, [distributorId?.value, isDx, userInfo?.tenantId, isGx]);

  const getOrderAddBaseInfoConfigs = useMemo(() => {
    return ({
      form,
    }: {
      form?: FormInstance<SalesOrderAddFormProps>;
    }): FormItemConfigDTO[] => {
      return [
        {
          key: 'createBusinessType',
          type: 'radio',
          formItemProps: {
            label: '业务类型',
            name: 'createBusinessType',
            rules: [{ required: true, message: '请选择业务类型' }],
          },
          fieldProps: {
            block: true,
            optionType: 'button',
            size: 'small',
            options: enumToOptions(CreateBusinessType),
          },
        },
        {
          type: 'supplierSelect',
          fieldProps: {
            allowClear: false,
            labelInValue: true,
            request: basicSupplierMerchantSelectInput,
            params: {
              enable: true,
              cooperationStatus: 4, //4:已经合作的供应商
            },
          },
          formItemProps: {
            label: '供应商',
            name: 'supplierId',
            rules: [
              {
                required: true,
                message: '请选择供应商',
              },
            ],
          },
          itemUpdateConfig: {
            shouldUpdateKey: 'createBusinessType',
            showCondition: [
              {
                fieldKey: 'createBusinessType',
                fieldValue: [
                  CreateBusinessType['分销'],
                  CreateBusinessType['代销'],
                ],
              },
            ],
          },
        },
        {
          type: 'clientSelect',
          formItemProps: {
            label: '分销商',
            name: 'distributorId',
            rules: [
              {
                required: true,
                message: '请选择分销商',
              },
            ],
          },
          fieldProps: {
            labelInValue: true,
            request: basicDistributorMerchantSelectInput,
            onChange: (_: unknown, option: Record<string, any>) => {
              setCustomer?.(JSON.parse(option?.extra || '{}'));
            },
            params: {
              enable: true,
              cooperationStatus:
                createBusinessType === CreateBusinessType['代销']
                  ? 4
                  : undefined, //代销-4:已经合作的分销商
              merchantCustomerTypeList:
                createBusinessType === CreateBusinessType['供销']
                  ? [3]
                  : undefined, //供销-3:客户类型为“分销”的客户
            },
          },
          itemUpdateConfig: {
            shouldUpdateKey: 'createBusinessType',
            showCondition: [
              {
                fieldKey: 'createBusinessType',
                fieldValue: [
                  CreateBusinessType['供销'],
                  CreateBusinessType['代销'],
                ],
              },
            ],
          },
        },
        {
          key: 'shopId',
          type: 'shopSelect',
          fieldProps: {
            allowClear: true,
            labelInValue: true,
            manual: shopRequestConfig?.request ? true : false,
            dependenceFields: ['distributorId'],
            placeholder: '请选择店铺',
            ...shopRequestConfig,
            disabled: shopDisabled,
            showAddBtn: [
              CreateBusinessType['普通'],
              CreateBusinessType['分销'],
            ].includes(createBusinessType),
            getOptions: getShopOptions,
          },
          formItemProps: {
            label: '店铺',
            name: 'shopId',
            rules: [{ required: true, message: '请选择店铺' }],
            extra: shopDisabled ? (
              <Typography.Text className="text-error-text">
                请先选择分销商
              </Typography.Text>
            ) : (
              ''
            ),
          },
        },
        {
          key: 'extOriginalId',
          type: 'input',
          fieldProps: {
            maxLength: 50,
            allowClear: true,
          },
          formItemProps: {
            label: '线上交易单号',
            name: 'extOriginalId',
          },
        },
        {
          key: 'warehouseId',
          type: 'warehouseSelect',
          fieldProps: {
            allowClear: true,
            labelInValue: true,
            fieldNames: {
              label: 'label',
              value: 'value',
            },
            params: {
              enable: true,
            },
          },
          formItemProps: {
            label: '仓库',
            name: 'warehouseId',
          },
        },
        {
          key: 'deliveryMethod',
          type: 'select',
          formItemProps: {
            label: '配送方式',
            name: 'deliveryMethod',
          },
          fieldProps: {
            allowClear: true,
            options: enumToOptions(DeliveryType),
          },
        },
        {
          key: 'logisticsId',
          type: 'logisticsCompanySelect',
          fieldProps: {
            allowClear: true,
            labelInValue: true,
            request: tmsUserLogisticsSelectList,
          },
          formItemProps: {
            label: '物流公司',
            name: 'logisticsId',
          },
          itemUpdateConfig: {
            shouldUpdateKey: 'deliveryMethod',
            showCondition: [
              {
                fieldKey: 'deliveryMethod',
                fieldValue: [DeliveryType['物流']],
              },
            ],
          },
        },
        {
          key: 'buyerWords',
          type: 'input',
          fieldProps: {
            maxLength: 200,
            allowClear: true,
          },
          formItemProps: {
            label: '买家留言',
            name: 'buyerWords',
          },
        },
        {
          key: 'sellerWords',
          type: 'input',
          formItemProps: {
            label: '卖家备注',
            name: 'sellerWords',
          },
          fieldProps: {
            allowClear: true,
            maxLength: 200,
          },
        },
        {
          key: 'remark',
          type: 'input',
          formItemProps: {
            label: '系统备注',
            name: 'remark',
          },
          fieldProps: {
            maxLength: 200,
            allowClear: true,
          },
        },
        {
          key: 'salesManId',
          type: 'staffSelect',
          fieldProps: {
            allowClear: true,
            placeholder: '请选择业务员',
            fieldNames: {
              label: 'label',
              value: 'value',
            },
            request: iacUserSelectInputMore,
          },
          formItemProps: {
            label: '业务员',
            name: 'salesManId',
          },
        },
      ];
    };
  }, [
    createBusinessType,
    getShopOptions,
    shopDisabled,
    shopRequestConfig,
    setCustomer,
  ]);

  const getOrderAddSellerInfoConfigs = useMemo(() => {
    return (params: {
      form?: FormInstance;
      addressCascaderRef?: React.RefObject<AddressCascaderRef>;
    }): FormItemConfigDTO[] => {
      const { addressCascaderRef } = params;
      return [
        {
          key: 'receiverName',
          type: 'input',
          fieldProps: {
            maxLength: 50,
          },
          formItemProps: {
            label: '姓名',
            name: ['receiveAddressRequest', 'receiverName'],
            rules: [{ required: true, message: '请输入姓名' }],
          },
        },
        {
          key: 'receiverMobile',
          type: 'input',
          formItemProps: {
            label: '手机号',
            name: ['receiveAddressRequest', 'receiverMobile'],
            rules: [
              validateMobileRule(['receiveAddressRequest', 'receiverTel']),
              {
                pattern: mobileWithExtRegexp,
                message: '手机号格式不正确',
              },
            ],
          },
        },
        {
          key: 'receiverTel',
          type: 'input',
          formItemProps: {
            label: '电话',
            name: ['receiveAddressRequest', 'receiverTel'],
            rules: [
              validateMobileRule(['receiveAddressRequest', 'receiverMobile']),
              {
                pattern: callNumberRegexp,
                message: '电话号格式不正确',
              },
            ],
          },
        },
        {
          key: 'deliveryAddress',
          colProps: { span: 12 },
          formItemProps: {
            label: '地址',
            name: ['receiveAddressRequest', 'deliveryAddress'],
            className: 'mb-sm',
            rules: [
              { required: true, message: '请选择地址' },
              () => ({
                validator(_, value) {
                  //订单地址支持只选到区级
                  return value?.length < 3
                    ? Promise.reject(new Error('地址至少选到区级'))
                    : Promise.resolve();
                },
              }),
            ],
          },
          renderFormItem: () => (
            <AddressCascader
              ref={addressCascaderRef}
              allowClear={false}
              placeholder="请选择发件人地址"
              labelInValue
              changeOnSelect
            />
          ),
        },
        {
          key: 'receiverAddress',
          colProps: { span: 12 },
          type: 'input',
          formItemProps: {
            wrapperCol: { span: 24 },
            name: ['receiveAddressRequest', 'receiverAddress'],
            rules: [{ required: true, message: '请输入详细地址' }],
          },
          fieldProps: {
            maxLength: 200,
            showCount: true,
            placeholder: '请输入详细地址',
          },
        },
      ];
    };
  }, []);

  const getOrderFinancialInfoConfigs = useMemo(() => {
    return (params: {
      createBusinessType: CreateBusinessType;
      accountBalance?: AccountBalanceFrontendDTO;
      isDisabledPostAmount: boolean;
      handleOneKeyFilling: (key: string) => void;
      setNewDiscounts: () => void;
      total: SalesTotalCalcTypes;
    }): FormItemConfigDTO[] => {
      const {
        createBusinessType,
        isDisabledPostAmount,
        handleOneKeyFilling,
        accountBalance,
        setNewDiscounts,
        total,
      } = params;
      return [
        {
          key: 'wholeDiscountAmount',
          type: 'inputNumber',
          fieldProps: {
            ...inputNumberProps.price,
            min: 0,
            max: maxInputDecimal,
            placeholder: '优惠会分摊到每个商品上',
          },
          formItemProps: {
            label: '优惠',
            initialValue: 0,
            name: ['saleOrderFinanceRequest', 'wholeDiscountAmount'],
            extra: (
              <Flex justify="flex-end">
                <Typography.Link onClick={() => setNewDiscounts()}>
                  一键分摊
                </Typography.Link>
              </Flex>
            ),

            //不能输入比折后金额之和(total?.goodsAmount)更大的数字
            rules: [
              {
                validator: (_, value) => {
                  if (value && value > total.amountExcludeAllocationAmount) {
                    return Promise.reject(
                      new Error('输入的优惠不能大于折后金额之和'),
                    );
                  }
                  return Promise.resolve();
                },
              },
            ],
          },
        },
        // {
        //   key: 'finalDiscountAmount',
        //   type: 'inputNumber',
        //   fieldProps: {
        //     ...inputNumberProps.price,
        //     disabled: true,
        //     min: 0,
        //   },
        //   formItemProps: {
        //     label: '优惠后金额',
        //     name: ['saleOrderFinanceRequest', 'finalDiscountAmount'],
        //   },
        // },
        {
          key: 'postAmount',
          type: 'inputNumber',
          fieldProps: {
            ...inputNumberProps.price,
            min: 0,
            max: maxInputDecimal,
          },
          formItemProps: {
            label: '运费收入',
            initialValue: 0,
            name: ['saleOrderFinanceRequest', 'postAmount'],
          },
        },
        {
          key: 'totalReceiveAmount',
          type: 'inputNumber',
          fieldProps: {
            ...inputNumberProps.price,
            disabled: true,
            min: 0,
            max: maxInputDecimal,
          },
          formItemProps: {
            label: '本单应收',
            name: ['saleOrderFinanceRequest', 'totalReceiveAmount'],
          },
        },
      ];
    };
  }, []);

  return {
    getOrderAddBaseInfoConfigs,
    getOrderFinancialInfoConfigs,
    getOrderAddSellerInfoConfigs,
  };
};

export default useOrderAddFormConfig;
