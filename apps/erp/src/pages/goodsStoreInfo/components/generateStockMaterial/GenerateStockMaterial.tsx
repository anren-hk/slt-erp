import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import {
  Alert,
  Button,
  ColumnWidth,
  Flex,
  Modal,
  msgInfo,
  msgSuccess,
  Table,
  Typography,
  TypographyV2,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import { basicDistributionPlatformRolloutGoodsAutoGenerate } from '@slt/services';
import type { PlatformTypeEnum } from '@slt/utils';
import { useSetState } from 'ahooks';
import { Fragment, useCallback, useEffect, useState } from 'react';
import { useGoodsStoreInfoContext } from '../../context/PageContext';

const GenerateStockMaterial = (props: {
  linkText: string;
  tableRef: React.RefObject<BizTableRef<CommonRecord>>;
  platformType: PlatformTypeEnum;
}) => {
  const { linkText, tableRef, platformType } = props;
  const { setGoodsStoreInfoFullLoading } = useGoodsStoreInfoContext();
  const [modalOpen, setModalOpen] = useState(false);
  const { openTab } = useOpenTab();
  const [detailData, setDetailData] = useSetState({
    failCount: 0,
    successCount: 0,
    failList: [],
  });

  const { mutate: mutateAutoGenerate, isMutating: loading } = useMutation(
    basicDistributionPlatformRolloutGoodsAutoGenerate,
  );

  useEffect(() => {
    setGoodsStoreInfoFullLoading(loading);
  }, [loading, setGoodsStoreInfoFullLoading]);

  const showModal = useCallback(() => {
    const selectedRows = tableRef.current?.getSelectedRows().selectedRows;
    if (!selectedRows?.length) {
      msgInfo('请先勾选数据');
      return;
    }
    if (selectedRows?.length > 100) {
      msgInfo('一键生成平台铺货资料最多一次支持100个商品');
      return false;
    }

    mutateAutoGenerate({
      platformDistributionSpuIds: selectedRows.map((val) => val.id),
      platformType,
    })
      .then((result) => {
        const { success, data } = result;
        if (success && data) {
          if (data?.failCount > 0) {
            setModalOpen(true);
            setDetailData({
              failCount: data?.failCount,
              successCount: data?.successCount,
              failList: data?.failList,
            });
          } else {
            msgSuccess(`${linkText}铺货资料生成成功`);
            tableRef.current?.reload();
          }
        }
      })
      .catch(() => {});
  }, [linkText, mutateAutoGenerate, platformType, setDetailData, tableRef]);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    setDetailData({
      failCount: 0,
      successCount: 0,
      failList: [],
    });
  }, [setDetailData]);

  return (
    <Fragment>
      <Typography.Text onClick={showModal}>{linkText}</Typography.Text>
      <Modal
        type="view"
        size="l"
        title={`一键生成${linkText}铺货资料`}
        open={modalOpen}
        destroyOnClose
        footer={(onCancel) => (
          <Button key="known" onClick={onCancel}>
            关闭
          </Button>
        )}
        onCancel={closeModal}
      >
        <Alert
          type="info"
          className="px-base py-xs"
          description={
            <>
              <Typography.Text className="mb-xs">
                系统会根据通用平台资料的内容按平台要求组装平台铺货资料，如果组装的信息不满足要求或者信息缺失则会生成失败，已经完善了铺货资料的的商品将不会重复生成。
              </Typography.Text>
            </>
          }
        />
        <Flex gap={20} className="my-[10px]">
          <Typography.Text>
            生成成功：
            <Typography.Text className="text-success">
              {detailData.successCount}
            </Typography.Text>
          </Typography.Text>
          <Typography.Text>
            生成失败：
            <Typography.Text className="text-error">
              {detailData.failCount}
            </Typography.Text>
          </Typography.Text>
        </Flex>
        <Table
          resizableHeader
          rowKey="id"
          scroll={{ y: 400 }}
          id="id"
          pagination={false}
          columns={[
            {
              title: '序号',
              key: 'index',
              render: (_, record, index) => index + 1,
            },
            {
              title: '商品编码',
              key: 'platformDistributionSpuNo',
            },
            {
              title: '资料名称',
              key: 'platformDistributionSpuName',
            },
            {
              title: '失败原因',
              key: 'reason',
            },
            {
              title: '操作',
              width: ColumnWidth.Action,
              key: 'action',
              fixed: 'right',

              render: (_, record) => {
                return (
                  <TypographyV2.Link
                    onClick={() => {
                      openTab(routerMap.goodsStoreInfoEdit.route, {
                        search: {
                          id: record.platformDistributionSpuId,
                        },
                        tabSearch: {
                          activeType: platformType,
                        },
                      });
                    }}
                  >
                    编辑平台铺货资料
                  </TypographyV2.Link>
                );
              },
            },
          ]}
          dataSource={detailData.failList}
        />
      </Modal>
    </Fragment>
  );
};

export default GenerateStockMaterial;
