import type { FormItemConfigType, TableColumnType } from '@slt/base-ui';
import { Flex, Space, Typography } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef, QueryFormListItem } from '@slt/biz-ui';
import { BatchDropdown, BizTable, OperationConfirm } from '@slt/biz-ui';
import type { YTResponse } from '@slt/net';
import type { RawValue } from '@slt/utils';
import { EnableOptions } from '@slt/utils';
import { createStyles } from 'antd-style';
import { useCallback, useMemo, useRef } from 'react';
import { AddModal } from './AddModal';
import { EditModal } from './EditModal';

type Props = {
  id: string;
  columns: TableColumnType<CommonRecord>[];
  searchColumns: QueryFormListItem[];
  tableUrl: string;
  nameString: string;
  onAdd?: (params: { name: string }) => Promise<boolean>;
  onEdit?: (params: { id: number; name: string }) => Promise<boolean>;
  onDelete: (ids: string, single?: boolean) => Promise<YTResponse<boolean>>;
  onEnable: (ids: string) => Promise<YTResponse<CommonRecord>>;
  onDisable: (ids: string) => Promise<YTResponse<CommonRecord>>;
};

export const DataInfoBaseTable = (props: Props) => {
  const {
    columns: columnsFromProps,
    searchColumns: searchColumnsFromProps,
    id,
    tableUrl,
    nameString,
    onAdd,
    onEdit: onEditFromProps,
    onDelete: onDeleteFromProps,
    onEnable: onEnableFromProps,
    onDisable: onDisableFromProps,
  } = props;

  const { styles } = useStyles();

  const labelName = useMemo(() => {
    switch (nameString) {
      case 'bindingName': {
        return '装帧';
      }
      case 'languageName': {
        return '语种';
      }
      case 'publisherName': {
        return '出版社';
      }
      case 'paperName': {
        return '用纸类型';
      }
      case 'formatName': {
        return '开本';
      }
      default: {
        return '';
      }
    }
  }, [nameString]);

  const inputMaxLength = useMemo(() => {
    switch (nameString) {
      case 'publisherName': {
        return 50;
      }
      default: {
        return 10;
      }
    }
  }, [nameString]);

  const tableRef = useRef<BizTableRef<CommonRecord>>(null);

  const reloadTable = useCallback(() => {
    tableRef.current?.reload();
  }, [tableRef]);

  const onDelete = useCallback(
    async (ids: RawValue[], single?: boolean) => {
      return await onDeleteFromProps(ids.join(','), single);
    },
    [onDeleteFromProps],
  );

  const onEnable = useCallback(
    async (ids: RawValue[]) => {
      return await onEnableFromProps(ids.join(','));
    },
    [onEnableFromProps],
  );

  const onDisable = useCallback(
    async (ids: RawValue[]) => {
      return onDisableFromProps(ids.join(','));
    },
    [onDisableFromProps],
  );

  const columns = useMemo(() => {
    return [
      ...columnsFromProps,
      {
        key: 'enable',
        title: '状态',
        dataIndex: 'enable',
        width: 150,
        render: (value: boolean) => {
          return value ? '启用' : '停用';
        },
      },
      {
        key: 'createUserName',
        title: '创建人',
        dataIndex: 'createUserName',
        width: 200,
      },
      {
        key: 'gmtCreate',
        title: '创建时间',
        dataIndex: 'gmtCreate',
        width: 350,
      },
      {
        key: 'modifiedUserName',
        title: '修改人',
        dataIndex: 'modifiedUserName',
        width: 200,
      },
      {
        key: 'gmtModified',
        title: '修改时间',
        dataIndex: 'gmtModified',
        width: 350,
      },
      {
        key: 'action',
        title: '操作',
        dataIndex: 'action',
        width: 200,
        fixed: 'right',
        render: (_: unknown, record: { id: number; [nameString]: string }) => {
          return (
            <Space>
              <EditModal
                id={record.id}
                name={record[nameString]}
                onEdit={onEditFromProps}
                reloadTable={reloadTable}
                labelName={labelName}
                inputMaxLength={inputMaxLength}
              />
              <OperationConfirm
                batchResult={false}
                successMsg="删除成功"
                reload={reloadTable}
                modalProps={{
                  title: '提示',
                  content: '是否确认删除所选数据',
                  type: 'info',
                }}
                onConfirm={() => onDelete([record.id], true)}
              >
                {(onClick) => {
                  return (
                    <Typography.Link onClick={onClick}>删除</Typography.Link>
                  );
                }}
              </OperationConfirm>
            </Space>
          );
        },
      },
    ];
  }, [
    columnsFromProps,
    nameString,
    onEditFromProps,
    reloadTable,
    labelName,
    inputMaxLength,
    onDelete,
  ]);

  const searchColumns = useMemo(() => {
    return [
      ...searchColumnsFromProps,
      {
        key: 'enable',
        type: 'select' as FormItemConfigType,
        formItemProps: {
          label: '状态过滤',
          name: 'enable',
        },
        fieldProps: {
          placeholder: '请选择状态',
          allowClear: true,
          options: EnableOptions,
        },
      },
    ];
  }, [searchColumnsFromProps]);

  const leftToolbar = useMemo(() => {
    return (
      <Space>
        <AddModal
          labelName={labelName}
          onAdd={onAdd}
          reloadTable={reloadTable}
          inputMaxLength={inputMaxLength}
        />
        <BatchDropdown
          tableRef={tableRef}
          reload={reloadTable}
          enableProps={{
            batchResult: true,
            tableId: 'dataInfoBaseTableEnable' + nameString,
            onConfirm: onEnable,
          }}
          disableProps={{
            batchResult: true,
            tableId: 'dataInfoBaseTableDisable' + nameString,
            onConfirm: onDisable,
          }}
          deleteProps={{
            batchResult: true,
            onConfirm: onDelete,
            content: (
              <Flex vertical>
                <Typography.Text>是否确认删除所选数据</Typography.Text>
                <Typography.Text className={styles.deleteDescription}>
                  注：被标品或商品使用过的数据不支持删除，将自动过滤该部分数据
                </Typography.Text>
              </Flex>
            ),
          }}
        />
      </Space>
    );
  }, [
    labelName,
    onAdd,
    reloadTable,
    inputMaxLength,
    nameString,
    onEnable,
    onDisable,
    onDelete,
    styles.deleteDescription,
  ]);

  return (
    <BizTable
      table={{
        id,
        tableRef,
        columns: columns,
        rowSelection: {
          type: 'checkbox',
        },
        rowKey: 'id',
        className: 'h-full',
        wrapperClassName: 'px-[12px]',
      }}
      requestConfig={{
        api: {
          url: tableUrl,
          method: 'get',
        },
      }}
      toolbar={{
        left: leftToolbar,
      }}
      search={{ searchColumns, rootClassName: 'px-[12px]' }}
      showRowIndex
    />
  );
};

const useStyles = createStyles(({ token }) => ({
  deleteDescription: {
    color: token.colorTextDescription,
  },
}));
