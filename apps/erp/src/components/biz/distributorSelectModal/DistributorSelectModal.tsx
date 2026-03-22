import { LinkButton } from '@slt/base-ui';
import type { BizTableRef } from '@slt/biz-ui';
import { SelectionModal } from '@slt/biz-ui';
import {
  basicDistributorMerchantListUrl,
  type DistributorMerchantListDTO,
} from '@slt/services';
import { useCallback, useRef } from 'react';
import { AddDistributorModal } from '../addDistributorModal/AddDistributorModal';
import { searchColumns, tableColumns } from './columns';
import type { AddDistributorModalProps } from './types';

/**
 * @description 客户选择弹窗
 * @author anye
 * @date 2024-11-13
 */
export const DistributorSelectModal = (props: AddDistributorModalProps) => {
  const { title, tableId, selectionType, trigger, onOk, onCancel, echoData } =
    props;

  const tableRef = useRef<BizTableRef<DistributorMerchantListDTO>>(null);

  const tableReload = useCallback(() => {
    tableRef.current?.reload();
  }, []);

  return (
    <SelectionModal
      title={title}
      tableId={tableId}
      bizTable={{
        toolbar: {
          left: (
            <AddDistributorModal
              trigger={
                <LinkButton sceneType="add" authId="123">
                  新增客户
                </LinkButton>
              }
              reload={tableReload}
            />
          ),
        },
        table: {
          id: tableId,
          tableRef: tableRef,
          columns: tableColumns,
          rowSelection: {
            type: selectionType,
            showSelectedCount: false,
          },
          rowKey: (record) => record.merchantBaseInfo.id,
        },
        requestConfig: {
          api: { url: basicDistributorMerchantListUrl },
          extraParams: { enable: 1 },
        },
        search: {
          searchColumns,
          proportion: 2,
          style: { marginBottom: 0, padding: 0 },
        },
      }}
      trigger={trigger}
      panel={{
        title: '已选客户',
        nameKey: (record) => {
          return record.merchantBaseInfo?.merchantCustomName;
        },
      }}
      echoData={echoData}
      onOk={onOk}
      onCancel={onCancel}
    />
  );
};
