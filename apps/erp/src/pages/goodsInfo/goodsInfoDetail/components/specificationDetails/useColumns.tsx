import {
  MultiSupplierModal,
  SelectPackages,
  SupplierSelect,
  type SkuMultiSupplierInfo,
} from '@/components/biz';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import {
  Form,
  InputNumber,
  Input,
  inputNumberProps,
  SysTooltip,
  Typography,
  UploadTypeEnum,
  useAuthProps,
  type EditableTableProps,
  type UploadFile,
  type IOption,
  type FormInstance,
  imageValidatorRules,
  MAX_AUTO_CORRECT_IMAGE_SIZE,
  type NewUploadFile,
} from '@slt/base-ui';
import { net } from '@slt/net';
import {
  basicGoodsCheckOuterId,
  basicSupplierMerchantSelectInput,
} from '@slt/services';
import { UploadStatus } from '@slt/upload-core';
import {
  echoUploadImg,
  maxInputDecimal,
  maxInputInt,
  maxInputPrice,
  maxInputWeight,
  ResourceAssociateEnum,
} from '@slt/utils';
import { isNil, toNumber } from 'lodash-es';
import { useAuthCheckMap } from '@/hooks/useAuthCheckMap';
import { useMemo } from 'react';
import { BatchModify } from './BatchModify';
import { BatchModifyStockSync } from './BatchModifyStockSync';
import { authIdsMap } from '@/constants/authIds';

type Props = {
  isDistributionGoods: boolean;
  isViewMode: boolean;
  isEditMode: boolean;
  distributionType?: string;
  handleBatchModify: (key: string, val: number) => void;
  handleBatchModifyStockSync: (val: string) => void;
  handleRowLevelPriceBlur: (
    type: 'basicDistributionPrice' | 'lowestPrice' | 'standardPrice',
    index?: number,
  ) => void;
  handleMultiSupplierChange: (
    index: number,
    value: SkuMultiSupplierInfo[],
  ) => void;
  price: any;
};

