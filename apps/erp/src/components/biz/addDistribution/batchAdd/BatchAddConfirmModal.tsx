import {
  GoodsImage,
  message,
  Modal,
  Table,
  Tabs,
  type TableColumnType,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type {
  BmsMarketGoodsCandidatePoolCheckDTO,
  BmsMarketGoodsCandidatePoolCheckListVO,
} from '@slt/services';
import {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useMemo,
  useState,
} from 'react';

type Props = {
  onOk: (marketGoodsSpuIds: Array<string>) => void | Promise<void>;
};

export enum ConfirmTab {
  '不可分销商品' = '1',
  '可分销商品' = '2',
}

export type BatchAddConfirmModalRef = {
  showModal: (data: BmsMarketGoodsCandidatePoolCheckDTO) => void;
};

/**
 * @description 批量加分销提示
 * @author anye
 * @date 2025-01-10
 */
export const BatchAddConfirmModal = forwardRef<BatchAddConfirmModalRef, Props>(
  (props, ref) => {
    const { onOk } = props;

    const [modalOpen, setModalOpen] = useState(false);
    const [activeTabKey, setActiveTabKey] = useState<string>();
    const [preCheckData, setPreCheckData] =
      useState<BmsMarketGoodsCandidatePoolCheckDTO>();
    const [confirmLoading, setConfirmLoading] = useState(false);

    const dataSource =
      useMemo((): Array<BmsMarketGoodsCandidatePoolCheckListVO> => {
        switch (activeTabKey) {
          case ConfirmTab['不可分销商品']:
            return preCheckData?.failList || [];
          case ConfirmTab['可分销商品']:
            return preCheckData?.successList || [];
          default:
            return [];
        }
      }, [activeTabKey, preCheckData?.failList, preCheckData?.successList]);

    const showModal = useCallback(
      (data: BmsMarketGoodsCandidatePoolCheckDTO) => {
        setModalOpen(true);
        setActiveTabKey(ConfirmTab['不可分销商品']);
        setPreCheckData(data);
      },
      [],
    );

    const closeModal = useCallback(() => {
      setModalOpen(false);
      setPreCheckData(undefined);
    }, []);

    const tableColumns: Array<TableColumnType<CommonRecord>> = useMemo(() => {
      /** 无法加分销的columns */
      const falseItems: Array<TableColumnType<CommonRecord>> = [
        { title: '无法加分销原因', key: 'failReason', width: 'action' },
      ];

      return [
        {
          title: '序号',
          key: 'index',
          width: 60,
          fixed: 'left',
          render: (_value, _record, index) => index + 1,
        },
        {
          title: '主图',
          key: 'mainFirstImg',
          width: 'number',
          render: (url) => {
            return <GoodsImage size="small" src={url} />;
          },
        },
        {
          title: '商品名称',
          key: 'platformDistributionSpuName',
          width: 'middleTime',
        },
        {
          title: '供应商',
          key: 'supplierName',
          width: 'middleTime',
        },
        ...(activeTabKey === ConfirmTab['不可分销商品'] ? falseItems : []),
      ];
    }, [activeTabKey]);

    const onModalOk = useCallback(async () => {
      if (!preCheckData?.successList.length) {
        message.warning('当前所选商品均不可分销，请重新选择商品');
        return;
      }

      const ids = preCheckData?.successList.map((r) => r.marketGoodsSpuId);

      setConfirmLoading(true);
      await onOk(ids);
      setConfirmLoading(false);

      closeModal();
    }, [closeModal, onOk, preCheckData?.successList]);

    useImperativeHandle(ref, () => ({ showModal }));

    return (
      <Modal
        open={modalOpen}
        title="加分销提示"
        type="edit"
        size="l"
        maskArea="body"
        destroyOnClose
        confirmLoading={confirmLoading}
        okText="只加入可分销商品"
        onCancel={closeModal}
        onOk={onModalOk}
      >
        <Tabs
          items={[
            {
              label: `不可分销商品 (${preCheckData?.failList.length || 0})`,
              key: ConfirmTab['不可分销商品'],
            },
            {
              label: `可分销商品 (${preCheckData?.successList.length || 0})`,
              key: ConfirmTab['可分销商品'],
            },
          ]}
          activeKey={activeTabKey}
          onChange={setActiveTabKey}
        />

        <Table
          id="1736492864"
          dataSource={dataSource}
          columns={tableColumns}
          scroll={{ y: '450px' }}
          pagination={false}
          size="small"
        />
      </Modal>
    );
  },
);
