import {
  msgSuccess,
  Space,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { QueryFormListItem } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  basicWarehouseSelectInput,
  hubQimenRecordManualHandling,
} from '@slt/services';
import { enumToOptions } from '@slt/utils';
import { CallLogModal } from './components/callLog';
export enum InvokeResultEnum {
  '成功' = 1,
  '失败' = 2,
  '已处理' = 3,
}

export enum BusinessTypeEnumEnum {
  '发货单创建' = 1,
  '发货单确认' = 2,
  '单据取消' = 3,
  '订单流水通知' = 4,
  '商品同步' = 5,
  '库存查询' = 6,
  '退货入库单创建' = 7,
  '退货入库单确认' = 8,
  '商品批量同步' = 9,

  '出库单创建' = 10,
  '出库单确认' = 11,
  '入库单创建' = 12,
  '入库单确认' = 13,
  '收件人信息解密' = 14,

  '库存盘点通知' = 15,
}

export const useQimenLogScreen = (reloadTable: () => void) => {
  const { mutate: manualHandling, isMutating: isManualHandling } = useMutation(
    hubQimenRecordManualHandling,
  );

  const handleManualHandling = async (id: string) => {
    const res = await manualHandling({ id });
    if (res.success) {
      msgSuccess('标记成功');
      reloadTable();
    }
  };

  const searchColumns: QueryFormListItem[] = [
    {
      type: 'rangePicker',
      key: 'createTime',
      fieldProps: {
        fieldNames: {
          start: 'gmtCreateStart',
          end: 'gmtCreateEnd',
        },
      },
      formItemProps: {
        name: 'createTime',
        label: '调用时间',
      },
    },
    {
      type: 'warehouseSelect',
      key: 'warehouseId',
      fieldProps: {
        request: basicWarehouseSelectInput,
        params: { enable: true },
      },
      formItemProps: {
        name: 'warehouseId',
        label: '调用仓库',
      },
    },
    {
      type: 'select',
      key: 'businessType',
      fieldProps: {
        options: enumToOptions(BusinessTypeEnumEnum),
      },
      formItemProps: {
        name: 'businessType',
        label: '业务类型',
      },
    },
    {
      type: 'select',
      key: 'invokeResult',
      fieldProps: {
        options: enumToOptions(InvokeResultEnum),
      },
      formItemProps: {
        name: 'invokeResult',
        label: '调用结果',
      },
    },
    {
      type: 'batchInput',
      key: 'extOriginalIds',
      fieldProps: {
        showConfig: false,
      },
      formItemProps: {
        name: 'extOriginalIds',
        label: '原始订单号',
      },
    },
    {
      type: 'batchInput',
      key: 'innerNos',
      fieldProps: {
        showConfig: false,
      },
      formItemProps: {
        name: 'innerNos',
        label: '内部单号',
      },
    },
    {
      type: 'batchInput',
      key: 'outerNos',
      fieldProps: {
        showConfig: false,
      },
      formItemProps: {
        name: 'outerNos',
        label: '外部单号',
      },
    },
    {
      type: 'input',
      key: 'ownerNo',
      formItemProps: {
        name: 'ownerNo',
        label: '货主编码',
      },
    },
  ];

  const tableColumns: TableColumnType<CommonRecord>[] = [
    {
      title: '系统仓库',
      dataIndex: 'warehouseName',
      key: 'warehouseName',
    },
    {
      title: '对接系统',
      dataIndex: 'configName',
      key: 'configName',
      render: (_, record) => {
        const { configName, appKey } = record;
        return configName ? `${configName}(${appKey})` : '-';
      },
    },
    {
      title: '货主编码',
      dataIndex: 'ownerNo',
      key: 'ownerNo',
    },
    {
      title: '仓库编码',
      dataIndex: 'dockingWarehouseNo',
      key: 'dockingWarehouseNo',
    },
    {
      title: '业务类型',
      dataIndex: 'businessType',
      key: 'businessType',
      render: (_, record) => {
        return BusinessTypeEnumEnum[record.businessType];
      },
    },
    {
      title: '接口名称',
      dataIndex: 'invokeMethod',
      key: 'invokeMethod',
    },
    {
      title: '内部单号',
      dataIndex: 'innerNo',
      key: 'innerNo',
    },
    {
      title: '原始订单号',
      dataIndex: 'extOriginalId',
      key: 'extOriginalId',
    },
    {
      title: '外部单号',
      dataIndex: 'outerNo',
      key: 'outerNo',
    },
    {
      title: '调用时间',
      dataIndex: 'gmtCreate',
      key: 'gmtCreate',
    },
    {
      title: '调用结果',
      dataIndex: 'invokeResult',
      key: 'invokeResult',
      render: (_, record) => {
        return InvokeResultEnum[record.invokeResult];
      },
    },
    {
      title: '失败原因',
      dataIndex: 'failReason',
      key: 'failReason',
    },
    {
      title: '处理时间',
      dataIndex: 'gmtHandleTime',
      key: 'gmtHandleTime',
    },
    {
      title: '处理人',
      dataIndex: 'modifiedUserName',
      key: 'modifiedUserName',
    },
    {
      title: '操作',
      dataIndex: 'action',
      fixed: 'right',
      key: 'action',
      width: 'action',
      render: (_, record) => {
        const { invokeResult, id, invokeRequest, invokeResponse } = record;
        // 日志和重试功能暂不处理
        return (
          <Space>
            <CallLogModal
              invokeRequest={invokeRequest || ''}
              invokeResponse={invokeResponse || ''}
            />
            {invokeResult === InvokeResultEnum['失败'] ? (
              <>
                {/* <Typography.Link>重试</Typography.Link> */}
                <Typography.Link
                  authId="873"
                  onClick={() => handleManualHandling(id)}
                >
                  标记已处理
                </Typography.Link>
              </>
            ) : null}
          </Space>
        );
      },
    },
  ];

  return {
    searchColumns,
    tableColumns,
  };
};
