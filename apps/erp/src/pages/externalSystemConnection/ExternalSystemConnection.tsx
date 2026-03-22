import { msgSuccess, ReloadOutlined } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { BizTable, type BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  hubDockingERPGenerateAuthorizeUrl,
  hubDockingERPOpt,
  hubDockingERPPage,
  type HubDockingERPPageDTO,
} from '@slt/services';
import { useCallback, useMemo, useRef } from 'react';
import { NewConnection } from './components/NewConnection';
import { useColumns } from './useColumns';

const ExternalSystemConnection = () => {
  const tableRef = useRef<BizTableRef<HubDockingERPPageDTO>>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { mutate: modifyERP, isMutating } = useMutation(hubDockingERPOpt);
  const { mutate: getAuthorizeUrl } = useMutation(
    hubDockingERPGenerateAuthorizeUrl,
  );

  const handleModify = useCallback(
    async (record: { id: string; status: number; config: string }) => {
      const res = await modifyERP({
        id: record.id,
        status: record.status,
        conf: record.config,
      });
      if (res.success) {
        msgSuccess('操作成功');
        tableRef.current?.reload?.();
      }
    },
    [modifyERP],
  );

  const handleAuthorize = useCallback(
    async (record: { id: string }) => {
      const res = await getAuthorizeUrl({ id: record.id });
      // 拿到链接然后跳转
      if (res.success && res.data) {
        window.open(res.data, '_blank');
      }
    },
    [getAuthorizeUrl],
  );

  const { columns } = useColumns({
    handleModify,
    handleAuthorize,
    isModifyMutating: isMutating,
    containerRef,
  });

  const left = useMemo(() => {
    return (
      <NewConnection
        onAddSuccess={() => {
          tableRef.current?.reload?.();
        }}
      />
    );
  }, []);

  return (
    <div className="h-full w-full bg-white px-sm" ref={containerRef}>
      <BizTable<HubDockingERPPageDTO, CommonRecord>
        search={false}
        requestConfig={{
          api: hubDockingERPPage,
        }}
        table={{
          tableRef,
          id: '1755832649',
          columns,
          rowSelection: false,
        }}
        toolbar={{
          left,
          right: (
            <ReloadOutlined
              className="clickable-icon pr-sm text-[16px]"
              onClick={() => tableRef.current?.reload?.()}
            />
          ),
        }}
      />
    </div>
  );
};

export default ExternalSystemConnection;
