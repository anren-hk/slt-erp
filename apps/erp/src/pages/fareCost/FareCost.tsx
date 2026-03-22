import { useCallback, useMemo, useRef } from 'react';
import { authIdsMap } from '@/constants/authIds';
import { useOpenTab } from '@/hooks/useOpenTab';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { routerMap } from '@/router/routerMap';
import {
  Button,
  msgSuccess,
  Space,
  TableOperationGroup,
  Typography,
  type IUploadFile,
  type TableColumnType,
} from '@slt/base-ui';
import {
  BizTable,
  OperationLogModal,
  ImportBusinessType,
  ImportButtonV2,
  TableDeleteConfirm,
  type BizTableRef,
  type QueryFormListItem,
} from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  basicWarehouseSelectInput,
  deleteFareCostTemplate,
  fareCostListApi,
  FareCostTemplateImport,
  tmsUserLogisticsSelectList,
} from '@slt/services';
import { SystemLogType } from '@slt/utils';

const importButtonDesc = [
  {
    text: '请勿修改表头顺序，红色的为必填的列；',
  },
  {
    text: '多个模板的模板名称不能重复，相同的物流公司和仓库不能同时设置两个运费模板；',
  },
  {
    text: '同一个模板名称，以下列取第一行有值的记录：默认首重、默认首费、默认续重、默认续费、计价方式；',
  },
  {
    text: '重量区间（重量开始范围1、重量结束范围1、首重1、首费1、续重1、续费1）可加后缀（1,2,3...）自行扩展）；',
  },
  {
    text: '省份、城市、区县含多个的话用“,"分隔；',
  },
  {
    text: '计算方式为1或2（1为首重+续重计费：（续重按实际重量-首重最大值）*续重费用)，小于等于首重=首重费用；2为续重单独计费：小于等于首重范围，按首重运费计算；大于首重，计算续重费用（续重重量从0开始计算））；',
  },
  {
    text: '一次导入文件大小不能超过1MB，数据行不能超过1万行，如果超过，请分成多次导入。',
  },
];

/**
 * 运费成本
 */
export default function FareCost() {
  const tableRef = useRef<BizTableRef<any>>(null);

  const { openTab } = useOpenTab();

  const { mutate: deleteMutate } = useMutation(deleteFareCostTemplate);
  const { mutate: importTemplate } = useMutation(FareCostTemplateImport);

  const queryColumns: QueryFormListItem[] = [
    {
      type: 'rangePicker',
      formItemProps: {
        label: '创建时间',
        name: 'createTime',
      },
      fieldProps: {
        showTime: true,
        fieldNames: {
          start: 'gmtCreateStart',
          end: 'gmtCreateEnd',
        },
      },
    },
    {
      type: 'input',
      formItemProps: {
        label: '模板名称',
        name: 'templateName',
      },
    },
    {
      type: 'warehouseSelect',
      formItemProps: {
        label: '发货仓库',
        name: 'warehouseId',
      },
      fieldProps: {
        request: basicWarehouseSelectInput,
        params: { enable: true },
      },
    },
    {
      type: 'logisticsCompanySelect',
      formItemProps: {
        label: '物流公司',
        name: 'logisticsId',
      },
      fieldProps: {
        request: tmsUserLogisticsSelectList,
      },
    },
  ];

  const tableColumns: TableColumnType<any>[] = [
    {
      key: 'templateName',
      title: '模板名称',
      width: 200,
    },
    {
      key: 'warehouseList',
      title: '发货仓库',
      width: 400,
      render: (data?: any[]) => {
        return data?.map((item) => item.warehouseName).join('、');
      },
    },
    {
      key: 'logisticsList',
      title: '物流公司',
      width: 400,
      render: (data?: any[]) => {
        return data?.map((item) => item.userLogisticsName).join('、');
      },
    },
    {
      width: 'time',
      key: 'gmtCreate',
      title: '创建时间',
    },
    {
      key: 'createUserName',
      title: '创建人',
    },
    {
      width: 'time',
      key: 'gmtModified',
      title: '更新时间',
    },
    {
      title: '操作',
      key: 'action',
      width: 'action',
      fixed: 'right',
      render: (_, record) => {
        return (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <Typography.Link
                    onClick={() =>
                      openTab(routerMap.fareCostEdit.route, {
                        search: {
                          id: record.id,
                        },
                      })
                    }
                  >
                    编辑
                  </Typography.Link>
                ),
                key: 'edit',
                show: true,
                authId: '825',
              },
              {
                label: (
                  <TableDeleteConfirm
                    batchResult={false}
                    onConfirm={() => deleteMutate({ id: record.id })}
                    reload={() => {
                      tableRef.current?.reload();
                    }}
                  />
                ),
                key: '删除',
                show: true,
                authId: '826',
              },
              {
                label: (
                  <OperationLogModal
                    operateModule={routerMap.fareCost.name}
                    searchSource={SystemLogType.ERP}
                    tableId={record.id}
                    id={record.id}
                  />
                ),
                key: 'log',
                show: true,
              },
            ]}
          />
        );
      },
    },
  ];

  useTabRefresh({
    refreshFunc: () => {
      tableRef.current?.reload();
    },
  });

  const handleImport = useCallback(
    async (fileInfo: IUploadFile | undefined, cb?: () => void) => {
      if (fileInfo) {
        const { url, size, name } = fileInfo;
        const res = await importTemplate({
          fileName: name,
          fileUrl: url,
          fileSize: size,
        });
        if (res.success) {
          cb?.();
          msgSuccess('操作成功');
          tableRef.current?.reload();
          openTab(routerMap.importResult.route, {
            search: { businessType: ImportBusinessType.运费成本模板导入 },
          });
        }
      }
    },
    [importTemplate, openTab],
  );

  const toolbar = useMemo(
    () => ({
      left: (
        <Space>
          <Button
            type="primary"
            authId="824"
            onClick={() => openTab(routerMap.fareCostAdd.route)}
          >
            新增
          </Button>
          <ImportButtonV2
            items={[
              {
                key: 'addImport',
                label: '导入',
                authId: authIdsMap.fareCostTemplate.import,
                title: '导入运费成本模板',
                desc: importButtonDesc,
                businessType: ImportBusinessType['运费成本模板导入'],
                onOk: handleImport,
              },
            ]}
          >
            导入
          </ImportButtonV2>
        </Space>
      ),
    }),
    [handleImport, openTab],
  );

  return (
    <BizTable
      search={{
        searchColumns: queryColumns,
        proportion: 5,
        className: 'px-[8px]',
      }}
      toolbar={toolbar}
      requestConfig={{
        api: () => ({
          url: fareCostListApi,
        }),
      }}
      table={{
        id: '1732786243143',
        columns: tableColumns,
        tableRef,
        rowSelection: {
          type: 'checkbox',
          columnWidth: 32,
        },
        wrapperClassName: 'px-[12px]',
        virtual: true,
      }}
    />
  );
}
