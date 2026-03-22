import { useCallback, useMemo, type RefObject } from 'react';
import {
  Flex,
  TableOperationGroup,
  Tag,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import {
  OperationLogModal,
  TableDeleteConfirm,
  type BizTableRef,
} from '@slt/biz-ui';
import { templateSchemeOptions, TemplateTypeEnum } from '../utils';
import type { TemplateSchemeEnum } from '../utils';
import { useMutation } from '@slt/net-query';
import { deleteFareTemplate } from '@slt/services';
import { routerMap } from '@/router/routerMap';
import { useOpenTab } from '@/hooks/useOpenTab';
import { RelationPlatformDataModal } from '../components/RelationPlatformDataModal';
import { RelationDistributorDataModal } from '../components/RelationDistributorDataModal';
import { SystemLogType } from '@slt/utils';

export const useColumns = (
  tableRef: RefObject<BizTableRef<any>>,
  type: TemplateTypeEnum,
) => {
  const { mutate: deleteMutate } = useMutation(deleteFareTemplate);
  const { openTab } = useOpenTab();

  const handleEdit = useCallback(
    (id: string) => {
      openTab(routerMap.fareTemplateEdit.route, {
        search: {
          id,
          templateType: type,
        },
      });
    },
    [openTab, type],
  );

  const allColumns: TableColumnType<any>[] = useMemo(
    () => [
      {
        key: 'templateName',
        title: '模板名称',
        render: (text, record) => {
          if (record.preset) {
            return (
              <Flex align="center" gap={4}>
                {text}
                <Tag color="processing">系统默认</Tag>
              </Flex>
            );
          } else {
            return text;
          }
        },
      },
      {
        key: 'templateScheme',
        title: '运费方案',
        render: (text: TemplateSchemeEnum) => {
          return templateSchemeOptions.find((item) => item.value === text)
            ?.label;
        },
      },
      {
        key: 'platformDataCount',
        title: '关联平台资料',
        render: (text: string, record: any) => {
          return (
            <RelationPlatformDataModal
              id={record.id}
              templateType={type}
              trigger={
                <Typography.Link authId={{ authId: '829', authType: 'text' }}>
                  {text}
                </Typography.Link>
              }
              reload={() => {
                tableRef.current?.reload();
              }}
            />
          );
        },
      },
      {
        key: 'distributorCount',
        title: '指定分销商',
        render: (text: string, record: any) => {
          return (
            <RelationDistributorDataModal
              id={record.id}
              templateType={type}
              trigger={
                <Typography.Link authId={{ authId: '829', authType: 'text' }}>
                  {text}
                </Typography.Link>
              }
              reload={() => {
                tableRef.current?.reload();
              }}
            />
          );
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
                    <Typography.Link onClick={() => handleEdit(record.id)}>
                      编辑
                    </Typography.Link>
                  ),
                  key: 'edit',
                  show: true,
                  authId: '829',
                },
                {
                  label: (
                    <TableDeleteConfirm
                      batchResult={false}
                      onConfirm={() => {
                        return deleteMutate({ id: record.id });
                      }}
                      reload={() => {
                        tableRef.current?.reload();
                      }}
                    />
                  ),
                  key: '删除',
                  show: !record.preset,
                  authId: '830',
                },
                {
                  label: (
                    <OperationLogModal
                      operateModule={routerMap.fareTemplate.name}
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
    ],
    [deleteMutate, handleEdit, tableRef, type],
  );

  const tableColumns = useMemo(() => {
    if (type === TemplateTypeEnum.Platform) {
      return allColumns.filter((column) => {
        return column.key !== 'distributorCount';
      });
    }
    if (type === TemplateTypeEnum.Distributor) {
      return allColumns.filter((column) => {
        return column.key !== 'platformDataCount';
      });
    }
    return allColumns;
  }, [allColumns, type]);

  return {
    tableColumns,
  };
};
