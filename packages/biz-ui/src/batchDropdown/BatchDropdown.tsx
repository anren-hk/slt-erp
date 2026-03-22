import type { AuthId, DropdownMenuProps, MenuItemType } from '@slt/base-ui';
import {
  Button,
  DownOutlined,
  Dropdown,
  Flex,
  msgInfo,
  Typography,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { defaultEmptySelectMessage } from '@slt/utils';
import { isNil } from 'lodash-es';
import { useCallback, useMemo } from 'react';
import { OperationConfirm } from '../operationConfirm/OperationConfirm';
import { useStyles } from './styles';
import type { BatchDropdownProps, BatchItemProps } from './types';
import { twMerge } from 'tailwind-merge';

/**
 * @description 批量操作下拉选项
 * @author anye
 * @date 2024-11-04
 */
export const BatchDropdown = <DataType extends CommonRecord = CommonRecord>(
  props: BatchDropdownProps<DataType>,
) => {
  const {
    tableRef,
    batchItems,
    customItems,
    enableProps,
    disableProps,
    deleteProps,
    emptyMessage,
    title = '批量操作',
    buttonProps,
    selectedRowKeys,
    customTitle,
    reload,
  } = props;

  const { cx, styles } = useStyles();

  const getSelectedRowKeys = useCallback(() => {
    if (!isNil(selectedRowKeys)) {
      return selectedRowKeys;
    }

    return tableRef?.current?.getSelectedRows().selectedRowKeys;
  }, [selectedRowKeys, tableRef]);

  const handleReload = useCallback(() => {
    if (!isNil(reload)) {
      reload();
    } else {
      tableRef?.current?.reload();
    }
  }, [reload, tableRef]);

  /** 检查是否选择了数据 */
  const checkSelection = useCallback((): boolean => {
    const keys = getSelectedRowKeys();
    if (!keys?.length) {
      msgInfo(emptyMessage ?? defaultEmptySelectMessage);
      return false;
    }

    return true;
  }, [emptyMessage, getSelectedRowKeys]);

  const getInternalItem = useCallback(
    (args: BatchItemProps<DataType>): MenuItemType & { authId?: AuthId } => {
      const {
        tableId,
        getTableColumns,
        title,
        optName,
        content,
        type,
        batchResult,
        successMsg,
        errorMsg,
        onConfirm,
        copyKey,
        authId,
        isAsync = false,
      } = args;
      return {
        label: (
          <OperationConfirm
            {...(batchResult
              ? { batchResult, tableId, onConfirm, isAsync }
              : { batchResult, onConfirm })}
            copyKey={copyKey}
            successMsg={successMsg || `${optName}成功`}
            errorMsg={errorMsg || `${optName}失败`}
            modalProps={{
              title,
              content,
              type,
            }}
            continueName={`继续${optName || '操作'}`}
            tableRef={tableRef}
            reload={handleReload}
            getTableColumns={getTableColumns}
          >
            {(onClick) => {
              const withOnClick = () => {
                const checked = checkSelection();
                if (checked) {
                  onClick();
                }
              };

              return (
                <Typography.Text onClick={withOnClick}>
                  {optName}
                </Typography.Text>
              );
            }}
          </OperationConfirm>
        ),
        key: tableId || `${optName}_${title}`,
        authId,
      };
    },
    [checkSelection, handleReload, tableRef],
  );

  const items = useMemo((): DropdownMenuProps['items'] => {
    const enableItems = enableProps
      ? [
          getInternalItem({
            title: '提示',
            content: '是否确认启用所选数据',
            type: 'info',
            optName: '启用',
            ...enableProps,
          }),
        ]
      : [];
    const disableItems = disableProps
      ? [
          getInternalItem({
            title: '提示',
            content: (
              <Flex vertical>
                <Typography.Text>是否确认停用所选数据</Typography.Text>
                <Typography.Text type="secondary">
                  注：停用后在业务中将不会被选择到
                </Typography.Text>
              </Flex>
            ),
            type: 'info',
            optName: '停用',
            ...disableProps,
          }),
        ]
      : [];
    const deleteItems = deleteProps
      ? [
          getInternalItem({
            title: '提示',
            content: '是否确认删除所选数据',
            type: 'info',
            optName: '删除',
            successMsg: '删除成功',
            ...deleteProps,
          }),
        ]
      : [];
    const batch =
      batchItems?.map((r) => {
        const { type = 'info', ...rest } = r;
        return getInternalItem({ ...rest, type });
      }) ?? [];

    return (customItems?.before ?? [])
      .concat(enableItems)
      .concat(disableItems)
      .concat(deleteItems)
      .concat(batch)
      .concat(customItems?.after ?? []) as DropdownMenuProps['items'];
  }, [
    batchItems,
    customItems,
    deleteProps,
    disableProps,
    enableProps,
    getInternalItem,
  ]);

  return (
    <Dropdown
      overlayClassName={twMerge('ant-row-clickRowNotSave', styles.dropdown)}
      menu={{
        items,
      }}
    >
      {customTitle ? (
        customTitle
      ) : (
        <Button
          type="default"
          icon={<DownOutlined />}
          iconPosition="end"
          {...buttonProps}
        >
          {title}
        </Button>
      )}
    </Dropdown>
  );
};
