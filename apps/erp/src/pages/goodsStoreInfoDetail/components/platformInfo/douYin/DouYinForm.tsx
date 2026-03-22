import {
  Button,
  Flex,
  Form,
  interceptByCharacterCount,
  interceptExceedFormatter,
  Modal,
  msgError,
  msgInfo,
  msgSuccess,
  Spin,
} from '@slt/base-ui';
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { PerfectionInfoForm } from './PerfectionInfoForm';
import { InfoEditForm, type DouYinInfoEditFormRef } from './InfoEditForm';
import { useMutation, useQuery } from '@slt/net-query';
import {
  platformCategoryAttributes,
  platformRolloutGoodsDataSave,
  platformRolloutShopInfo,
  type DdRolloutInvokeProductCatPropertyDTO,
} from '@slt/services';
import {
  DataImageNumberType,
  echoUploadImg,
  PlatformTypeEnum,
} from '@slt/utils';
import { PlatformInfoContextProvider } from '../../platformInfoContext';
import { UploadStatus, type UploadFile } from '@slt/upload-core';
import { useGoodsStoreInfoContext } from '@/pages/goodsStoreInfoDetail/context';
import { formatCategoryAttributes, formatStringToUploadFiles } from './utils';
import type { CommonRecord } from '@slt/base-utils';
import { getDefaultValueBySku } from '../utils';
import { useActions } from '@/store/system';
import { isNil, round } from 'lodash-es';
import useRecentlyUsedCategories from '../../useRecentlyUsedCategories';

