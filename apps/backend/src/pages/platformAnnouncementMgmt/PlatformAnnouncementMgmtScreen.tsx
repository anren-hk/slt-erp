import { Button, Modal, Space, message } from '@slt/base-ui';
import { BizTable, type BizTableRef } from '@slt/biz-ui';
import {
  announcementDel,
  announcementList,
  announcementPubPublish,
} from '@slt/services';
import type { ReactElement } from 'react';
import { useCallback, useMemo, useRef } from 'react';
import { searchColumns, useGetColumns } from './columns';

import { useOpenTab } from '@/hooks/useOpenTab';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { routerMap } from '@/router/routerMap';
import type { CommonRecord } from '@slt/base-utils';
import { useMutation } from '@slt/net-query';

const CustomerManagementScreen = () => {
  const tableRef = useRef<BizTableRef<CommonRecord>>(null);
  const { openTab } = useOpenTab();
  const { mutate: mutateAnnouncementDel } = useMutation(announcementDel);
  const { mutate: mutateAnnouncementPubPublish } = useMutation(
    announcementPubPublish,
  );

  const delHandle = (id: string | number) => {
    return mutateAnnouncementDel({ id, source: 0 }).then((res) => {
      if (res.data) {
        tableRef.current?.reload();
      }
      return res;
    });
  };

  const columns = useGetColumns(delHandle);

  useTabRefresh({
    refreshFunc: () => {
      tableRef.current?.reload();
    },
  });

  const handlePublish = useCallback(
    (selectedRowKeys: string[]) => {
      mutateAnnouncementPubPublish({ ids: selectedRowKeys }).then((res) => {
        if (res.message === 'success') {
          tableRef.current?.reload();
          message.success('发布成功');
        }
      });
    },
    [mutateAnnouncementPubPublish],
  );

  const leftToolbar = useMemo((): ReactElement => {
    return (
      <Space>
        <Button
          type="primary"
          authId="2035"
          onClick={() => {
            openTab(routerMap.addPlatformAnnouncement.route, {
              canBack: true,
              refresh: true,
            });
          }}
        >
          新增
        </Button>

        <Button
          authId="2036"
          onClick={() => {
            const selectKey =
              tableRef?.current?.getSelectedRows()?.selectedRowKeys;
            if (selectKey?.length) {
              Modal.confirm({
                title: '温馨提示',
                closable: true,
                content: '确认发布吗？发布后推送页面将展示此公告',
                onOk: () => handlePublish(selectKey),
                okText: '确定',
                cancelText: '取消',
              });
            } else {
              message.error('请勾选数据');
            }
          }}
        >
          发布
        </Button>
      </Space>
    );
  }, [handlePublish, openTab]);

  return (
    <>
      <BizTable
        showRowIndex={false}
        table={{
          id: '678',
          columns,
          columnsSetting: false,
          tableRef,
          rowSelection: { type: 'checkbox' },
          rowKey: 'id',
          className: 'h-full',
          wrapperClassName: 'px-[12px]',
        }}
        search={{ searchColumns }}
        requestConfig={{
          api: {
            url: announcementList,
          },
        }}
        toolbar={{
          left: leftToolbar,
        }}
      />
    </>
  );
};

export default CustomerManagementScreen;
