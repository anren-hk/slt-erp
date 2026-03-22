import { Button, Form, Modal, Space, message } from '@slt/base-ui';
import { BatchDropdown, BizTable, type BizTableRef } from '@slt/biz-ui';
import { promotionChannelDetailList } from '@slt/services';

import { useEffect, useMemo, useRef } from 'react';
import { getColumns, searchColumns } from './detailColumns';

import { useTabRefresh } from '@/hooks/useTabRefresh';
import { useTabSearchParams, useUserInfo } from '@/store/system';
import { useMutation } from '@slt/net-query';
import type { CommonRecord } from '@slt/base-utils';

const MallPromotionChannelsDetail = () => {
  const searchParams = useTabSearchParams();
  const channelId = searchParams.get('id');
  const tableRef = useRef<BizTableRef<CommonRecord>>(null);
  const [form] = Form.useForm();

  const columns = getColumns();

  const setForm = () => {
    channelId && form.setFieldValue('channelId', channelId);
    form.submit();
  };

  useEffect(() => {
    setForm();
  }, [channelId]);

  useTabRefresh({
    refreshFunc: () => {
      setForm();
    },
  });
  return (
    <>
      <BizTable
        manualRequest
        showRowIndex
        table={{
          id: 'MallPromotionChannelsDetail',
          columns,
          columnsSetting: false,
          tableRef,
          rowSelection: false,
          rowKey: 'id',
          className: 'h-full',
          wrapperClassName: 'px-[12px]',
        }}
        search={{
          searchColumns,
          form,
        }}
        requestConfig={{
          api: {
            url: promotionChannelDetailList,
          },
        }}
      />
    </>
  );
};

export default MallPromotionChannelsDetail;
