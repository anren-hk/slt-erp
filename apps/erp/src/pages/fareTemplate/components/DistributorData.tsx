import {
  Button,
  Flex,
  Form,
  message,
  TableOperationGroup,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import {
  distributorLevelMap,
  templateTypeMap,
  type TemplateTypeEnum,
} from '../utils';
import { useEffect, useRef, useState } from 'react';
import {
  addFareTemplateRelationBatch,
  deleteFareTemplateRelationBatch,
  distributorListByTemplateApi,
  type DistributorDataDTO,
} from '@slt/services';
import { AddBizTable, type AddBizTableRef } from './AddBizTable';
import { AddRelationDistributorDataModal } from './AddRelationDistributorDataModal';
import { BizTable, type BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';

interface Props {
  disabled?: boolean;
  type: 'add' | 'edit';
  id?: string;
  templateType: TemplateTypeEnum;
}

export const DistributorData = (props: Props) => {
  const { disabled, type, templateType, id } = props;

  const [dataSource, setDataSource] = useState<DistributorDataDTO[]>([]);

  const addBizTableRef = useRef<AddBizTableRef<DistributorDataDTO>>(null);
  const editBizTableRef = useRef<BizTableRef<DistributorDataDTO>>(null);

  const isFirstRef = useRef(true);

  const form = Form.useFormInstance();

  const { mutate: add } = useMutation(addFareTemplateRelationBatch);
  const { mutate: del } = useMutation(deleteFareTemplateRelationBatch);

  useEffect(() => {
    form.setFieldValue(
      'distributorIdList',
      dataSource.map((item) => item.distributorId),
    );

    if (isFirstRef.current) {
      isFirstRef.current = false;
      return;
    }

    form.validateFields(['distributorIdList']);
  }, [dataSource, form]);

  const handleAddDistributorData = async (data: DistributorDataDTO[]) => {
    if (type === 'add') {
      // 新增直接设置
      setDataSource([...dataSource, ...data]);

      return true;
    }

    if (type === 'edit' && id) {
      const { success, data: resData } = await add({
        templateId: id,
        relationType: 'distributor',
        ids: data.map((item) => item.distributorId),
      });

      if (success && resData) {
        message.success('添加分销商成功');
        editBizTableRef.current?.reload();
        return true;
      }
    }

    return false;
  };

  const cancelDistributorData = async (data: DistributorDataDTO[]) => {
    if (type === 'add') {
      setDataSource(
        dataSource.filter(
          (item) => !data.some((i) => i.distributorId === item.distributorId),
        ),
      );

      addBizTableRef.current?.setSelectedRowData([]);
    }

    if (type === 'edit' && id) {
      const { success, data: resData } = await del({
        templateId: id,
        relationType: 'distributor',
        ids: data.map((item) => item.distributorId),
      });

      if (success && resData) {
        message.success('删除分销商成功');
        editBizTableRef.current?.reload();
      }
    }
  };

  const handleBatchCancelDistributorData = () => {
    if (type === 'add') {
      const selectedRows = addBizTableRef.current?.getSelectedRows();

      if (!selectedRows?.selectedRows.length) {
        message.warning('请至少选择一项');
        return;
      }

      cancelDistributorData(selectedRows.selectedRows);
    } else {
      const selectedRows = editBizTableRef.current?.getSelectedRows();

      if (!selectedRows?.selectedRows.length) {
        message.warning('请至少选择一项');
        return;
      }

      cancelDistributorData(selectedRows.selectedRows);
    }
  };

  const handleCancelDistributorData = (data: DistributorDataDTO) => {
    cancelDistributorData([data]);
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
                  <Typography.Link
                    onClick={() => handleCancelDistributorData(record)}
                  >
                    删除
                  </Typography.Link>
                ),
                key: 'delete',
                show: !disabled,
              },
            ]}
          />
        );
      },
    },
  ];

  return (
    <Flex vertical>
      <Flex gap={24} align="center" className="pb-xs pt-xxs">
        <Typography.Text className="text-description">
          设置当前运费模板关联的分销商
          {type === 'edit' ? '（编辑时实时生效）' : null}
        </Typography.Text>
        <Flex gap={8}>
          {!disabled ? (
            <>
              <Button size="small" onClick={handleBatchCancelDistributorData}>
                批量删除
              </Button>
              <AddRelationDistributorDataModal
                trigger={<Button size="small">添加分销商</Button>}
                templateType={templateType}
                disabledValue={dataSource.map((item) => item.distributorId)}
                onSuccess={handleAddDistributorData}
              />
            </>
          ) : null}
        </Flex>
      </Flex>
      {type === 'add' ? (
        <AddBizTable
          id="1733219522742"
          rowKey="distributorId"
          dataSource={dataSource}
          columns={columns}
          tableRef={addBizTableRef}
        />
      ) : (
        <BizTable
          search={false}
          requestConfig={{
            api: () => ({ url: distributorListByTemplateApi }),
            extraParams: {
              templateId: id!,
              templateType: templateTypeMap[templateType],
            },
          }}
          table={{
            id: '1733219522742',
            columns,
            rowKey: 'distributorId',
            columnsSetting: false,
            resizableHeader: false,
            scroll: { y: 200 },
            tableRef: editBizTableRef,
          }}
        />
      )}
    </Flex>
  );
};
