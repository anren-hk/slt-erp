import { message, msgInfo } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { useMutation, useQuery } from '@slt/net-query';
import {
  basicPlatformRolloutAuthCheck,
  basicPlatformRolloutGoodsRecordQuery,
  basicPlatformRolloutPreCheck,
  basicPlatformRolloutSupportTypes,
  type BasicPlatformRolloutSupportTypesVO,
  type QueryShopListDTO,
} from '@slt/services';
import { defaultEmptySelectMessage, PlatformTypeEnum } from '@slt/utils';
import {
  forwardRef,
  Fragment,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  CheckCooperationModal,
  type CheckCooperationModalRef,
} from './checkCooperation/CheckCooperationModal';
import {
  PlatformRolloutModalContextProvider,
  type PlatformRolloutModalContext,
} from './contexts';
import { ExecuteRolloutModal } from './executeRollout/ExecuteRolloutModal';
import type { ExecuteRolloutModalRef } from './executeRollout/types';
import { RolloutConfirmModal } from './rolloutConfirm/RolloutConfirmModal';
import type { RolloutConfirmModalRef } from './rolloutConfirm/types';
import { RolloutSettingsModal } from './rolloutSettings/RolloutSettingsModal';
import type { RolloutSettingsModalRef } from './rolloutSettings/types';
import {
  SelectPlatformModal,
  type SelectPlatformModalRef,
} from './selectPlatform/SelectPlatformModal';
import type {
  ConfirmUpdateProduct,
  EditPriceSource,
  PlatformRolloutProps,
  PlatformRolloutRef,
  UpdateRolloutRecordedList,
} from './types';
import { DuplicateProducts } from './selectPlatform/constants';
import ConfirmUpdateStoreProducts, {
  type ConfirmUpdateStoreProductsRef,
} from './ConfirmUpdateStoreProducts';

import { isNil } from 'lodash-es';
import type { InventoryAndPriceDataItem } from './rolloutSettings/PriceAndInventoryModal';
import { UpdateRolloutSettingsModal } from './rolloutSettings/UpdateRolloutSettingsModal';

/**更新铺货支持的平台 */
const updateRolloutSupportedPlatforms = [
  PlatformTypeEnum.淘宝,
  PlatformTypeEnum.天猫,
  PlatformTypeEnum.京东,
  PlatformTypeEnum.抖音,
  PlatformTypeEnum.快手,
  PlatformTypeEnum.拼多多,
  PlatformTypeEnum.有赞,
  PlatformTypeEnum.视频号小店,
  PlatformTypeEnum.小红书,
];

/**
 * @description 铺货至店铺
 * @author anye
 * @date 2025-01-09
 */
export const PlatformRollout = forwardRef<
  PlatformRolloutRef,
  PlatformRolloutProps
