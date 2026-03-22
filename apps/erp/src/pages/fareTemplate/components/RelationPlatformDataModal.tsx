import {
  Button,
  Flex,
  GoodsImage,
  Modal,
  msgSuccess,
  msgWarn,
  TableOperationGroup,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import {
  type BizTableRef,
  BizTable,
  type QueryFormListItem,
} from '@slt/biz-ui';
import {
  addFareTemplateRelationBatch,
  deleteFareTemplateRelationBatch,
  platformDataListByTemplateApi,
  type PlatformDataDTO,
} from '@slt/services';
import type { TemplateTypeEnum } from '../utils';
import { templateTypeMap } from '../utils';
import { AddRelationPlatformDataModal } from './AddRelationPlatformDataModal';
import { useMutation } from '@slt/net-query';
import { useRef } from 'react';
import { routerMap } from '@/router/routerMap';
import { useOpenTab } from '@/hooks/useOpenTab';

/** 关联平台资料 */

interface Props {
  id: string;
  templateType: TemplateTypeEnum;
  trigger: JSX.Element;
  reload: () => void;
}

export const RelationPlatformDataModal = (props: Props) => {
  const { id, templateType, trigger, reload } = props;

  const tableRef = useRef<BizTableRef<PlatformDataDTO>>(null);

  const searchColumns: QueryFormListItem[] = [
    {
      type: 'batchInput',
      formItemProps: {
        label: '资料ID',
        name: 'platformIdList',
      },
    },
    {
      type: 'batchInput',
      formItemProps: {
        label: '商品编码',
        name: 'platformCodeList',
      },
    },
    {
      type: 'input',
      formItemProps: {
        label: '资料名称',
        name: 'platformName',
      },
    },
  ];

  const { mutate: add } = useMutation(addFareTemplateRelationBatch);
  const { mutate: del } = useMutation(deleteFareTemplateRelationBatch);

  const handleAdd = async (data: PlatformDataDTO[]) => {
    const { success, data: resData } = await add({
      templateId: id,
      relationType: 'platformData',
      ids: data.map((item) => item.platformDataId),
    });

    if (success && resData) {
      msgSuccess('添加关联平台资料成功');
      tableRef.current?.reload();
      reload();
      return true;
    }

    return false;
  };

  const deletePlatformData = async (data: PlatformDataDTO[]) => {
    const { success, data: resData } = await del({
      templateId: id,
      relationType: 'platformData',
      ids: data.map((item) => item.platformDataId),
    });

    if (success && resData) {
      msgSuccess('取消关联平台资料成功');
      tableRef.current?.reload(true);
      reload();
    }
  };

  const handleBatchDelete = () => {
    const selectedRows = tableRef.current?.getSelectedRows().selectedRows;

    if (!selectedRows?.length) {
      msgWarn('请至少选择一项');
      return;
    }

    Modal.confirm({
      title: '提示',
      content: '确定要取消关联吗？',
      onOk: () => {
        return deletePlatformData(selectedRows);
      },
    });
  };

  const handleDelete = (data: PlatformDataDTO) => {
    Modal.confirm({
      title: '提示',
      content: '确定要取消关联吗？',
      onOk: () => {
        return deletePlatformData([data]);
      },
    });
  };

  const { openTab } = useOpenTab();

  const columns: TableColumnType<PlatformDataDTO>[] = [
    {
      key: 'platformDataId',
      title: '资料ID',
      render: (text: string, record: PlatformDataDTO) => {
        return (
          <Typography.Link
            onClick={() =>
              openTab(routerMap.goodsInfoView.route, {
                search: { goodsId: record.goodsId },
              })
            }
          >
            {text}
          </Typography.Link>
        );
      },
    },
    {
      key: 'spuMainImage',
      title: '图片',
      render: (img?: string) => {
        if (!img) {
          return null;
        }

        return <GoodsImage src={img} size="small" />;
      },
    },
    {
      key: 'distributionName',
      title: '资料名称',
    },
    {
      key: 'distributionCode',
      title: '商品编码',
    },
    {
      key: 'distributionPrice',
      title: '基础分销价',
      render: (_, record: PlatformDataDTO) => {
        const { distributionPriceMin, distributionPriceMax } = record;

        if (distributionPriceMin !== distributionPriceMax) {
          return `${distributionPriceMin}-${distributionPriceMax}`;
        }

        return distributionPriceMin;
      },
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
                    取消关联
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
        <AddRelationPlatformDataModal
          templateType={templateType}
          trigger={<Button type="primary">添加关联平台资料</Button>}
          onSuccess={handleAdd}
        />
        <Button onClick={handleBatchDelete}>批量取消关联</Button>
      </Flex>
    ),
  };

  return (
    <Modal
      fixedMaxHeight
      type="edit"
      trigger={trigger}
      size="xl"
      title="关联平台资料"
      tableId="1747893751"
      footer={(onCancel) => <Button onClick={onCancel}>取消</Button>}
    >
      <BizTable
        toolbar={toolbar}
        search={{
          searchColumns,
          proportion: 3,
          style: { marginBottom: 0, padding: '0 4px' },
        }}
        requestConfig={{
          api: () => ({ url: platformDataListByTemplateApi }),
          extraParams: {
            templateId: id,
            templateType: templateTypeMap[templateType],
          },
        }}
        table={{
          id: '1747893751',
          rowKey: 'platformDataId',
          columns: columns,
          tableRef,
        }}
      />
    </Modal>
  );
};
