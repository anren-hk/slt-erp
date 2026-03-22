import {
  Button,
  Condition,
  Flex,
  message,
  Modal,
  Table,
  Tabs,
  type ModalProps,
} from '@slt/base-ui';
import {
  PlatformRolloutWayEnum,
  type BasicPlatformRolloutPreCheckDTO,
  type BasicPlatformRolloutPreCheckListVO,
} from '@slt/services';
import { isNil } from 'lodash-es';
import {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useMemo,
  useState,
} from 'react';
import { usePlatformRolloutModalContext } from '../contexts';
import type { PlatformRolloutProps } from '../types';
import { getTableColumns } from './columns';
import { RolloutConfirmTab, UpdateRolloutConfirmTab } from './constants';
import styles from './styles.module.less';
import type { RolloutConfirmModalRef } from './types';
import { useOpenTab } from '@/hooks/useOpenTab';

type Props = {
  maskArea: ModalProps['maskArea'];
  preCheckKey: PlatformRolloutProps['preCheckKey'];
  onOk: () => void | Promise<void>;
  rolloutPreCheck: () => Promise<void>;
};

/**
 * @description 铺货提示
 * @author anye
 * @date 2025-01-10
 */
export const RolloutConfirmModal = forwardRef<RolloutConfirmModalRef, Props>(
  (props, ref) => {
    const {
      maskArea,
      preCheckKey = 'platformDistributionId',
      onOk,
      rolloutPreCheck,
      rolloutWay,
      targetIds,
    } = props;
    const { openTab } = useOpenTab();
    const [modalOpen, setModalOpen] = useState(false);
    const [activeTabKey, setActiveTabKey] = useState<string>();
    const [preCheckData, setPreCheckData] =
      useState<BasicPlatformRolloutPreCheckDTO>();

    const {
      setValidTargetIds,
      isUpdateRollout,
      selectedPlatform,
      setEditPriceSource,
      setUpdateRolloutRecordedList,
    } = usePlatformRolloutModalContext();

    const dataSource =
      useMemo((): Array<BasicPlatformRolloutPreCheckListVO> => {
        if (isUpdateRollout) {
          switch (activeTabKey) {
            case UpdateRolloutConfirmTab['不可更新商品']:
              return preCheckData?.failList || [];
            case UpdateRolloutConfirmTab['可更新商品']:
              return preCheckData?.successList || [];
            default:
              return [];
          }
        } else {
          switch (activeTabKey) {
            case RolloutConfirmTab['不可铺货商品']:
              return preCheckData?.failList || [];
            case RolloutConfirmTab['可铺货商品']:
              return preCheckData?.successList || [];
            default:
              return [];
          }
        }
      }, [
        activeTabKey,
        isUpdateRollout,
        preCheckData?.failList,
        preCheckData?.successList,
      ]);

    const isShowFailActionColumn = useMemo(() => {
      return (
        !isUpdateRollout &&
        activeTabKey === RolloutConfirmTab['不可铺货商品'] &&
        dataSource.some(
          (item) =>
            (rolloutWay === PlatformRolloutWayEnum['通用铺货资料'] &&
              item.reason === '铺货资料未完善') ||
            item.reason === '商品铺货售价不在供应商控价范围内',
        )
      );
    }, [activeTabKey, dataSource, isUpdateRollout, rolloutWay]);

    const showModal = useCallback(
      (data: BasicPlatformRolloutPreCheckDTO) => {
        setModalOpen(true);
        setActiveTabKey(
          isUpdateRollout
            ? UpdateRolloutConfirmTab['不可更新商品']
            : RolloutConfirmTab['不可铺货商品'],
        );
        setPreCheckData(data);
        setEditPriceSource({});
      },
      [isUpdateRollout],
    );

    const closeModal = useCallback(
      (isClearEditPriceSource = true) => {
        setModalOpen(false);
        setPreCheckData(undefined);
        isClearEditPriceSource && setEditPriceSource({});
      },
      [setEditPriceSource],
    );

    const tableColumns = useMemo(() => {
      return getTableColumns({
        activeTabKey,
        openTab,
        rolloutWay,
        targetIds,
        isShowFailActionColumn,
        selectedPlatform,
        preCheckData,
        setPreCheckData,
        setActiveTabKey,
        setEditPriceSource,
      });
    }, [
      activeTabKey,
      openTab,
      rolloutWay,
      targetIds,
      isShowFailActionColumn,
      selectedPlatform,
      preCheckData,
      setEditPriceSource,
    ]);

    const onModalOk = useCallback(() => {
      if (!preCheckData?.successList.length) {
        message.warning('当前所选商品均无法铺货，请重新选择商品');
        return;
      }

      if (!isUpdateRollout) {
        const ids = preCheckData?.successList
          .map((r) => r[preCheckKey])
          .filter((id) => !isNil(id));
        setValidTargetIds(ids);
      } else {
        //更新铺货

        setUpdateRolloutRecordedList(() => {
          return preCheckData.successList.flatMap((item) => {
            const { recordedList, ...itemWithoutRecordedList } = item;

            return recordedList.map((record) => ({
              ...record,
              ...itemWithoutRecordedList,
            }));
          });
        });
      }

      onOk();
    }, [
      isUpdateRollout,
      onOk,
      preCheckData,
      preCheckKey,
      setUpdateRolloutRecordedList,
      setValidTargetIds,
    ]);

    useImperativeHandle(ref, () => ({ showModal, closeModal }));

    return (
      <Modal
        className={styles.modalRoot}
        open={modalOpen}
        title="铺货提示"
        type="edit"
        size="l"
        maskArea={maskArea}
        destroyOnClose
        onCancel={closeModal}
        footer={() => {
          return (
            <Flex justify="end" gap={4}>
              <Button onClick={closeModal}>取消</Button>
              <Condition
                visible={
                  !isUpdateRollout
                    ? rolloutWay === PlatformRolloutWayEnum.通用铺货资料
                    : false
                }
              >
                <Button
                  onClick={async () => {
                    await rolloutPreCheck();
                  }}
                >
                  重新校验商品
                </Button>
              </Condition>

              <Button type="primary" onClick={onModalOk}>
                {isUpdateRollout ? '只铺可更新商品' : '只铺可铺货商品'}
              </Button>
            </Flex>
          );
        }}
      >
        <Tabs
          items={[
            {
              label: `${isUpdateRollout ? '不可更新商品' : '不可铺货商品'} (${preCheckData?.failList.length || 0})`,
              key: isUpdateRollout
                ? UpdateRolloutConfirmTab['不可更新商品']
                : RolloutConfirmTab['不可铺货商品'],
            },
            {
              label: `${isUpdateRollout ? '可更新商品' : '可铺货商品'} (${preCheckData?.successList.length || 0})`,
              key: isUpdateRollout
                ? UpdateRolloutConfirmTab['可更新商品']
                : RolloutConfirmTab['可铺货商品'],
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
