import {
  Flex,
  Form,
  GoodsImage,
  LinkButton,
  MinusCircleOutlined,
  msgSuccess,
  msgWarn,
  TableOperationGroup,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import { templateTypeMap, type TemplateTypeEnum } from '../utils';
import { AddRelationPlatformDataModal } from './AddRelationPlatformDataModal';
import {
  addFareTemplateRelationBatch,
  deleteFareTemplateRelationBatch,
  platformDataListByTemplateApi,
  type PlatformDataDTO,
} from '@slt/services';
import { useEffect, useRef, useState } from 'react';
import { AddBizTable, type AddBizTableRef } from './AddBizTable';
import { BizTable, type BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';

interface Props {
  disabled?: boolean;
  type: 'add' | 'edit';
  templateType: TemplateTypeEnum;
  id?: string;
}

export const PlatformData = (props: Props) => {
  const { disabled, type, templateType, id } = props;

  const [dataSource, setDataSource] = useState<PlatformDataDTO[]>([]);

  const addBizTableRef = useRef<AddBizTableRef<PlatformDataDTO>>(null);
  const editBizTableRef = useRef<BizTableRef<PlatformDataDTO>>(null);

  const isFirstRef = useRef(true);

  const form = Form.useFormInstance();

  const { mutate: add } = useMutation(addFareTemplateRelationBatch);
  const { mutate: del } = useMutation(deleteFareTemplateRelationBatch);

  useEffect(() => {
    form.setFieldValue(
      'platformDataIdList',
      dataSource.map((item) => item.platformDataId),
    );

    if (isFirstRef.current) {
      isFirstRef.current = false;
      return;
    }

    void form.validateFields(['platformDataIdList']);
  }, [dataSource, form]);

  const handleAddPlatformData = async (data: PlatformDataDTO[]) => {
    if (type === 'add') {
      // 新增直接设置
      setDataSource([...dataSource, ...data]);

      return true;
    }

    if (type === 'edit' && id) {
      const { success, data: resData } = await add({
        templateId: id,
        relationType: 'platformData',
        ids: data.map((item) => item.platformDataId),
      });

      if (success && resData) {
        msgSuccess('添加关联平台资料成功');
        editBizTableRef.current?.reload(true);
        return true;
      }
    }

    return false;
  };

  const cancelPlatformData = async (data: PlatformDataDTO[]) => {
    if (type === 'add') {
      // 新增直接设置
      setDataSource(
        dataSource.filter(
          (item) => !data.some((i) => i.platformDataId === item.platformDataId),
        ),
      );
      addBizTableRef.current?.setSelectedRowData([]);
    }

    if (type === 'edit' && id) {
      const { success, data: resData } = await del({
        templateId: id,
        relationType: 'platformData',
        ids: data.map((item) => item.platformDataId),
      });

      if (success && resData) {
        msgSuccess('取消关联平台资料成功');
        editBizTableRef.current?.reload(true);
      }
    }
  };

  const handleBatchCancelPlatformData = () => {
    if (type === 'add') {
      const selectedRows = addBizTableRef.current?.getSelectedRows();

      if (!selectedRows?.selectedRows.length) {
        msgWarn('请至少选择一项');
        return;
      }

      void cancelPlatformData(selectedRows.selectedRows);
    } else {
      const selectedRows = editBizTableRef.current?.getSelectedRows();

      if (!selectedRows?.selectedRows.length) {
        msgWarn('请至少选择一项');
        return;
      }

      void cancelPlatformData(selectedRows.selectedRows);
    }
  };

  const handleCancelPlatformData = (data: PlatformDataDTO) => {
    void cancelPlatformData([data]);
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
                  <Typography.Link
                    onClick={() => handleCancelPlatformData(record)}
                  >
                    取消关联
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
          设置当前运费模板关联的平台资料
          {type === 'edit' ? '（编辑时实时生效）' : null}
        </Typography.Text>
        <Flex gap={8}>
          {!disabled ? (
            <>
              <LinkButton
                icon={<MinusCircleOutlined />}
                onClick={handleBatchCancelPlatformData}
              >
                批量取消关联
              </LinkButton>
              <AddRelationPlatformDataModal
                trigger={
                  <LinkButton sceneType="add">添加关联平台资料</LinkButton>
                }
                templateType={templateType}
                disabledValue={dataSource.map((item) => item.platformDataId)}
                onSuccess={handleAddPlatformData}
              />
            </>
          ) : null}
        </Flex>
      </Flex>
      {type === 'add' ? (
        <AddBizTable
          id="1733219522740"
          rowKey="platformDataId"
          dataSource={dataSource}
          columns={columns}
          tableRef={addBizTableRef}
        />
      ) : (
        <BizTable
          search={false}
          requestConfig={{
            api: () => ({ url: platformDataListByTemplateApi }),
            extraParams: {
              templateId: id,
              templateType: templateTypeMap[templateType],
            },
          }}
          table={{
            id: '1733219522740',
            columns,
            rowKey: 'platformDataId',
            columnsSetting: false,
            resizableHeader: false,
            scroll: { y: 200 },
            tableRef: editBizTableRef,
            rowSelection: {
              getCheckboxProps: () => ({
                disabled,
              }),
            },
          }}
        />
      )}
    </Flex>
  );
};
