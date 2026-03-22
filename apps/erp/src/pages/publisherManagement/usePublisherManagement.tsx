import type { BizTableRef } from '@slt/biz-ui';
import { useCallback, useRef } from 'react';

import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import type { PublisherManagementListDTO } from './type';
import {
  publisherMerchantBatchDelete,
  type PublisherSearchParam,
} from '@slt/services';
import { isNil } from 'lodash-es';
import { Modal, msgSuccess } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';

export const usePublisherManagement = () => {
  const tableRef = useRef<BizTableRef<PublisherManagementListDTO>>(null);

  const { openTab } = useOpenTab();

  const reloadTable = useCallback(() => {
    tableRef.current?.reload();
  }, [tableRef]);

  // 新增
  const addPublisherManagement = useCallback(() => {
    openTab(routerMap.publisherManagementAdd.route);
  }, [openTab]);

  // 编辑
  const editPublisherManagement = useCallback(
    (id: string) => {
      openTab(routerMap.publisherManagementEdit.route, {
        search: { id },
      });
    },
    [openTab],
  );

  const { mutate: mutateDeletePublisher } = useMutation(
    publisherMerchantBatchDelete,
  );

  // 请求前的参数数据
  const beforeSearchData = useCallback((param: PublisherSearchParam) => {
    const { enable } = param;
    if (!isNil(enable)) {
      param.enable = Boolean(enable);
    }

    return param;
  }, []);

  const singleDeletePublisherManagement = useCallback(
    (id: string) => {
      Modal.confirm({
        title: '删除出版社',
        onOk: async () => {
          const res = await mutateDeletePublisher({ idList: [id] });
          if (res.success) {
            msgSuccess('删除成功');
            reloadTable();
          }
        },
      });
    },
    [mutateDeletePublisher, reloadTable],
  );

  // 详情
  const detailPublisherManagement = useCallback(() => {
    openTab(routerMap.publisherManagementDetail.route);
  }, [openTab]);

  return {
    tableRef,
    reloadTable,
    beforeSearchData,
    addPublisherManagement,
    editPublisherManagement,
    detailPublisherManagement,
    singleDeletePublisherManagement,
  };
};
