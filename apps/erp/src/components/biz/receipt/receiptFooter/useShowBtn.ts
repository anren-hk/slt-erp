import { ApplyBillStatusType } from '@/pages/printingSheet/types';
import type { CommonRecord } from '@slt/base-utils';
import {
  BillCreateTypeEnum,
  BillTypeEnum,
  FinanceBillStatusType,
} from '@slt/utils';
import { useMemo } from 'react';

export const useShowBtn = (props: {
  showAddBtn: boolean;
  showEditBtn: boolean;
  showSaveBtn: boolean;
  showSaveDraftBtn: boolean;
  billType?: string;
  pageType?: string;
  detailInfo?: CommonRecord;
}) => {
  const {
    showAddBtn: showAddBtnProps,
    showEditBtn: showEditBtnProps,
    showSaveBtn: showSaveBtnProps,
    showSaveDraftBtn: showSaveDraftBtnProps,
    pageType,
    detailInfo,
    billType,
  } = props;

  return useMemo(() => {
    let saveDraftBtnStatusCheck = true;

    if (billType === BillTypeEnum.采购入库单) {
      saveDraftBtnStatusCheck =
        Number(detailInfo?.billStatus) !== FinanceBillStatusType['已确认'] &&
        Number(detailInfo?.billStatus) !== BillCreateTypeEnum.奇门推送;
    } else if (billType === BillTypeEnum.印刷申请单) {
      saveDraftBtnStatusCheck =
        Number(detailInfo?.billStatus) === ApplyBillStatusType.草稿;
    } else {
      saveDraftBtnStatusCheck =
        Number(detailInfo?.billStatus) !== FinanceBillStatusType['已确认'];
    }

    const showSaveBtn =
      pageType === 'add' || !!(detailInfo && pageType === 'edit');

    const showSaveDraftBtn =
      pageType === 'add' ||
      (pageType === 'edit' && !!detailInfo && saveDraftBtnStatusCheck);

    return {
      showAddBtn: showAddBtnProps,
      showEditBtn: !!detailInfo && showEditBtnProps,
      showSaveBtn: showSaveBtn && showSaveBtnProps,
      showSaveDraftBtn: showSaveDraftBtn && showSaveDraftBtnProps,
    };
  }, [
    billType,
    detailInfo,
    pageType,
    showAddBtnProps,
    showEditBtnProps,
    showSaveBtnProps,
    showSaveDraftBtnProps,
  ]);
};
