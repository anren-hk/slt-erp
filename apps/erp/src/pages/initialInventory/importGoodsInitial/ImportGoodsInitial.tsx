import { useOpenTab } from '@/hooks/useOpenTab';
import {
  FileTextOutlined,
  Flex,
  Typography,
  type IUploadFile,
} from '@slt/base-ui';
import { ImportBusinessType, ImportButton } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  stockInventoryOpeningImport,
  type StockInventoryOpeningImportParams,
} from '@slt/services';
import { useCallback, useRef } from 'react';
import {
  CheckBeforeOperateModal,
  type CheckBeforeOperateModalRef,
} from '../checkBeforeOperateModal/CheckBeforeOperateModal';
import { routerMap } from '@/router/routerMap';

/** 期初库存-导入商品期初 */
export const ImportGoodsInitial = () => {
  const checkModalRef = useRef<CheckBeforeOperateModalRef>(null);
  const { openTab } = useOpenTab();
  const { mutate: mutateOpeningImport } = useMutation(
    stockInventoryOpeningImport,
  );

  const handleImport = useCallback(
    async (params: StockInventoryOpeningImportParams, cb?: () => void) => {
      const res = await mutateOpeningImport(params);

      if (res.success) {
        cb?.();
        openTab(routerMap.importResult.route, {
          search: { businessType: ImportBusinessType.期初库存导入 },
        });
      }
    },
    [mutateOpeningImport, openTab],
  );

  const handleClickImport = useCallback(
    async (fileInfo?: IUploadFile, cb?: () => void) => {
      const fileUrl = fileInfo?.url;
      const fileName = fileInfo?.name;
      if (!fileUrl) {
        return;
      }

      const checkResult = await checkModalRef.current?.handleCheck();
      if (checkResult) {
        handleImport({ fileUrl, fileName }, cb);
      } else {
        cb?.();
      }
    },
    [handleImport],
  );

  return (
    <>
      <ImportButton
        authIds={{ addImport: '957' }}
        businessType={ImportBusinessType['期初库存导入']}
        title="导入商品期初"
        type="primary"
        topSlot={
          <Flex
            className="rounded-sm border border-solid border-primary bg-primary-bg p-sm"
            vertical
            gap={4}
          >
            <Flex vertical={false} gap={4}>
              <FileTextOutlined className="text-[40px] text-primary" />

              <Flex vertical>
                <Typography.Text className="text-lg font-strong text-primary">
                  已有商品资料
                </Typography.Text>
                <Typography.Text className="text-lg font-strong text-primary">
                  仅导入期初数据
                </Typography.Text>
              </Flex>
            </Flex>

            <Flex className="ml-xxs" vertical>
              <Typography.Text type="secondary">
                系统根据商品规格编码进行匹配商品
              </Typography.Text>
              <Typography.Text type="secondary">
                导入的期初数据会覆盖现有的期初
              </Typography.Text>
            </Flex>
          </Flex>
        }
        onOk={handleClickImport}
      >
        导入商品期初
      </ImportButton>
      <CheckBeforeOperateModal
        errorTitle="不允许导入商品期初，原因如下"
        ref={checkModalRef}
      />
    </>
  );
};