>((props, ref) => {
  const {
    maskArea,
    rolloutWay,
    authCheck = false,
    preCheckKey,
    onRolloutStart,
  } = props;
  const confirmUpdateStoreProductsRef =
    useRef<ConfirmUpdateStoreProductsRef>(null);
  const [targetIds, setTargetIds] = useState<Array<string>>([]);
  const [validTargetIds, setValidTargetIds] = useState<Array<string>>([]);
  const [selectedPlatform, setSelectedPlatform] =
    useState<BasicPlatformRolloutSupportTypesVO>();
  const [selectedShops, setSelectedShops] = useState<Array<QueryShopListDTO>>(
    [],
  );

  const [confirmUpdateProduct, setConfirmUpdateProduct] = useState<
    ConfirmUpdateProduct[]
  >([]);

  const [duplicateProductsValue, setDuplicateProductsValue] = useState<
    number | string
  >(DuplicateProducts['跳过重复商品']);

  const [isUpdateRollout, setIsUpdateRollout] = useState(false);

  /**除通用铺货资料，铺货提示框里不可铺货商品修改价格时保存的数据 */
  const [editPriceSource, setEditPriceSource] = useState<EditPriceSource>({});

  /**更新铺货时，successList里recordedList(确认更新的店铺商品数据) */
  const [updateRolloutRecordedList, setUpdateRolloutRecordedList] = useState<
    UpdateRolloutRecordedList[]
  >([]);

  useEffect(() => {
    return () => {
      setIsUpdateRollout(false);
    };
  }, []);

  const checkCooperationModalRef = useRef<CheckCooperationModalRef>(null);
  const selectPlatformModalRef = useRef<SelectPlatformModalRef>(null);
  const rolloutConfirmModalRef = useRef<RolloutConfirmModalRef>(null);
  const rolloutSettingsModalRef = useRef<RolloutSettingsModalRef>(null);
  const executeRolloutModalRef = useRef<ExecuteRolloutModalRef>(null);
  const updateRolloutSettingsModalRef = useRef<RolloutSettingsModalRef>(null);

  const { data: supportedPlatforms } = useQuery(
    basicPlatformRolloutSupportTypes(),
  );

  const supportedPlatformsList = useMemo(() => {
    return isUpdateRollout
      ? supportedPlatforms?.filter((item) =>
          updateRolloutSupportedPlatforms.includes(Number(item.key)),
        )
      : supportedPlatforms;
  }, [isUpdateRollout, supportedPlatforms]);

  const { mutate: mutateRolloutPreCheck } = useMutation(
    basicPlatformRolloutPreCheck,
  );

  const { mutate: mutateRolloutAuthCheck } = useMutation(
    basicPlatformRolloutAuthCheck,
  );

  const checkCooperativeStatus = useCallback(
    async (spuIds: Array<string>) => {
      const { data } = await mutateRolloutAuthCheck({
        platformDistributionSpuIds: spuIds,
      });

      const results = Object.values(data?.checkResult ?? {});
      const failCount = results.filter((r) => !r.valid).length;
      if (data && failCount) {
        checkCooperationModalRef.current?.showModal(data);
      } else {
        setTargetIds(spuIds);
        setValidTargetIds(spuIds);
        selectPlatformModalRef.current?.showModal();
      }
    },
    [mutateRolloutAuthCheck],
  );

  const beginRollout = useCallback<PlatformRolloutRef['begin']>(
    async (p) => {
      if (!p.targetIds.length) {
        message.info(defaultEmptySelectMessage);
        return;
      }

      if (p.platform) {
        const preSelectedPlatform = supportedPlatformsList?.find(
          (r) => Number(r.key) === p.platform,
        );
        setSelectedPlatform(preSelectedPlatform);
      } else if (supportedPlatformsList?.length) {
        setSelectedPlatform(supportedPlatformsList[0]);
      }

      if (authCheck) {
        checkCooperativeStatus(p.targetIds);
      } else {
        setTargetIds(p.targetIds);
        setValidTargetIds(p.targetIds);

        if (!p.isUpdateRollout) {
          selectPlatformModalRef.current?.showModal();
        } else {
          //更新铺货
          const { data } = await mutateRolloutPreCheck({
            rolloutWay,

            targetIds: p.targetIds,

            optType: 2,
          });

          const { failList, successList } = data ?? {};
          if (failList?.length) {
            rolloutConfirmModalRef.current?.showModal(data);
          } else {
            setUpdateRolloutRecordedList(() => {
              return successList?.flatMap((item) => {
                const { recordedList, ...itemWithoutRecordedList } = item;

                return recordedList.map((record) => ({
                  ...record,
                  ...itemWithoutRecordedList,
                }));
              });
            });
            confirmUpdateStoreProductsRef.current?.showModal();
          }
        }
      }

      if (!isNil(p.isUpdateRollout)) {
        setIsUpdateRollout(p.isUpdateRollout);
      } else {
        setIsUpdateRollout(false);
      }
    },
    [
      authCheck,
      checkCooperativeStatus,
      mutateRolloutPreCheck,
      rolloutWay,
      supportedPlatformsList,
    ],
  );

  const contextValue = useMemo((): PlatformRolloutModalContext => {
    return {
      validTargetIds,
      setValidTargetIds,
      targetIds,
      supportedPlatforms: supportedPlatformsList,
      selectedPlatform,
      setSelectedPlatform,
      selectedShops,
      setSelectedShops,
      isUpdateRollout,
      duplicateProductsValue,
      setDuplicateProductsValue,
      confirmUpdateProduct,
      setConfirmUpdateProduct,
      editPriceSource,
      setEditPriceSource,
      updateRolloutRecordedList,
      setUpdateRolloutRecordedList,
    };
  }, [
    validTargetIds,
    targetIds,
    supportedPlatformsList,
    selectedPlatform,
    selectedShops,
    isUpdateRollout,
    duplicateProductsValue,
    confirmUpdateProduct,
    editPriceSource,
    updateRolloutRecordedList,
  ]);

  const onCheckCooperationOk = useCallback((spuIds: Array<string>) => {
    setTargetIds(spuIds);
    setValidTargetIds(spuIds);
    selectPlatformModalRef.current?.showModal();
  }, []);

  /** 可铺货商品确认完毕 */
  const onRolloutConfirmOk = useCallback(() => {
    rolloutConfirmModalRef.current?.closeModal(false);
    if (isUpdateRollout) {
      confirmUpdateStoreProductsRef.current?.showModal();
      return;
    }

    rolloutSettingsModalRef.current?.showModal();
  }, [isUpdateRollout]);

  /** 店铺选择完毕 */
  const onSelectPlatformOk = useCallback(async () => {
    if (!selectedPlatform) {
      message.error('参数错误');
      return;
    }

    const shopIds = selectedShops.map((r) => r.id);

    const { data } = await mutateRolloutPreCheck({
      rolloutWay,
      platformType: Number(selectedPlatform.key),
      targetIds: targetIds,
      shopIds,
      optType: 1,
    });

    if (data) {
      const { failList } = data;

      if (failList.length) {
        rolloutConfirmModalRef.current?.showModal(data);
      } else {
        if (isUpdateRollout) {
          confirmUpdateStoreProductsRef.current?.showModal();
          return;
        }

        rolloutConfirmModalRef.current?.closeModal();
        rolloutSettingsModalRef.current?.showModal();
      }
    }
  }, [
    selectedPlatform,
    selectedShops,
    mutateRolloutPreCheck,
    rolloutWay,
    targetIds,
    isUpdateRollout,
  ]);

  /** 开始铺货 */
  const onRolloutSettingsOk = useCallback(
    (values: CommonRecord) => {
      updateRolloutSettingsModalRef.current?.closeModal();
      rolloutSettingsModalRef.current?.closeModal();
      selectPlatformModalRef.current?.closeModal();
      executeRolloutModalRef.current?.begin(values);

      onRolloutStart?.();
    },
    [onRolloutStart],
  );

  useImperativeHandle(ref, () => ({ begin: beginRollout }));

  return (
    <PlatformRolloutModalContextProvider value={contextValue}>
      <Fragment>
        <CheckCooperationModal
          ref={checkCooperationModalRef}
          maskArea={maskArea}
          onOk={onCheckCooperationOk}
        />

        <SelectPlatformModal
          ref={selectPlatformModalRef}
          maskArea={maskArea}
          onOk={onSelectPlatformOk}
        />

        <RolloutConfirmModal
          ref={rolloutConfirmModalRef}
          maskArea={maskArea}
          preCheckKey={preCheckKey}
          onOk={onRolloutConfirmOk}
          rolloutWay={rolloutWay}
          targetIds={targetIds}
          rolloutPreCheck={onSelectPlatformOk}
        />

        <RolloutSettingsModal
          ref={rolloutSettingsModalRef}
          maskArea={maskArea}
          rolloutWay={rolloutWay}
          targetIds={targetIds}
          onOk={onRolloutSettingsOk}
        />

        <ExecuteRolloutModal
          ref={executeRolloutModalRef}
          maskArea={maskArea}
          rolloutWay={rolloutWay}
        />

        <ConfirmUpdateStoreProducts
          rolloutWay={rolloutWay}
          targetIds={targetIds}
          ref={confirmUpdateStoreProductsRef}
          rolloutSettingsModalRef={rolloutSettingsModalRef}
          updateRolloutSettingsModalRef={updateRolloutSettingsModalRef}
        />
        <UpdateRolloutSettingsModal
          ref={updateRolloutSettingsModalRef}
          maskArea={maskArea}
          rolloutWay={rolloutWay}
          targetIds={targetIds}
          confirmUpdateStoreProductsRef={confirmUpdateStoreProductsRef}
          onOk={onRolloutSettingsOk}
        />
      </Fragment>
    </PlatformRolloutModalContextProvider>
  );
});
