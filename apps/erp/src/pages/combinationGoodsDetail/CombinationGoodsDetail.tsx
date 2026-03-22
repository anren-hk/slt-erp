import { useActions, useTabSearchParams } from '@/store/system';
import {
  CustomAnchor,
  Button,
  Condition,
  Flex,
  Form,
  Partition,
  useAnchor,
  type EditableTableRef,
  msgWarn,
  msgSuccess,
  usePageContext,
} from '@slt/base-ui';
import { correctNumPrecision, type CommonRecord } from '@slt/base-utils';
import { net } from '@slt/net';
import { useMutation } from '@slt/net-query';
import {
  basicGoodsAddOrUpdate,
  ExtraAutoCorrectImagesType,
  omsSaleOrderBomShippingRelate,
  type DistributionPriceExtension,
} from '@slt/services';
import {
  DistributionLevel,
  handleLabelInValue,
  DataImageType,
  FieldCustomBusinessType,
  GoodsCombineType,
} from '@slt/utils';
import { createStyles } from 'antd-style';
import { useCallback, useMemo, useRef, useState } from 'react';
import { CombinationDetail } from './components/combinationDetail/CombinationDetail';
import { KeyInfo } from './components/keyInfo/KeyInfo';
import { PriceInfo } from './components/priceInfo/PriceInfo';
import { anchorItems } from './constants/anchorItems';
import { useEchoData } from './hooks/useEchoData';
import { DeliveryOrderListModal } from './components/deliveryOrderListModal/DeliveryOrderListModal';
import { useEditableTableValidatorRules } from '@slt/biz-ui';
import { ImgInfo } from '@/pages/goodsInfo/goodsInfoDetail/components/imgInfo/ImgInfo';
import type {
  CombinationGoodsDetailProps,
  CombinationGoodsFormData,
} from './types';
import { useAddInitLogics } from './hooks/useAddInitLogics';
import { mapFrontendToBackend } from './utils/priceTypeMapping';
import { useFieldCustom } from '@/components/biz';
import { isNil } from 'lodash-es';
import { useAutoCorrectImages } from '@/hooks/bizHooks';

type Props = CombinationGoodsDetailProps;

