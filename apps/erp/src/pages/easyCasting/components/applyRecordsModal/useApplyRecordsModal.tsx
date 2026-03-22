import { Tag, type ModalRef } from '@slt/base-ui';
import { useCallback, useMemo, useRef } from 'react';
import {
  ShulianLoanDetailState,
  type ApplyRecordsModalProps,
} from './ApplyRecordsModal.types';
import { PLACEHOLDER } from '@slt/utils';
import { symbols, type CommonRecord } from '@slt/base-utils';
import type { BizTableColumnType } from '@slt/biz-ui';
import { ShulianLoanState } from '../../data';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';

export const useApplyRecordsModal = (props: ApplyRecordsModalProps) => {
  const { creditInfo } = props;
  const { creditStatus } = creditInfo || {};

  const modalRef = useRef<ModalRef>(null);
  const { openTab } = useOpenTab();

  const columns = useMemo(() => {
    return [
      {
        title: '申请类型',
        dataIndex: 'creditTypeName',
      },
      {
        title: '申请店铺',
        dataIndex: 'shopName',
      },
      {
        title: '申请企业',
        dataIndex: 'payRealName',
        width: 120,
      },
      {
        title: '法人',
        dataIndex: 'legalPersonRealName',
      },
      {
        title: '申请时间',
        dataIndex: 'applyTime',
        width: 120,
      },
      {
        title: '审核状态',
        dataIndex: 'creditStatus',
        render: (_, record) => {
          const { creditStatus } = record;
          switch (creditStatus) {
            case ShulianLoanDetailState.审核中: {
              return <Tag color="blue">审核中</Tag>;
            }
            case ShulianLoanDetailState.已审核: {
              return <Tag color="green">审核成功</Tag>;
            }
            case ShulianLoanDetailState.审核驳回: {
              return <Tag color="red">审核驳回</Tag>;
            }
          }
        },
      },
      {
        title: '店铺授信额度',
        dataIndex: 'checkedLimit',
        width: 120,
        render: (_: string, record: { checkedLimit?: string }) => {
          const { checkedLimit } = record;
          if (checkedLimit) {
            return `${symbols.yuan}${checkedLimit}`;
          } else {
            return PLACEHOLDER;
          }
        },
      },
      {
        title: '审核说明',
        dataIndex: 'checkRemark',
        render: (_, record: { checkRemark?: string }) => {
          const { checkRemark } = record;
          return checkRemark || '无';
        },
      },
    ] as BizTableColumnType<CommonRecord>[];
  }, []);

  const handleShowModal = useCallback(() => {
    modalRef.current?.onOpen();
  }, []);

  const handleCancel = useCallback(() => {
    modalRef.current?.onClose();
  }, []);

  const handleOk = useCallback(() => {
    modalRef.current?.onClose();
    openTab(routerMap.applyCreditQuota.route, {
      tabSearch: {
        isFirstApply: creditStatus === ShulianLoanState.审核驳回,
      },
    });
  }, [creditStatus, openTab]);

  return {
    ...props,
    columns,
    modalRef,
    handleShowModal,
    handleCancel,
    handleOk,
  };
};
