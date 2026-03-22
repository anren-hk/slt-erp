import {
  Alert,
  ConfigForm,
  Flex,
  Form,
  msgInfo,
  Partition,
  Radio,
  Typography,
  type EditableTableRef,
  type FormInstance,
  type RadioChangeEvent,
} from '@slt/base-ui';
import {
  ApportionDetailTypeEnum,
  ApportionMethodByBillEnum,
  ApportionTypeEnum,
  type BaseBillFormValues,
} from '../BaseBillDetail.types';
import { useApportionDetailFormList } from '../hooks/useApportionDetailFormList';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useEditableTableValidatorRules } from '@slt/biz-ui';
import { ShopDetailEditTable } from './ShopDetailEditTable';
import { BillDetailEditTable } from './BillDetailEditTable';
import { AMOUNT_DECIMALS, type CommonSelectEnumString } from '@slt/utils';
import { isNil, toNumber } from 'lodash-es';
import { basicQueryShopDetail, type ContrastRecordRespVO } from '@slt/services';
import { retainNumberTwoDecimal } from '@slt/base-utils';
import type { ShopListDTO } from '@/hooks/useShopList';
import { MAX_BILL_SELECT } from './constants';
import { useMutation } from '@slt/net-query';
import { createStyles } from 'antd-style';

type Props = {
  type: 'add' | 'edit' | 'view';
  form: FormInstance<BaseBillFormValues>;
  businessTypes: CommonSelectEnumString[];
  setBusinessTypes: React.Dispatch<
    React.SetStateAction<CommonSelectEnumString[]>
  >;
};

