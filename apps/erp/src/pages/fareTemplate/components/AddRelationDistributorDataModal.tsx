import { message, Modal, type TableColumnType } from '@slt/base-ui';
import {
  BizTable,
  type BizTableRef,
  type QueryFormListItem,
} from '@slt/biz-ui';
import { distributorSearchApi, type DistributorDataDTO } from '@slt/services';
import type { TemplateTypeEnum } from '../utils';
import { distributorLevelMap, templateTypeMap } from '../utils';
import { useRef } from 'react';

/** 添加指定分销商 */

interface Props {
  disabledValue?: string[];
  templateType: TemplateTypeEnum;
  trigger: JSX.Element;
  onSuccess: (data: DistributorDataDTO[]) => Promise<boolean> | boolean;
}

export const AddRelationDistributorDataModal = (props: Props) => {
  const { trigger, templateType, onSuccess, disabledValue } = props;

  const tableRef = useRef<BizTableRef<DistributorDataDTO>>(null);

  const searchColumns: QueryFormListItem[] = [
    {
      type: 'input',
      formItemProps: {
        label: '分销商名称',
        name: 'distributorName',
      },
    },
    {
      type: 'select',
      formItemProps: {
        label: '分销商等级',
        name: 'distributorLevel',
      },
      fieldProps: {
        options: distributorLevelMap,
      },
    },
  ];

  const columns: TableColumnType<DistributorDataDTO>[] = [
    {
      key: 'distributorName',
      title: '分销商名称',
    },
    {
      key: 'distributorCode',
      title: '分销商编码',
    },
    {
      key: 'distributorLevel',
      title: '分销商等级',
      render: (text: number) => {
        return distributorLevelMap.find((item) => item.value === text)?.label;
      },
    },
    {
      key: 'enable',
      title: '启用状态',
      render: (text: boolean) => {
        return text ? '启用' : '禁用';
      },
    },
  ];

  const handleOk = async (cb: () => void) => {
    const selectedRows = tableRef.current?.getSelectedRows().selectedRows;

    if (!selectedRows?.length) {
      message.warning('请至少选择一项');
      return;
    }

    const result = await onSuccess(selectedRows);

    if (result) {
      cb();
    }
  };

  return (
    <Modal
      type="edit"
      trigger={trigger}
      size="xl"
      title="添加分销商"
      onOk={handleOk}
    >
      <BizTable
        search={{ searchColumns, proportion: 3 }}
        requestConfig={{
          api: () => ({ url: distributorSearchApi }),
          extraParams: {
            templateType: templateTypeMap[templateType],
          },
        }}
        table={{
          id: '1733228691815',
          rowKey: 'distributorId',
          columnsSetting: false,
          resizableHeader: false,
          columns: columns,
          scroll: {
            y: '45vh',
          },
          tableRef,
          rowSelection: {
            getCheckboxProps: (record: any) => ({
              disabled:
                !record.allow ||
                Boolean(disabledValue?.includes(record.distributorId)),
            }),
          },
        }}
      />
    </Modal>
  );
};
