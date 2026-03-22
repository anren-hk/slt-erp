import { Button, Space, useAuthProps } from '@slt/base-ui';
import { BatchDropdown, BizTable, type BizTableRef } from '@slt/biz-ui';
import { promotionChannelEnable, promotionChannelList } from '@slt/services';
import type { ReactElement } from 'react';
import { useMemo, useRef } from 'react';
import { useGetColumns, searchColumns } from './screenColumns';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import type { CommonRecord } from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import { PromotionChannelsModal } from './PromotionChannelsModal';

export interface PromotionChannelsModalProps {
  openModal: (id?: string | number) => void;
}

const MallPromotionChannelsScreen = () => {
  const promotionChannelsModalRef = useRef<PromotionChannelsModalProps>(null);

  const tableRef = useRef<BizTableRef<CommonRecord>>(null);

  const { mutate: mutatePromotionChannelEnable } = useMutation(
    promotionChannelEnable,
  );
  const { hasAuth: showAddBtn } = useAuthProps({
    authId: '976',
  });
  const { hasAuth: showEditBtn } = useAuthProps({
    authId: '977',
  });
  const { hasAuth: showEnableBtn } = useAuthProps({
    authId: '978',
  });
  const { hasAuth: showDisableBtn } = useAuthProps({
    authId: '979',
  });

  const { hasAuth: showCheckPromotionBtn } = useAuthProps({
    authId: '980',
  });
  const { hasAuth: showGoPromotionBtn } = useAuthProps({
    authId: '972',
  });
  const columns = useGetColumns(
    promotionChannelsModalRef,
    tableRef,
    showEditBtn,
    showCheckPromotionBtn,
    showGoPromotionBtn,
  );

  useTabRefresh({
    refreshFunc: () => {
      tableRef.current?.reload();
    },
  });

  const reload = async () => {
    await tableRef.current?.reload();
  };

  const leftToolbar = useMemo((): ReactElement => {
    return (
      <Space>
        {showAddBtn ? (
          <Button
            type="primary"
            onClick={() => {
              if (promotionChannelsModalRef.current) {
                promotionChannelsModalRef.current.openModal();
              }
            }}
          >
            新增推广渠道
          </Button>
        ) : (
          <></>
        )}

        {showEnableBtn || showDisableBtn ? (
          <BatchDropdown
            tableRef={tableRef}
            enableProps={{
              authId: '978',
              batchResult: true,
              onConfirm: (ids) => {
                return mutatePromotionChannelEnable({
                  ids,
                  enable: true,
                });
              },
            }}
            disableProps={{
              authId: '979',
              batchResult: true,
              onConfirm: (ids) => {
                return mutatePromotionChannelEnable({
                  ids,
                  enable: false,
                });
              },
            }}
            reload={reload}
          />
        ) : (
          <></>
        )}
      </Space>
    );
  }, []);

  return (
    <>
      <BizTable
        showRowIndex={false}
        table={{
          id: 'MallPromotionChannelsScreen',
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
            url: promotionChannelList,
          },
        }}
        toolbar={{
          left: leftToolbar,
        }}
      />
      <PromotionChannelsModal
        reload={async () => tableRef.current?.reload()}
        ref={promotionChannelsModalRef}
      />
    </>
  );
};

export default MallPromotionChannelsScreen;