export const ApportionDetail = (props: Props) => {
  const { type, form, businessTypes, setBusinessTypes } = props;
  const editableTableRef = useRef<EditableTableRef>(null);
  const { mutate: queryShopDetail } = useMutation(basicQueryShopDetail);
  const { styles } = useStyles();

  const shareMode = Form.useWatch(['shareConfigInfo', 'shareMode'], form);
  const shareType = Form.useWatch(['shareConfigInfo', 'shareType'], form);
  const shareWay = Form.useWatch(['shareConfigInfo', 'shareWay'], form);
  const shopId = Form.useWatch('shopId', form);
  const detailList = Form.useWatch('detailList', form);
  const shareShopAmountList = Form.useWatch(
    ['shareConfigInfo', 'manualShareData', 'shareShopAmountList'],
    form,
  ) as ShopListDTO[] | undefined;
  const shareBillAmountList = Form.useWatch(
    ['shareConfigInfo', 'manualShareData', 'shareBillAmountList'],
    form,
  ) as ContrastRecordRespVO[] | undefined;

  useEffect(() => {
    if (!(shopId && type === 'add')) {
      return;
    }
    if (shareType === ApportionTypeEnum.按单据分摊) {
      // 按店铺分摊
      if (shareMode === ApportionDetailTypeEnum.自动分摊) {
        form.setFieldValue(
          ['shareConfigInfo', 'autoCondition', 'shopIds'],
          [shopId],
        );
      }
      // 手动分摊时，则添加单据的弹窗，店铺查询条件默认带基础信息的店铺，且置灰，不允许选择
      return;
    }
    // 按店铺分摊
    if (shareMode === ApportionDetailTypeEnum.自动分摊) {
      form.setFieldValue(
        ['shareConfigInfo', 'autoCondition', 'shopIds'],
        [shopId],
      );
    } else {
      // 新增一条店铺信息
      queryShopDetail(shopId.value as string)
        .then((res) => {
          if (res.success && res.data) {
            const data = { ...res.data, shopId: res.data.id };
            form.setFieldValue(
              ['shareConfigInfo', 'manualShareData', 'shareShopAmountList'],
              [data],
            );
          }
        })
        .catch(() => {});
    }
  }, [shareMode, shareType, shopId, form, type, queryShopDetail]);

  const isView = type === 'view';
  const isShop = shareType === ApportionTypeEnum.按店铺分摊;

  const expensesDetailTotalAmount = useMemo(() => {
    return parseFloat(
      (
        detailList?.reduce((sum: number, row) => {
          return sum + toNumber(row?.amount ?? 0);
        }, 0) ?? 0
      ).toFixed(AMOUNT_DECIMALS),
    );
  }, [detailList]);

  const apportionBillDetailTotalAmount = useMemo(() => {
    return parseFloat(
      (
        shareBillAmountList?.reduce((sum: number, row) => {
          const receivableAmount = row?.receivableAmount ?? '0';
          // 需要去除退货单中的负号
          const formatReceivableAmount = (receivableAmount + '').replace(
            /-/g,
            '',
          );
          return sum + toNumber(formatReceivableAmount);
        }, 0) ?? 0
      ).toFixed(AMOUNT_DECIMALS),
    );
  }, [shareBillAmountList]);

  /**
   * @Desc: 处理最后一条数据的分摊明细尾差
   * @param lastCategoryShareAmountList editTable的最后一条数据的categoryShareAmountList
   * @param otherEditValues 其他editTable的数据
   */
  const handleFormatLastShareAmount = (
    lastCategoryShareAmountList: {
      categoryId: string;
      shareAmount: number;
    }[],
    otherEditValues: ContrastRecordRespVO[] | ShopListDTO[],
  ) => {
    const otherEditValuesTotal = lastCategoryShareAmountList.map((item) => {
      let totalShareAmount = 0;
      otherEditValues.forEach((value) => {
        const shareAmount = value.categoryShareAmountList?.find(
          (shareAmountItem) => shareAmountItem.categoryId === item.categoryId,
        )?.shareAmount;
        totalShareAmount = totalShareAmount + Number(shareAmount);
      });
      return {
        categoryId: item.categoryId,
        totalShareAmount,
      };
    });

    const newLastCategoryShareAmountList = lastCategoryShareAmountList.map(
      (item) => {
        const currentTotalItem = otherEditValuesTotal?.find(
          (otherValue) => otherValue.categoryId === item.categoryId,
        );
        const currentLastDetail = detailList?.find(
          (detail) => detail.account?.value === item?.categoryId,
        );
        return {
          categoryId: item.categoryId,
          shareAmount: retainNumberTwoDecimal(
            Number(currentLastDetail?.amount ?? 0) -
              Number(currentTotalItem?.totalShareAmount ?? 0),
          ),
        };
      },
    );

    return newLastCategoryShareAmountList;
  };

  /** 处理最后editTable最后一条数据的apportionAmount分摊金额尾差 */
  const handleFormatApportionAmount = (
    hasAccuracyEditValues: ShopListDTO[] | ContrastRecordRespVO[],
  ) => {
    if (hasAccuracyEditValues.length <= 1) {
      return hasAccuracyEditValues;
    }

    const lastEditItem = hasAccuracyEditValues.pop();
    const otherApportionAmountSum = hasAccuracyEditValues.reduce(
      (sum, item) => {
        return sum + Number(item.apportionAmount);
      },
      0,
    );
    const newApportionAmount = retainNumberTwoDecimal(
      expensesDetailTotalAmount - otherApportionAmountSum,
    );
    // 还有处理最后一个元素的categoryShareAmountList
    const newCategoryShareAmountList = handleFormatLastShareAmount(
      (lastEditItem?.categoryShareAmountList as {
        categoryId: string;
        shareAmount: number;
      }[]) ?? [],
      hasAccuracyEditValues,
    );
    const newLastEditItem = {
      ...lastEditItem,
      categoryShareAmountList: newCategoryShareAmountList,
      apportionAmount: newApportionAmount,
    } as ShopListDTO | ContrastRecordRespVO;
    return [...hasAccuracyEditValues, newLastEditItem] as
      | ShopListDTO[]
      | ContrastRecordRespVO[];
  };

  /** 按规则分摊金额 */
  const handleAutoApportionByRule = () => {
    if (!detailList) {
      msgInfo('请先添加费用明细');
      return;
    }

    const hasNoProject = detailList.some((r) => !r.account?.value);
    const hasNoAmount = detailList.some((r) => isNil(r.amount));
    if (hasNoProject) {
      msgInfo('请先选择费用项目名称后再分摊');
      return;
    }
    if (hasNoAmount) {
      msgInfo('请先填写金额后再分摊');
      return;
    }

    const editValues =
      shareType === ApportionTypeEnum.按店铺分摊
        ? shareShopAmountList
        : shareBillAmountList;

    if (!editValues?.length) {
      msgInfo(`请先添加${isShop ? '店铺' : '单据'}`);
      return;
    }

    const editValuesLen = editValues.length;
    let newEditValues: ShopListDTO[] | ContrastRecordRespVO[] = [];
    if (isShop) {
      // 根据店铺，只有平均分摊
      const hasAccuracyEditValues = (editValues as ShopListDTO[]).map(
        (value) => {
          const categoryShareAmountList = detailList.map((list) => ({
            categoryId: list.account!.value as string,
            shareAmount: retainNumberTwoDecimal(
              (list?.amount ?? 0) * (1 / editValuesLen),
            ),
          }));
          const apportionAmount = retainNumberTwoDecimal(
            categoryShareAmountList.reduce((sum, item) => {
              return sum + Number(item.shareAmount);
            }, 0),
          );
          return {
            ...value,
            apportionAmount,
            categoryShareAmountList,
          };
        },
      );
      newEditValues = handleFormatApportionAmount(hasAccuracyEditValues);
    } else {
      const hasAccuracyEditValues = (editValues as ContrastRecordRespVO[]).map(
        (value) => {
          let apportionAmount = 0;
          let categoryShareAmountList: {
            categoryId: string;
            shareAmount: number | string;
          }[] = [];
          if (
            shareWay === ApportionMethodByBillEnum['单据金额（即订单付款金额）']
          ) {
            const { receivableAmount = 0 } = value;
            // 将receivableAmount转为正数
            const receivableAmountAbs = Math.abs(Number(receivableAmount));

            // 有精度问题的数据
            categoryShareAmountList = detailList.map((list) => ({
              categoryId: list.account!.value as string,
              shareAmount: retainNumberTwoDecimal(
                list.amount! *
                  (Number(receivableAmountAbs) /
                    apportionBillDetailTotalAmount),
              ),
            }));
            apportionAmount = retainNumberTwoDecimal(
              categoryShareAmountList.reduce((sum, item) => {
                return sum + Number(item.shareAmount);
              }, 0),
            );
          } else {
            categoryShareAmountList = detailList.map((list) => ({
              categoryId: list.account!.value as string,
              shareAmount: retainNumberTwoDecimal(
                (list?.amount ?? 0) * (1 / editValuesLen),
              ),
            }));
            apportionAmount = retainNumberTwoDecimal(
              categoryShareAmountList.reduce((sum, item) => {
                return sum + Number(item.shareAmount);
              }, 0),
            );
          }

          return {
            ...value,
            apportionAmount,
            categoryShareAmountList,
          };
        },
      );
      newEditValues = handleFormatApportionAmount(hasAccuracyEditValues);
    }

    if (isShop) {
      form.setFieldValue(
        ['shareConfigInfo', 'manualShareData', 'shareShopAmountList'],
        newEditValues,
      );
    } else {
      form.setFieldValue(
        ['shareConfigInfo', 'manualShareData', 'shareBillAmountList'],
        newEditValues,
      );
    }
  };

  const { rules } = useEditableTableValidatorRules({
    emptyMsg: '请添加',
    editableTableRef,
    isValidateTableEmpty: false,
  });
  const { basicDetailFormList, autoDetailFormList } =
    useApportionDetailFormList({
      form,
      type,
      shareMode,
      shareType,
      shopId,
      isShop,
      businessTypes,
      setBusinessTypes,
      handleAutoApportionByRule,
    });

  const apportionDetailTypeFormItem = (
    <Flex align="center">
      <Form.Item
        name={['shareConfigInfo', 'shareMode']}
        wrapperCol={{ span: 24 }}
        className="mb-0"
        initialValue={ApportionDetailTypeEnum.手动分摊}
      >
        <Radio.Group
          disabled={isView}
          onChange={(e: RadioChangeEvent) => {
            const value = e?.target?.value as ApportionDetailTypeEnum;
            if (
              value === ApportionDetailTypeEnum.手动分摊 &&
              shareType === ApportionTypeEnum.按店铺分摊
            ) {
              form.setFieldValue(
                ['shareConfigInfo', 'shareWay'],
                ApportionMethodByBillEnum['平均分摊（费用总金额/单据数）'],
              );
            }
          }}
        >
          <Radio value={ApportionDetailTypeEnum.手动分摊}>手动分摊</Radio>
          <Radio value={ApportionDetailTypeEnum.自动分摊}>自动分摊</Radio>
        </Radio.Group>
      </Form.Item>
      {shareMode === ApportionDetailTypeEnum.手动分摊 ? (
        <Typography.Text type="secondary">
          注：手工分摊最多只支持{MAX_BILL_SELECT}
          条分摊明细，如果分摊明细较多，建议采用自动分摊
        </Typography.Text>
      ) : null}
    </Flex>
  );

  const renderEditTableContent = () => {
    if (shareType === ApportionTypeEnum.按店铺分摊) {
      return (
        <Form.Item
          name={['shareConfigInfo', 'manualShareData', 'shareShopAmountList']}
          rules={rules}
          wrapperCol={{ span: 24 }}
        >
          <ShopDetailEditTable
            type={type}
            editableTableRef={editableTableRef}
            detailList={detailList}
            shareType={shareType}
            shopId={shopId}
          />
        </Form.Item>
      );
    } else {
      return (
        <Form.Item
          name={['shareConfigInfo', 'manualShareData', 'shareBillAmountList']}
          rules={rules}
          wrapperCol={{ span: 24 }}
        >
          <BillDetailEditTable
            type={type}
            editableTableRef={editableTableRef}
            detailList={detailList}
            shopId={shopId}
          />
        </Form.Item>
      );
    }
  };

  return (
    <Partition
      title="分摊明细"
      id="apportionDetail"
      className="mb-xs"
      titleJustify="flex-start"
      extraNode={apportionDetailTypeFormItem}
    >
      <Form.Item
        name="shareConfigInfo"
        className={styles.apportion_detail_item}
      >
        <ConfigForm proportion={4} list={basicDetailFormList} />
        {shareMode === ApportionDetailTypeEnum.手动分摊 ? (
          renderEditTableContent()
        ) : (
          <Flex vertical className="bg-fill-quaternary px-xs py-sm">
            <Alert
              className="mb-lg"
              message={`请选择需要自动分摊的${isShop ? '店铺' : '单据'}范围，保存后系统会自动创建异步任务来执行${isShop ? '店铺' : '单据'}分摊，分摊完成会在系统右下角提示，请关注`}
              type="info"
            />
            <ConfigForm proportion={4} list={autoDetailFormList} />
          </Flex>
        )}
      </Form.Item>
    </Partition>
  );
};

export const useStyles = createStyles(({ token, prefixCls, css }) => {
  return {
    apportion_detail_item: css`
      .${prefixCls}-row {
        .${prefixCls}-col {
          max-width: 100% !important;
          .${prefixCls}-form-item {
            margin-bottom: ${token.marginSM}px;
          }
        }
      }
    `,
  };
});
