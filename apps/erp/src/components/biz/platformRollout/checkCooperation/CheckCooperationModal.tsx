import {
  GoodsImage,
  message,
  Modal,
  Table,
  Tabs,
  type ModalProps,
  type TableColumnType,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type {
  BasicPlatformRolloutAuthCheckDTO,
  BasicPlatformRolloutAuthCheckResult,
} from '@slt/services';
import {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useMemo,
  useState,
} from 'react';
import { RolloutConfirmTab } from '../rolloutConfirm/constants';

type Props = {
  maskArea: ModalProps['maskArea'];
  onOk: (spuIds: Array<string>) => void | Promise<void>;
};

export type CheckCooperationModalRef = {
  showModal: (data: BasicPlatformRolloutAuthCheckDTO) => void;
};

/**
 * @description 铺货提示
 * @author anye
 * @date 2025-01-10
 */
export const CheckCooperationModal = forwardRef<
  CheckCooperationModalRef,
  Props
>((props, ref) => {
  const { maskArea, onOk } = props;

  const [modalOpen, setModalOpen] = useState(false);
  const [activeTabKey, setActiveTabKey] = useState<string>();
  const [preCheckData, setPreCheckData] =
    useState<Array<BasicPlatformRolloutAuthCheckResult>>();

  const successList = useMemo(() => {
    return preCheckData?.filter((r) => !!r.valid) ?? [];
  }, [preCheckData]);

  const failList = useMemo(() => {
    return preCheckData?.filter((r) => !r.valid) ?? [];
  }, [preCheckData]);

  const dataSource = useMemo((): Array<BasicPlatformRolloutAuthCheckResult> => {
    switch (activeTabKey) {
      case RolloutConfirmTab['不可铺货商品']:
        return failList;
      case RolloutConfirmTab['可铺货商品']:
        return successList;
      default:
        return [];
    }
  }, [activeTabKey, failList, successList]);

  const showModal = useCallback((data: BasicPlatformRolloutAuthCheckDTO) => {
    setModalOpen(true);
    setActiveTabKey(RolloutConfirmTab['不可铺货商品']);
    const results = Object.values(data?.checkResult ?? {});
    setPreCheckData(results);
  }, []);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    setPreCheckData(undefined);
  }, []);

  const tableColumns: Array<TableColumnType<CommonRecord>> = useMemo(() => {
    /** 无法铺货的columns */
    const falseItems: Array<TableColumnType<CommonRecord>> = [
      { title: '无法铺货原因', key: 'reason', width: 'action' },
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
        key: 'url',
        width: 'number',
        render: (url) => {
          return <GoodsImage size="small" src={url} />;
        },
      },
      {
        title: '商品名称',
        key: 'platformDistributionName',
        width: 'middleTime',
      },
      {
        title: '供应商',
        key: 'supplierName',
        width: 'middleTime',
      },
      ...(activeTabKey === RolloutConfirmTab['不可铺货商品'] ? falseItems : []),
    ];
  }, [activeTabKey]);

  const onModalOk = useCallback(() => {
    if (!successList.length) {
      message.warning('当前所选商品均无法铺货，请重新选择商品');
      return;
    }

    const ids = preCheckData?.map((r) => r.platformDistributionId);
    onOk(ids ?? []);
  }, [onOk, preCheckData, successList.length]);

  useImperativeHandle(ref, () => ({ showModal }));

  return (
    <Modal
      open={modalOpen}
      title="铺货提示"
      type="edit"
      size="l"
      maskArea={maskArea}
      destroyOnClose
      okText="只铺可铺货商品"
      onCancel={closeModal}
      onOk={onModalOk}
    >
      <Tabs
        items={[
          {
            label: `不可铺货商品 (${failList.length || 0})`,
            key: RolloutConfirmTab['不可铺货商品'],
          },
          {
            label: `可铺货商品 (${successList.length || 0})`,
            key: RolloutConfirmTab['可铺货商品'],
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
});
