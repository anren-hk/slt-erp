import {
  Button,
  Flex,
  message,
  Modal,
  TableOperationGroup,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import {
  BizTable,
  type BizTableRef,
  type QueryFormListItem,
} from '@slt/biz-ui';
import {
  addFareTemplateRelationBatch,
  deleteFareTemplateRelationBatch,
  distributorListByTemplateApi,
  type DistributorDataDTO,
} from '@slt/services';
import type { TemplateTypeEnum } from '../utils';
import { distributorLevelMap, templateTypeMap } from '../utils';
import { useRef } from 'react';
import { useMutation } from '@slt/net-query';
import { AddRelationDistributorDataModal } from './AddRelationDistributorDataModal';

/** 指定分销商 */

interface Props {
  id: string;
  templateType: TemplateTypeEnum;
  trigger: JSX.Element;
  reload: () => void;
}

export const RelationDistributorDataModal = (props: Props) => {
  const { id, trigger, templateType, reload } = props;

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
      type: 'input',
      formItemProps: {
        label: '分销商编码',
        name: 'distributorCode',
      },
    },
  ];

  const { mutate: add } = useMutation(addFareTemplateRelationBatch);
  const { mutate: del } = useMutation(deleteFareTemplateRelationBatch);

  const handleAdd = async (data: DistributorDataDTO[]) => {
    const { success, data: resData } = await add({
      templateId: id,
      relationType: 'distributor',
      ids: data.map((item) => item.distributorId),
    });

    if (success && resData) {
      message.success('添加分销商成功');
      reload();
      tableRef.current?.reload();
      return true;
    }

    return false;
  };

  const deletePlatformData = async (data: DistributorDataDTO[]) => {
    const { success, data: resData } = await del({
      templateId: id,
      relationType: 'distributor',
      ids: data.map((item) => item.distributorId),
    });

    if (success && resData) {
      message.success('删除分销商成功');
      tableRef.current?.reload();
      reload();
    }
  };

  const handleBatchDelete = () => {
    const selectedRows = tableRef.current?.getSelectedRows().selectedRows;

    if (!selectedRows?.length) {
      message.warning('请至少选择一项');
      return;
    }

    Modal.confirm({
      title: '提示',
      content: '确定删除分销商吗？',
      onOk: () => {
        return deletePlatformData(selectedRows);
      },
    });
  };

  const handleDelete = (data: DistributorDataDTO) => {
    Modal.confirm({
      title: '提示',
      content: '确定删除分销商吗？',
      onOk: () => {
        return deletePlatformData([data]);
      },
    });
  };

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
    {
      key: 'supplierDistributionCooperateStatusDesc',
      title: '合作状态',
    },
    {
      key: 'action',
      title: '操作',
      width: 100,
      render: (_, record: any) => {
        return (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <Typography.Link onClick={() => handleDelete(record)}>
                    删除
                  </Typography.Link>
                ),
                key: 'delete',
                show: true,
              },
            ]}
          />
        );
      },
    },
  ];

  const toolbar = {
    left: (
      <Flex gap={8}>
        <AddRelationDistributorDataModal
          templateType={templateType}
          trigger={<Button type="primary">添加分销商</Button>}
          onSuccess={handleAdd}
        />
        <Button onClick={handleBatchDelete}>批量删除</Button>
      </Flex>
    ),
  };

  return (
    <Modal
      type="edit"
      trigger={trigger}
      size="xl"
      tableId="1733228691115"
      fixedMaxHeight
      title="指定分销商"
      footer={(onCancel) => <Button onClick={onCancel}>取消</Button>}
    >
      <BizTable
        toolbar={toolbar}
        search={{ searchColumns, proportion: 3 }}
        requestConfig={{
          api: () => ({ url: distributorListByTemplateApi }),
          extraParams: {
            templateId: id,
            templateType: templateTypeMap[templateType],
          },
        }}
        table={{
          id: '1733228691115',
          rowKey: 'distributorId',
          columnsSetting: false,
          resizableHeader: false,
          columns: columns,
          scroll: {
            y: '45vh',
          },
          tableRef,
        }}
      />
    </Modal>
  );
};