export const CombinationGoodsDetail = (props: Props) => {
  const { type, distributionType } = props;

  const [saveLoading, setSaveLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const [orderIdList, setOrderIdList] = useState<string[]>([]);
  const { id: pageId } = usePageContext();

  const searchParams = useTabSearchParams();

  const id = searchParams.get('id');

  const isAddMode = type === 'add';

  const isEditMode = type === 'edit';

  const isViewMode = type === 'view';

  const isDistributionType = useMemo(
    () => distributionType === '2',
    [distributionType],
  );

  const [form] = Form.useForm<CombinationGoodsFormData>();

  const priceInfoEditableTableRef = useRef<EditableTableRef>(null);

  const combinationDetailEditableTableRef = useRef<EditableTableRef>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const formValuesRef = useRef<CombinationGoodsFormData>();

  const { closeAndRefreshPrevTab, closeActiveTab } = useActions();

  const { styles } = useStyles();

  const { getCurrentAnchor, onChange } = useAnchor();

  const { echoData, loading } = useEchoData({ form, isDistributionType });

  const { mutate: querySaleOrderBomShippingRelate } = useMutation(
    omsSaleOrderBomShippingRelate,
  );

  const { transformCustomFieldValueParams } = useFieldCustom(
    FieldCustomBusinessType.商品,
  );

  const handleCloseModal = useCallback(() => {
    formValuesRef.current = undefined;
    setSaveLoading(false);
    setVisible(false);
    setOrderIdList([]);
  }, []);
  const { rules } = useEditableTableValidatorRules({
    emptyMsg: '请添加商品',
    editableTableRef: combinationDetailEditableTableRef,
  });
  const onCancel = useCallback(() => {
    closeActiveTab();
  }, [closeActiveTab]);

  const handleSave = useCallback(
    async (values: CombinationGoodsFormData) => {
      const {
        category,
        tagInfoList,
        priceInfo,
        goodsCombinationList,
        mainPicUrlList,
        detailPicInfoList,
        bookCategory,
        price,
        referenceCost,
        priceType,
        resource,
        supplierList,
        customFieldValueRequestMap,
        ...rest
      } = values;
      const {
        l1,
        l2,
        l3,
        l4,
        l5,
        id: priceInfoId,
        weight,
        standardPrice,
        ...priceInfoRest
      } = priceInfo?.[0] || {};
      const goodsCombinationExtensionPriceList: DistributionPriceExtension[] =
        [];
      const realMainPicUrlList = mainPicUrlList
        ?.filter((item) => Boolean(item?.url))
        .map((item, index) => {
          return {
            url: item.url,
            order: index,
            materialType: Number(DataImageType.MainImage),
          };
        });
      const realDetailPicUrlList = detailPicInfoList
        ?.filter((item) => Boolean(item?.url))
        .map((item, index) => {
          return {
            url: item.url,
            order: index,
            materialType: Number(DataImageType.DetailImage),
          };
        });
      if (!isNil(l1)) {
        goodsCombinationExtensionPriceList.push({
          extensionKey: DistributionLevel.L1,
          extensionValue: l1,
        });
      }

      if (!isNil(l2)) {
        goodsCombinationExtensionPriceList.push({
          extensionKey: DistributionLevel.L2,
          extensionValue: l2,
        });
      }

      if (!isNil(l3)) {
        goodsCombinationExtensionPriceList.push({
          extensionKey: DistributionLevel.L3,
          extensionValue: l3,
        });
      }

      if (!isNil(l4)) {
        goodsCombinationExtensionPriceList.push({
          extensionKey: DistributionLevel.L4,
          extensionValue: l4,
        });
      }

      if (!isNil(l5)) {
        goodsCombinationExtensionPriceList.push({
          extensionKey: DistributionLevel.L5,
          extensionValue: l5,
        });
      }

      const newValues = {
        id: isEditMode ? id : undefined,
        ...rest,
        ...priceInfoRest,
        //选品市场分类
        bookCategoryId: bookCategory?.key ?? undefined,
        //商家自建分类
        categoryCode: category?.value,
        //定价取值方式
        pricingPriceSource: price?.priceType ?? undefined,
        price: price?.value,
        referenceCostSource: referenceCost?.priceType ?? undefined,
        weight: weight?.value,
        weightSource: weight?.type,
        standardPrice: standardPrice?.value,
        standardPriceSource: standardPrice?.type,
        referenceCost: referenceCost?.value,
        unitPriceType: mapFrontendToBackend(priceType, isDistributionType),
        resourceId: resource?.id as string,
        supplierList: supplierList?.map((item) => item?.value),
        tagInfoList:
          tagInfoList?.map((item) => handleLabelInValue(item, 'productTag')) ??
          undefined,
        mainPicUrlList: realMainPicUrlList,
        detailPicInfoList: realDetailPicUrlList,
        goodsCombinationList: goodsCombinationList?.map(
          (item: CommonRecord, index: number) => {
            const { gift, ...rest } = item;
            return {
              ...rest,
              gift: gift ? 1 : 0,
              orderDesc: index,
              distributionType,
            };
          },
        ),
        goodsCombinationExtensionPriceList,
        distributionType,
        /** 代表组合商品 */
        type: 2,
        draft: 0,
        customFieldValueRequests: transformCustomFieldValueParams(
          customFieldValueRequestMap ?? {},
        ),
      };
      setSaveLoading(true);
      const response = await net
        .fetch(basicGoodsAddOrUpdate(newValues))
        .finally(() => setSaveLoading(false));
      if (response.success) {
        msgSuccess(isAddMode ? '新增成功' : '修改成功');
        closeAndRefreshPrevTab();
      }
    },
    [
      isEditMode,
      id,
      distributionType,
      transformCustomFieldValueParams,
      isAddMode,
      closeAndRefreshPrevTab,
      isDistributionType,
    ],
  );

  const handleSaveContinue = useCallback(() => {
    if (formValuesRef.current) {
      void handleSave(formValuesRef.current);
    }
  }, [handleSave]);

  const getSaleOrderBomShippingRelate = useCallback(
    async (goodsId: string) => {
      const res = await querySaleOrderBomShippingRelate(goodsId);
      if (res?.data?.length) {
        setVisible(true);
        setOrderIdList(res?.data);
      } else {
        handleSaveContinue();
      }
    },
    [handleSaveContinue, querySaleOrderBomShippingRelate],
  );

  const handleSubmit = useCallback(async () => {
    const value = await form.validateFields();
    const priceEditableTableValidateSuccess =
      await priceInfoEditableTableRef.current?.validateFields();
    const combinationEditableTableValidateSuccess =
      await combinationDetailEditableTableRef.current?.validateFields();
    const { goodsCombinationList } = value;
    const totalRadio = goodsCombinationList?.reduce(
      (acc: number, curr: CommonRecord) => {
        return correctNumPrecision(acc + Number(curr.apportionmentRatio ?? 0));
      },
      0,
    );

    if (totalRadio !== 100) {
      msgWarn('分摊比例总和必须为100');
      return;
    }
    // 校验组合明细中是否有重复的商品ID
    if (goodsCombinationList && goodsCombinationList.length > 0) {
      const idCountMap = new Map<string, { count: number; goodsNo?: string }>();
      goodsCombinationList.forEach((item) => {
        const id = item.id || item.sourceSkuId;
        if (id) {
          const existing = idCountMap.get(`${id}`);
          if (existing) {
            existing.count += 1;
          } else {
            idCountMap.set(`${id}`, {
              count: 1,
              goodsNo: item.goodsNo,
            });
          }
        }
      });
    }
    if (
      Boolean(value) &&
      priceEditableTableValidateSuccess &&
      combinationEditableTableValidateSuccess
    ) {
      /**编辑自发组合商品时，如果修改了组合明细（增加、删除、修改明细数量），订单及库存做相应处理 */
      if (isEditMode && !isDistributionType) {
        formValuesRef.current = value;
        id && void getSaleOrderBomShippingRelate(id);
      } else {
        void handleSave(value);
      }
    }
  }, [
    form,
    getSaleOrderBomShippingRelate,
    handleSave,
    id,
    isDistributionType,
    isEditMode,
  ]);
  const { handleFormValuesChange } = useAddInitLogics({
    isDistributionType,
    mode: type,
    form: form,
  });

  const { onAutoCorrectImages } = useAutoCorrectImages(
    form,
    ExtraAutoCorrectImagesType.组合商品,
  );

  const handleValuesChange = useCallback(() => {
    onAutoCorrectImages();
  }, [onAutoCorrectImages]);

  return (
    <Flex vertical className="h-full w-full overflow-hidden">
      <Flex flex={1} className="overflow-hidden">
        <CustomAnchor
          showRightBorder={false}
          items={anchorItems.map((el) => {
            return {
              ...el,
              href: `${el.href}${pageId}`,
            };
          })}
          getContainer={() => containerRef.current || document.body}
          getCurrentAnchor={getCurrentAnchor}
          onChange={onChange}
        />
        <Flex
          vertical
          ref={containerRef}
          className={styles.formContainer}
          gap="middle"
        >
          <Form
            id="combinationGoodsDetailForm"
            autoFocusField={false}
            form={form}
            labelWidth={84}
            loading={loading}
            initialValues={echoData}
            validateTrigger={['onChange', 'onBlur']}
            onValuesChange={handleValuesChange}
          >
            <Flex vertical gap="small" className="h-full">
              <Partition title="组合类型">
                <Flex>
                  <Button
                    color="primary"
                    variant="outlined"
                    className={styles.activeCombinationType}
                  >
                    {isDistributionType ? '分销组合' : '自有组合'}
                  </Button>
                </Flex>
              </Partition>
              <KeyInfo
                isViewMode={isViewMode}
                isEditMode={isEditMode}
                distributionType={distributionType}
                isDistributionType={isDistributionType}
                handleFormValuesChange={handleFormValuesChange}
              />
              <PriceInfo
                isViewMode={isViewMode}
                distributionType={distributionType}
                editableTableRef={priceInfoEditableTableRef}
                handleFormValuesChange={handleFormValuesChange}
              />
              <Form.Item
                name="goodsCombinationList"
                wrapperCol={{ span: 24 }}
                rules={[
                  {
                    required: true,
                    message: '请添加商品',
                  },
                ]}
              >
                <CombinationDetail
                  isViewMode={isViewMode}
                  isEditMode={isEditMode}
                  editableTableRef={combinationDetailEditableTableRef}
                  distributionType={distributionType}
                  handleFormValuesChange={handleFormValuesChange}
                />
              </Form.Item>

              <ImgInfo
                isViewMode={isViewMode}
                type={type}
                goodsType={GoodsCombineType.组合}
              />
            </Flex>
          </Form>
        </Flex>
      </Flex>
      <Flex justify="end" gap="small" className={styles.bottomContainer}>
        <Condition visible>
          <Button size="large" onClick={() => closeActiveTab()}>
            取消
          </Button>
          <Condition visible={!isViewMode}>
            <Button
              size="large"
              type="primary"
              loading={saveLoading}
              onClick={handleSubmit}
            >
              保存
            </Button>
          </Condition>
        </Condition>
      </Flex>
      <DeliveryOrderListModal
        btnLoading={saveLoading}
        visible={visible}
        orderIdList={orderIdList}
        handleCancel={handleCloseModal}
        handleOk={handleSaveContinue}
      />
    </Flex>
  );
};

const useStyles = createStyles(({ prefixCls, token, css }) => ({
  activeCombinationType: {
    backgroundColor: `${token.colorPrimaryBg} !important`,
  },
  formContainer: css`
    overflow: auto;
    width: 100%;
    height: 100%;
    padding-right: ${token.paddingXS}px;

    .${prefixCls}-spin-nested-loading,
      .${prefixCls}-spin-container,
      .${prefixCls}-form {
      height: 100%;
    }
  `,

  bottomContainer: css`
    padding: ${token.paddingSM}px;
    background-color: ${token.colorWhite};
    border-top: 1px solid ${token.colorBorder};

    .${prefixCls}-btn {
      font-size: ${token.fontSizeLG}px;
    }
  `,
}));
