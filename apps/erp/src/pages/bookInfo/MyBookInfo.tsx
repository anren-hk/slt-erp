import { useOpenTab } from '@/hooks/useOpenTab';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { routerMap } from '@/router/routerMap';
import { Button, Flex, Space } from '@slt/base-ui';
import type { QueryFormListItem } from '@slt/biz-ui';
import { BizTable, OperationLogModal } from '@slt/biz-ui';
import { bossBookErpPageListUrl } from '@slt/services';
// import { createStyles } from 'antd-style';
import { useCallback, useMemo } from 'react';
import { useMyBookInfoColumns } from './useMyBookInfoColumns';
import { MyBookInfoSourceType } from './constants';
import { SystemLogType } from '@slt/utils';

export const MyBookInfo = () => {
  // const { styles } = useStyles();

  const { openTab } = useOpenTab();

  const { tableRef, columns, searchColumns, expandedRowKeys, reloadTable } =
    useMyBookInfoColumns();

  useTabRefresh({
    refreshFunc: () => {
      reloadTable();
    },
  });

  const onClickToAdd = useCallback(() => {
    openTab(routerMap.bookInfoAdd.route);
  }, [openTab]);

  // const onBatchUndoAudit = useCallback(() => {
  //   return null;
  // }, []);

  const leftToolbar = useMemo(() => {
    return (
      <Space>
        <Button type="primary" authId="56" onClick={onClickToAdd}>
          新增
        </Button>
        <OperationLogModal
          trigger={(onClick) => <Button onClick={onClick}>我的纠错日志</Button>}
          operateModule={routerMap.bookInfo.name}
          searchSource={SystemLogType.ERP}
          tableId="1752127855"
          extraParams={{
            userSearch: true,
            operateTypeList: [4],
          }}
        />
        {/* <ImportButton /> */}
        {/* <OperationConfirm
          tableId="1730709353"
          batch
          successMsg="撤销审核成功"
          reload={reloadTable}
          modalProps={{
            title: '提示',
            content: (
              <Flex vertical>
                <Typography.Text>确定撤销资料审核吗</Typography.Text>
                <Typography.Text className={styles.undoAuditModalDescription}>
                  注：仅允许撤销审核状态 = 待审核的图书标品
                </Typography.Text>
              </Flex>
            ),
            type: 'warning',
            onOk: onBatchUndoAudit,
          }}
        >
          {(onClick) => {
            const onClickButton = () => {
              const selectedKeys =
                tableRef.current?.getSelectedRows().selectedRowKeys;
              if (selectedKeys?.length) {
                onClick();
              } else {
                message.info('请先勾选数据');
              }
            };
            return <Button onClick={onClickButton}>撤销审核</Button>;
          }}
        </OperationConfirm> */}
      </Space>
    );
  }, [onClickToAdd]);

  return (
    <Flex className="h-full w-full overflow-hidden">
      <BizTable
        search={{
          searchColumns: searchColumns as QueryFormListItem[],
        }}
        requestConfig={{
          api: {
            url: bossBookErpPageListUrl,
          },
          extraParams: {
            createSource: MyBookInfoSourceType['我创建的'],
          },
        }}
        toolbar={{
          left: leftToolbar,
        }}
        table={{
          tableRef,
          id: 'myBookInfo',
          columns,
          rowKey: 'id',
          expandable: {
            childrenColumnName: 'booksVolumeList',
            expandedRowKeys,
            showExpandColumn: false,
          },
          rowSelection: {
            type: 'checkbox',
          },
          wrapperClassName: 'px-sm',
        }}
      />
    </Flex>
  );
};

// const useStyles = createStyles(({ token, css }) => ({
//   undoAuditModalDescription: {
//     color: token.colorTextDescription,
//   },
// }));