export const useColumns = (props: Props) => {
  const {
    isDistributionGoods,
    isViewMode,
    isEditMode,
    distributionType,
    handleBatchModify,
    handleBatchModifyStockSync,
    handleRowLevelPriceBlur,
    handleMultiSupplierChange,
    price,
  } = props;

  const form = Form.useFormInstance();
  const { authCheckMap } = useAuthCheckMap();
  const goodsNo = Form.useWatch(['goodsNo'], form);
  const goodsName = Form.useWatch(['goodsName'], form);
  const resource = Form.useWatch(['resource'], form);
  const { hasAuth: stockSyncAuth } = useAuthProps({ authId: '2093' });

  const { openTab } = useOpenTab();

  const columns: EditableTableProps<Record<string, any>>['columns'] =
    useMemo(() => {
      return [
        {
          title: '规格图',
          dataIndex: 'imageUrl',
          key: 'imageUrl',
          valueType: 'singleImageUpload',
          width: 60,
          fieldProps: {
            noClick: true,
            readonly: isViewMode,
            maxSingleSize: MAX_AUTO_CORRECT_IMAGE_SIZE,
            customUploadType: {
              'image/png': ['.png'],
              'image/jpeg': ['.jpg', '.jpeg'],
            },
            checkAfterUpload: true,
            checkRules: {
              acceptSuffix: ['.png', '.jpg', '.jpeg'],
              maxSize: 10,
            },
            extraElementRender: (props: any) => (
              <SelectPackages
                {...props}
                resourceType={ResourceAssociateEnum.商品}
                createRelatedAuthId="2101"
                basicInfo={{
                  id: '',
                  code: goodsNo,
                  name: goodsName,
                }}
                checkboxMode="single"
                relatedPackage={resource}
                onRelatedPackage={async (data) => {
                  if (data[0]) {
                    form.setFieldValue('resource', {
                      id: data[0].resourceId,
                      name: data[0].resourceName,
                    });

                    if (data[0].cover) {
                      if (data[0].mainPicList.length) {
                        form.setFieldValue(
                          'mainPicUrlList',
                          data[0].mainPicList.map((item) =>
                            echoUploadImg(item.url),
                          ),
                        );
                        if (data[0].detailPicList.length) {
                          form.setFieldValue(
                            'detailPicInfoList',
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

                  const isAllSuccess = value.every((file) => {
                    return file.status === UploadStatus.Done;
                  });
                  if (!isAllSuccess) {
                    return Promise.reject(new Error('存在图片没有上传成功'));
                  }

                  if (
                    value?.some(
                      (item) => item?.checkedInfo?.result === false,
                    ) ||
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
          key: 'goodsSkuNo',
          width: 200,
          valueType: 'input',
          columnSettingConfig: {
            disableVisible: true,
          },
          formItemProps: {
            rules: [
              {
                validator: async (_, value) => {
                  if (!value) {
                    return Promise.resolve();
                  }

                  const response = await net.fetch(
                    basicGoodsCheckOuterId({
                      outerId: value,
                      itemType: 'SKU',
                      distributionType,
                    }),
                  );
                  if (response.success) {
                    return Promise.resolve();
                  } else {
                    return Promise.reject(response.message);
                  }
                },
              },
            ],
            validateTrigger: 'onBlur',
          },
          renderFormItem: (record) => {
            const isDisabled =
              isDistributionGoods ||
              isViewMode ||
              (!authCheckMap.goodsInfo.editGoodsInfoCode &&
                isEditMode &&
                record?.id);

            return (
              <Input
                maxLength={50}
                disabled={isDisabled}
                size="small"
                placeholder="请输入"
              />
            );
          },
        },
        {
          title: '规格名称',
          key: 'goodsSkuName',
          valueType: 'input',
          width: 200,
          columnSettingConfig: {
            disableVisible: true,
          },
          fieldProps: {
            maxLength: 100,
            disabled: isDistributionGoods || isViewMode,
          },
        },
        {
          title: '规格条码',
          key: 'skuBarcode',
          valueType: 'input',
          fieldProps: {
            maxLength: 50,
            disabled: isDistributionGoods || isViewMode,
          },
          formItemProps: {
            rules: [
              {
                validator: async (_, value: string) => {
                  if (!value) {
                    return Promise.resolve();
                  }

                  const response = await net.fetch(
                    basicGoodsCheckOuterId({
                      itemType: 'skuBarcode',
                      distributionType,
                      outerId: value,
                    }),
                  );
                  if (response.success) {
                    return Promise.resolve();
                  } else {
                    return Promise.reject(new Error(response.message));
                  }
                },
              },
            ],
            validateTrigger: 'onBlur',
          },
        },
        {
          title: '重量(kg)',
          key: 'weight',
          titleRender: (text) => (
            <BatchModify
              title={text}
              fieldProps={{
                ...inputNumberProps.milliGramWeight,
                min: 0,
                max: maxInputWeight,
                precision: 6,
              }}
              disabled={isDistributionGoods || isViewMode}
              handleSubmit={(val) => handleBatchModify('weight', val)}
            />
          ),
          valueType: 'inputNumber',
          fieldProps: {
            step: 0.000001,
            precision: 6,
            min: 0,
            max: maxInputWeight,
            disabled: isDistributionGoods || isViewMode,
          },
        },
        {
          title: '箱规',
          key: 'cartonDimensions',
          valueType: 'inputNumber',
          titleRender: (text?: number) => (
            <BatchModify
              title={text}
              fieldProps={{
                ...inputNumberProps.int,
                precision: 0,
                min: 1,
                max: maxInputInt,
              }}
              disabled={isViewMode}
              handleSubmit={(val) => handleBatchModify('cartonDimensions', val)}
            />
          ),
          fieldProps: {
            step: 1,
            precision: 0,
            min: 1,
            max: maxInputInt,
            disabled: isViewMode,
          },
        },
        {
          key: 'defaultSupplierIndex',
          visible: false,
          hidden: isDistributionGoods,
          needColumnSetting: false,
        },
        {
          key: 'multiSupplierList',
          visible: false,
          hidden: isDistributionGoods,
          needColumnSetting: false,
        },
        {
          title: '默认供应商',
          key: 'defaultSupplier',
          width: 180,
          hidden: isDistributionGoods,
          formItemProps: {
            rules: [
              ({ getFieldsValue }: FormInstance) => ({
                validator: (
                  _: unknown,
                  value?: { value: string; label: string },
                ) => {
                  // 填写了供应商规格编码、供应商商品编码、供应商备注任一一个，需校验默认供应商必填

                  if (value?.value) {
                    // 已选择供应商
                    return Promise.resolve();
                  }

                  const {
                    defaultSupplierSkuNo,
                    defaultSupplierSpuNo,
                    defaultSupplierRemark,
                  } = getFieldsValue() as {
                    defaultSupplierSkuNo?: string;
                    defaultSupplierSpuNo?: string;
                    defaultSupplierRemark?: string;
                  };

                  if (
                    defaultSupplierSkuNo ||
                    defaultSupplierSpuNo ||
                    defaultSupplierRemark
                  ) {
                    return Promise.reject(new Error('请选择供应商'));
                  }

                  return Promise.resolve();
                },
              }),
            ],
            dependencies: [
              'defaultSupplierSkuNo',
              'defaultSupplierSpuNo',
              'defaultSupplierRemark',
            ],
          },
          renderFormItem: (_: unknown, index: number) => {
            // 这里只有非默认供应商的选择
            const disableSupplierValues = (
              (form.getFieldValue([
                'skuInfoList',
                index,
                'multiSupplierList',
              ]) ?? []) as SkuMultiSupplierInfo[]
            )
              .filter((item) => item.supplier?.value)
              .map((item) => item.supplier.value);

            return (
              <SupplierSelect
                labelInValue
                placeholder="请选择"
                disabled={isViewMode}
                request={basicSupplierMerchantSelectInput}
                size="small"
                params={{
                  enable: 1,
                }}
                transformData={(data) =>
                  (data as IOption[]).map((item) => ({
                    ...item,
                    disabled: disableSupplierValues.includes(
                      String(item.value),
                    ),
                  }))
                }
              />
            );
          },
        },
        {
          title: '供应商规格编码',
          key: 'defaultSupplierSkuNo',
          width: 200,
          valueType: 'input',
          hidden: isDistributionGoods,
          fieldProps: {
            disabled: isViewMode,
            maxLength: 50,
          },
        },
        {
          title: '供应商商品编码',
          key: 'defaultSupplierSpuNo',
          width: 200,
          valueType: 'input',
          hidden: isDistributionGoods,
          fieldProps: {
            disabled: isViewMode,
            maxLength: 50,
          },
        },
        {
          title: '供应商备注',
          key: 'defaultSupplierRemark',
          width: 200,
          valueType: 'input',
          hidden: isDistributionGoods,
          fieldProps: {
            disabled: isViewMode,
            maxLength: 200,
          },
        },
        {
          title: '库存',
          key: 'stock',
          hidden: !isDistributionGoods,
          titleRender: (text) => (
            <BatchModify
              title={text}
              fieldProps={{
                ...inputNumberProps.price,
                precision: 2,
                min: 0,
                max: maxInputDecimal,
              }}
              disabled={isViewMode}
              handleSubmit={(val) => handleBatchModify('stock', val)}
            />
          ),
          valueType: 'inputNumber',
          fieldProps: {
            ...inputNumberProps.price,
            precision: 2,
            min: 0,
            max: maxInputDecimal,
            disabled: isViewMode,
          },
        },
        {
          title: '成本价',
          key: 'costPrice',
          valueType: 'inputNumber',
          hidden: !isDistributionGoods,
          titleRender: (text) => (
            <BatchModify
              title={text}
              fieldProps={{
                ...inputNumberProps.price,
                min: 0,
                max: maxInputPrice,
              }}
              disabled={isViewMode}
              handleSubmit={(val) => handleBatchModify('costPrice', val)}
            />
          ),
          fieldProps: {
            ...inputNumberProps.price,
            min: 0,
            max: maxInputPrice,
            disabled: isViewMode,
          },
        },
        {
          title: '标准售价',
          key: 'standardPrice',
          valueType: 'inputNumber',
          titleRender: (text) => (
            <BatchModify
              title={text}
              fieldProps={{
                ...inputNumberProps.price,
                min: 0,
                max: maxInputWeight,
              }}
              disabled={isDistributionGoods || isViewMode}
              handleSubmit={(val) => handleBatchModify('standardPrice', val)}
            />
          ),
          formItemProps: {
            rules: [
              {
                validator: (_, value) => {
                  if (
                    !isNil(price) &&
                    !isNil(value) &&
                    toNumber(value) > toNumber(price)
                  ) {
                    return Promise.reject('不能超过定价');
                  } else {
                    return Promise.resolve();
                  }
                },
              },
            ],
            validateTrigger: ['onChange', 'onBlur'],
          },
          renderFormItem: (_, index) => {
            return (
              <InputNumber
                {...inputNumberProps.price}
                min={0}
                max={maxInputPrice}
                disabled={isDistributionGoods || isViewMode}
                size="small"
                placeholder="请输入"
                onBlur={() => handleRowLevelPriceBlur('standardPrice', index)}
              />
            );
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
                max: maxInputWeight,
              }}
              disabled={isDistributionGoods || isViewMode}
              handleSubmit={(val) => handleBatchModify('lowestPrice', val)}
            />
          ),
          formItemProps: {
            rules: [
              ({ getFieldValue }) => ({
                validator(_, value) {
                  const standardPrice = getFieldValue('standardPrice');
                  if (
                    value >= 0 &&
                    typeof standardPrice === 'number' &&
                    standardPrice < value
                  ) {
                    return Promise.reject('不能超过标准售价');
                  }
                  return Promise.resolve();
                },
              }),
            ],
            dependencies: ['standardPrice'],
            validateTrigger: ['onChange', 'onBlur'],
          },
          renderFormItem: (_, index) => {
            return (
              <InputNumber
                {...inputNumberProps.price}
                min={0}
                max={maxInputPrice}
                disabled={isDistributionGoods || isViewMode}
                size="small"
                placeholder="请输入"
                onBlur={() => handleRowLevelPriceBlur('lowestPrice', index)}
              />
            );
          },
        },
        {
          title: '基础分销价',
          key: 'basicDistributionPrice',
          valueType: 'inputNumber',
          titleRender: (text) => (
            <BatchModify
              title={text}
              fieldProps={{
                ...inputNumberProps.price,
                min: 0,
                max: maxInputWeight,
              }}
              disabled={isViewMode}
              handleSubmit={(val) =>
                handleBatchModify('basicDistributionPrice', val)
              }
            />
          ),
          formItemProps: {
            rules: [
              {
                validator: (_, value) => {
                  if (
                    !isNil(price) &&
                    !isNil(value) &&
                    toNumber(value) > toNumber(price)
                  ) {
                    return Promise.reject('不能超过定价');
                  } else {
                    return Promise.resolve();
                  }
                },
              },
            ],
            validateTrigger: ['onChange', 'onBlur'],
          },
          renderFormItem: (_, index) => {
            return (
              <InputNumber
                {...inputNumberProps.price}
                min={0}
                max={maxInputPrice}
                disabled={isViewMode}
                size="small"
                placeholder="请输入"
                onBlur={() =>
                  handleRowLevelPriceBlur('basicDistributionPrice', index)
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
                max: maxInputWeight,
              }}
              disabled={isViewMode}
              handleSubmit={(val) => handleBatchModify('l1', val)}
            />
          ),
          fieldProps: {
            ...inputNumberProps.price,
            min: 0,
            max: maxInputPrice,
            disabled: isViewMode,
          },
          formItemProps: {
            rules: [
              {
                validator: (_, value) => {
                  if (value < 0) {
                    return Promise.reject('价格不能小于0');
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
                max: maxInputWeight,
              }}
              disabled={isViewMode}
              handleSubmit={(val) => handleBatchModify('l2', val)}
            />
          ),
          fieldProps: {
            ...inputNumberProps.price,
            min: 0,
            max: maxInputPrice,
            disabled: isViewMode,
          },
          formItemProps: {
            rules: [
              {
                validator: (_, value) => {
                  if (value < 0) {
                    return Promise.reject('价格不能小于0');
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
              disabled={isViewMode}
              handleSubmit={(val) => handleBatchModify('l3', val)}
            />
          ),
          fieldProps: {
            ...inputNumberProps.price,
            min: 0,
            max: maxInputWeight,
            disabled: isViewMode,
          },
          formItemProps: {
            rules: [
              {
                validator: (_, value) => {
                  if (value < 0) {
                    return Promise.reject('价格不能小于0');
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
              disabled={isViewMode}
              handleSubmit={(val) => handleBatchModify('l4', val)}
            />
          ),
          fieldProps: {
            ...inputNumberProps.price,
            min: 0,
            max: maxInputWeight,
            disabled: isViewMode,
          },
          formItemProps: {
            rules: [
              {
                validator: (_, value) => {
                  if (value < 0) {
                    return Promise.reject('价格不能小于0');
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
              disabled={isViewMode}
              handleSubmit={(val) => handleBatchModify('l5', val)}
            />
          ),
          fieldProps: {
            ...inputNumberProps.price,
            min: 0,
            max: maxInputPrice,
            disabled: isViewMode,
          },
          formItemProps: {
            rules: [
              {
                validator: (_, value) => {
                  if (value < 0) {
                    return Promise.reject('价格不能小于0');
                  } else {
                    return Promise.resolve();
                  }
                },
              },
            ],
          },
        },
        stockSyncAuth
          ? {
              title: '库存同步',
              titleRender: (text: string) => (
                <BatchModifyStockSync
                  disabled={isViewMode}
                  title={
                    <>
                      {text}
                      <SysTooltip
                        title={
                          <div>
                            <div>库存同步有3层设置：</div>
                            <div>1、商品设置</div>
                            <div>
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
                            </div>
                            <div>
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
                            </div>
                            <div>
                              此处为商品设置，3处设置均需开启才会自动同步库存
                            </div>
                          </div>
                        }
                      />
                    </>
                  }
                  handleSubmit={(val) => {
                    handleBatchModifyStockSync(val);
                  }}
                />
              ),
              key: 'syncStock',
              valueType: 'checkbox',
              formItemProps: {
                valuePropName: 'checked',
              },
              fieldProps: {
                disabled: isViewMode,
              },
            }
          : undefined,

        {
          title: '操作',
          key: 'action',
          fixed: 'right',
          hidden: isDistributionGoods,
          noFormItem: true,
          renderFormItem: (
            record:
              | {
                  goodsSkuNo?: string;
                  goodsSkuName?: string;
                  multiSupplierList?: SkuMultiSupplierInfo[];
                  defaultSupplierIndex?: number;
                  defaultSupplier?: SkuMultiSupplierInfo['supplier'];
                  defaultSupplierSkuNo?: SkuMultiSupplierInfo['supplierSkuNo'];
                  defaultSupplierSpuNo?: SkuMultiSupplierInfo['supplierSpuNo'];
                  defaultSupplierRemark?: SkuMultiSupplierInfo['supplierRemark'];
                }
              | undefined,
            index: number,
          ) => {
            const {
              goodsSkuNo,
              goodsSkuName,
              defaultSupplierIndex = 0,
              multiSupplierList = [],
              defaultSupplier,
              defaultSupplierSkuNo,
              defaultSupplierSpuNo,
              defaultSupplierRemark,
            } = record ?? {};

            const isExistDefaultSupplier =
              defaultSupplier?.value ||
              defaultSupplierSkuNo ||
              defaultSupplierSpuNo ||
              defaultSupplierRemark;

            const defaultSupplierInfo = isExistDefaultSupplier
              ? [
                  {
                    supplier: defaultSupplier,
                    supplierSkuNo: defaultSupplierSkuNo,
                    supplierSpuNo: defaultSupplierSpuNo,
                    supplierRemark: defaultSupplierRemark,
                    preset: true,
                  },
                ]
              : [];

            const list = [
              ...multiSupplierList.slice(0, defaultSupplierIndex),
              ...defaultSupplierInfo,
              ...multiSupplierList.slice(defaultSupplierIndex),
            ];

            return isViewMode ? (
              <MultiSupplierModal
                type="view"
                trigger={<Typography.Link>多供应商</Typography.Link>}
                skuCode={goodsSkuNo}
                skuName={goodsSkuName}
                list={list.map(({ supplier, ...rest }) => ({
                  ...rest,
                  supplierId: supplier?.value,
                  supplierName: supplier?.label,
                }))}
              />
            ) : (
              <MultiSupplierModal
                type="edit"
                trigger={<Typography.Link>多供应商</Typography.Link>}
                skuCode={goodsSkuNo}
                skuName={goodsSkuName}
                list={list}
                onChange={(list) => {
                  handleMultiSupplierChange(index, list);
                }}
              />
            );
          },
        },
      ].filter((col) => !!col && !col?.hidden);
    }, [
      isViewMode,
      isDistributionGoods,
      distributionType,
      stockSyncAuth,
      goodsNo,
      goodsName,
      resource,
      form,
      authCheckMap.goodsInfo.editGoodsInfoCode,
      isEditMode,
      handleBatchModify,
      price,
      handleRowLevelPriceBlur,
      openTab,
      handleBatchModifyStockSync,
      handleMultiSupplierChange,
    ]);

  return columns;
};