export const DouYinForm = () => {
  const [isPerfect, setIsPerfect] = useState(false);
  const { saveToLocalStorage, categories, setCategories } =
    useRecentlyUsedCategories({
      platformType: PlatformTypeEnum.抖音,
    });
  const { closeActiveTab, updateFormValueToLatest } = useActions();

  const infoEditFormRef = useRef<DouYinInfoEditFormRef>(null);

  const [perfectForm] = Form.useForm<any>();
  const [form] = Form.useForm<any>();

  const perfectCategoryList = Form.useWatch('categoryList', perfectForm);
  const categoryList = Form.useWatch('categoryList', form);

  const categoryId = useMemo(() => {
    return categoryList?.at(-1)?.value ?? perfectCategoryList?.at(-1)?.value;
  }, [perfectCategoryList, categoryList]);

  const { platformInfo, goodsInfo, platformRolloutRef } =
    useGoodsStoreInfoContext();
  const originalSkuIds = useMemo(() => {
    return platformInfo?.distributionSku?.map((item: any) => item.id) ?? [];
  }, [platformInfo]);

  const [isbn, setIsbn] = useState<string>(goodsInfo?.isbn);

  const { data, isLoading: isInitialLoading } = useQuery(
    platformRolloutShopInfo({
      platformType: PlatformTypeEnum.抖音,
      platformDistributionSpuId: platformInfo?.id,
    }),
  );

  const {
    data: categoryAttributesList,
    isLoading: isCategoryAttributesLoading,
  } = useQuery(
    platformCategoryAttributes<DdRolloutInvokeProductCatPropertyDTO[]>({
      platformType: PlatformTypeEnum.抖音,
      categoryId,
    }),
    {
      queryOptions: {
        enabled: !!categoryId,
      },
    },
  );
  // 物流重量默认带入商品第一个规格的重量
  const setGoodsSkuFirstWeight = useCallback(() => {
    const distributionSku = platformInfo?.distributionSku;

    if (distributionSku.length) {
      form.setFieldsValue({
        weight: distributionSku[0]?.weight
          ? Number(distributionSku[0]?.weight)
          : undefined,
      });
    }
  }, [form, platformInfo]);

  useLayoutEffect(() => {
    if (data) {
      const {
        rolloutSkuList,
        categoryList,
        description,
        pic,
        whiteBackGroundPicUrl,
        specName,
        name,
        payType,
        afterSaleService,
        platformSpuId,
        weight,
        weightUnit,
        skuNameCutOff,
      } = data?.data ?? {};

      if (data?.exist) {
        setIsPerfect(true);

        // 处理类目属性
        const { propertiesMap } = data?.data ?? {};
        const categoryAttributes: CommonRecord = {};

        Object.entries(propertiesMap ?? {}).forEach(([key, value]) => {
          if (Object.keys(value?.[0] ?? {}).length === 0) {
            return;
          }

          if (value.length === 1) {
            if (Number(value[0].value) === 0) {
              if (value[0].name) {
                categoryAttributes[key] = value[0].name;
              }
            } else {
              categoryAttributes[key] = {
                label: value[0].name,
                value: Number(value[0].value),
              };
            }
          } else if (value.length > 1) {
            if (Number(value[0].value) !== 0) {
              categoryAttributes[key] = value.map((item) => ({
                label: item.name,
                value: Number(item.value),
              }));
            } else {
              categoryAttributes[key] = value.map((item) => item.name);
            }
          }
        });

        const specList = rolloutSkuList?.map((item) => ({
          id: item.id,
          label: skuNameCutOff
            ? interceptByCharacterCount(item.name, 64)
            : item.name,
          img: item.skuImg ? [echoUploadImg(item.skuImg)] : undefined,
        }));

        const newRolloutSkuList = rolloutSkuList?.map((sku) => {
          const { id, price, quantity } = sku;

          return {
            id,
            price,
            quantity,
          };
        });

        form.setFieldsValue({
          weight: !isNil(weight) ? Number(weight) : undefined,
          weightUnit: Number(weightUnit),
          name,
          specName,
          payType,
          platformSpuId,
          categoryList: categoryList?.map((item) => ({
            label: item.categoryName,
            value: item.categoryId,
          })),
          picList: formatStringToUploadFiles(pic),
          descriptionList: formatStringToUploadFiles(description),
          whiteBackGroundPicUrlList: formatStringToUploadFiles(
            whiteBackGroundPicUrl,
          ),
          afterSaleService,
          categoryAttributes,
          specList,
          rolloutSkuList: newRolloutSkuList,
        });

        return;
      }
    }
  }, [data, form]);

  const { mutate, isMutating: isSaveLoading } = useMutation(
    platformRolloutGoodsDataSave,
  );

  const handleOk = (isRollout = false) => {
    if (!isPerfect) {
      perfectForm.validateFields().then((values) => {
        const { name, categoryList, platformSpu } = values;

        const categoryAttributes = formatCategoryAttributes(
          categoryAttributesList ?? [],
          platformSpu,
          goodsInfo,
        );

        if (
          platformSpu?.categoryList.at(-1)?.categoryId !==
          categoryList?.at(-1)?.value
        ) {
          msgInfo('当前商品类目与标品类目不一致，已自动为你更换为所选标品类目');
        }

        const mainImage = platformInfo?.distributionMaterials
          ?.filter(
            (item: any) => item.materialType === DataImageNumberType.MainImage,
          )
          ?.map((item: any) => echoUploadImg(item.url));

        const detailImage = platformInfo?.distributionMaterials
          ?.filter(
            (item: any) =>
              item.materialType === DataImageNumberType.DetailImage,
          )
          ?.map((item: any) => echoUploadImg(item.url));

        const formValues = form.getFieldsValue(true);

        form.resetFields();

        const specList = platformInfo?.distributionSku?.map((item: any) => ({
          id: item.id,
          label: data?.data?.skuNameCutOff
            ? interceptByCharacterCount(item.distributionSkuName, 64)
            : item.distributionSkuName,
          img: item.imageUrl ? [echoUploadImg(item.imageUrl)] : undefined,
        }));

        const rolloutSkuList = platformInfo?.distributionSku?.map(
          (sku: any) => {
            const { stock, price } = getDefaultValueBySku(sku, data?.data);

            return {
              id: sku.id,
              quantity: stock,
              price,
            };
          },
        );

        form.setFieldsValue({
          name,
          payType: formValues.payType,
          platformSpuId: platformSpu?.spuId,
          categoryList: platformSpu?.categoryList.map((item: any) => ({
            label: item.categoryName,
            value: item.categoryId,
          })),
          specList: formValues.specList ?? specList,
          rolloutSkuList: formValues.rolloutSkuList ?? rolloutSkuList,
          specName: formValues.specName,
          categoryAttributes,
          picList: formValues.picList ?? mainImage,
          whiteBackGroundPicUrlList: formValues.whiteBackGroundPicUrlList,
          descriptionList: formValues.descriptionList ?? detailImage,
        });
        setGoodsSkuFirstWeight();
        setIsPerfect(true);
      });
    } else {
      form.validateFields().then(async (values) => {
        const {
          rolloutSkuList,
          specList,
          picList,
          descriptionList,
          categoryList,
          categoryAttributes,
          whiteBackGroundPicUrlList,
          ...rest
        } = values;

        const isExistOriginalSku = rolloutSkuList.some((item: any) =>
          originalSkuIds.includes(item.id),
        );

        if (!isExistOriginalSku) {
          msgError('【销售规格-书链通规格】至少添加1个当前平台资料下的规格');
          return;
        }

        const pic = (picList ?? [])
          .filter((item: UploadFile) => item.status === UploadStatus.Done)
          .map((item: UploadFile) => item.url);

        const description = (descriptionList ?? [])
          .filter((item: UploadFile) => item.status === UploadStatus.Done)
          .map((item: UploadFile) => item.url);

        const whiteBackGroundPicUrl = (whiteBackGroundPicUrlList ?? [])
          .filter((item: UploadFile) => item.status === UploadStatus.Done)
          .map((item: UploadFile) => item.url);

        const newRolloutSkuList = rolloutSkuList?.map((item: any) => {
          const targetSpec = specList?.find((spec: any) => spec.id === item.id);

          return {
            id: item.id,
            name: targetSpec?.label,
            price: item.price,
            quantity: item.quantity,
            skuImg: targetSpec?.img?.[0]?.url,
          };
        });

        const categoryLeafId = categoryList?.at(-1)?.value;

        const newCategoryList = categoryList?.map((item: any) => ({
          categoryName: item.label,
          categoryId: item.value,
        }));

        const propertiesMap: Record<
          string,
          Array<{ name: any; value: string | number; diyType: string }>
        > = {};

        Object.entries(categoryAttributes ?? {}).forEach(
          ([key, value]: [string, any]) => {
            if (!value) {
              return;
            }

            const target = categoryAttributesList?.find(
              (item) => item.propertyId === key,
            );

            if (target?.type === 'text') {
              propertiesMap[key] = [
                {
                  name: value,
                  value: 0,
                  diyType: target.diyType,
                },
              ];
            } else if (target?.type === 'select') {
              propertiesMap[key] = [
                {
                  name: value.label,
                  value: value.value,
                  diyType: target.diyType,
                },
              ];
            } else if (target?.type === 'multi_select') {
              propertiesMap[key] = value?.map((item: any) => ({
                name: item.label,
                value: item.value,
                diyType: target.diyType,
              }));
            } else if (target?.type === 'timestamp') {
              propertiesMap[key] = [
                {
                  name: value,
                  value: 0,
                  diyType: target.diyType,
                },
              ];
            } else if (target?.type === 'timerange') {
              propertiesMap[key] = [
                {
                  name: value?.[0],
                  value: 0,
                  diyType: target.diyType,
                },
                {
                  name: value?.[1],
                  value: 0,
                  diyType: target.diyType,
                },
              ];
            }
          },
        );

        const platformSpuId = form.getFieldValue('platformSpuId');

        const params = {
          ...rest,
          platformDistributionSpuId: platformInfo?.id,
          platformDistributionSpuNo: platformInfo?.distributionSpuCode,
          platformSpuId,
          rolloutSkuList: newRolloutSkuList,
          pic: pic.toString(),
          description: description.toString(),
          whiteBackGroundPicUrl: whiteBackGroundPicUrl.toString(),
          categoryLeafId,
          categoryList: newCategoryList,
          propertiesMap,
          weight: !isNil(rest?.weight) ? round(rest?.weight, 3) : undefined,
        };

        const { success } = await mutate({
          platformType: PlatformTypeEnum.抖音,
          platformDistributionSpuId: platformInfo?.id,
          platformCategoryId: categoryLeafId,
          dataValue: JSON.stringify(params),
        });

        if (success) {
          msgSuccess('保存成功');
          // 保存类目列表
          saveToLocalStorage(newCategoryList);
          if (isRollout) {
            // 铺货
            platformRolloutRef.current?.begin({
              targetIds: [platformInfo?.id],
              platform: PlatformTypeEnum.抖音,
            });
          } else {
            // 直接保存
            updateFormValueToLatest();
          }
        }
      });
    }
  };

  const handleBack = (isRecentlyUsedCategory: boolean = false) => {
    Modal.confirm({
      title: '温馨提示',
      content: '修改类目可能会导致部分内容丢失，确认修改？',
      okText: '修改类目',
      onOk: () => {
        const values = form.getFieldsValue();

        const { name, categoryList, categoryAttributes } = values;

        const isbn = categoryAttributes?.['1618'];

        perfectForm.setFieldsValue({
          name,
          categoryList: isRecentlyUsedCategory
            ? infoEditFormRef?.current?.getRecentlyUsedCategory()
            : categoryList,
        });

        setIsbn(isbn);

        setIsPerfect(false);
      },
    });
  };

  return (
    <Flex vertical className="h-full w-full">
      {!isInitialLoading ? (
        <PlatformInfoContextProvider value={{ data: data?.data }}>
          <Flex flex={1} className="h-0 overflow-y-auto">
            {isPerfect ? (
              <InfoEditForm
                ref={infoEditFormRef}
                categories={categories}
                setCategories={setCategories}
                categoryAttributes={categoryAttributesList}
                form={form}
                onBack={handleBack}
              />
            ) : (
              <PerfectionInfoForm
                defaultIsbn={isbn}
                form={perfectForm}
                categories={categories}
                setCategories={setCategories}
              />
            )}
          </Flex>
          <Flex
            flex="none"
            justify="end"
            gap={8}
            className="bg-white px-base pb-sm pt-xs"
          >
            <Button size="large" onClick={closeActiveTab}>
              取消
            </Button>
            <Button
              size="large"
              type="primary"
              loading={isSaveLoading}
              disabled={!platformInfo || isCategoryAttributesLoading}
              onClick={() => handleOk(false)}
            >
              {isPerfect ? '保存' : '下一步'}
            </Button>
            {isPerfect ? (
              <Button
                size="large"
                type="primary"
                authId="952"
                disabled={!platformInfo || isCategoryAttributesLoading}
                loading={isSaveLoading}
                onClick={() => handleOk(true)}
              >
                铺货到店铺
              </Button>
            ) : null}
          </Flex>
        </PlatformInfoContextProvider>
      ) : (
        <Spin className="flex h-full w-full items-center justify-center" />
      )}
    </Flex>
  );
};
