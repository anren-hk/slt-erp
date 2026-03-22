import { Button, Modal, Typography } from '@slt/base-ui';
import { Fragment, useCallback, useMemo } from 'react';
import { Step } from './constants';
import { ShopAuthorization } from './shopAuthorization/ShopAuthorization';
import { ShopInfo } from './shopInfo/ShopInfo';
import { ShopTitle } from './shopTitle/ShopTitle';
import type { AddShopModalProps } from './types';
import { useAddShopModal } from './useAddShopModal';
import { PlatformTypeEnum } from '@slt/utils';

export const AddShopModal = (props: AddShopModalProps) => {
  const {
    trigger,
    triggerButtonProps,
    isOfflineShop: isOfflineShopProps,
  } = props;

  const {
    authId,
    basicShopType,
    shopTypeList,
    selectedPlatformType,
    isOrderServicesAuth,
    shopTitleInfo,
    step,
    id,
    title,
    visible,
    form,
    autoDeliver,
    deliverPoint,
    onPlatformTypeChange,
    showModal,
    handleOk,
    handleCancel,
    handleReturn,
    handleOrderServices,
    supplyOrderDownloadStatus,
    deliveryBeforePayStatus,
  } = useAddShopModal(props);

  const triggerElement = useMemo(() => {
    if (trigger) {
      return trigger(showModal);
    }

    return id ? (
      <Typography.Link onClick={showModal} authId={authId}>
        编辑
      </Typography.Link>
    ) : (
      <Button onClick={showModal} {...triggerButtonProps} authId={authId}>
        新增{title}
      </Button>
    );
  }, [authId, id, showModal, title, trigger, triggerButtonProps]);

  const footer = useCallback(() => {
    return (
      <Fragment>
        <Button onClick={handleCancel}>取消</Button>
        {step === Step.ShopAuthorization && isOrderServicesAuth ? (
          <Button onClick={handleOrderServices}>去订购服务</Button>
        ) : null}
        {step === Step.ShopFormInfo && !id ? (
          <Button onClick={handleReturn}>上一步</Button>
        ) : null}
        <Button
          onClick={handleOk}
          type="primary"
          disabled={
            step === Step.ShopAuthorization ? !selectedPlatformType : false
          }
        >
          {step === Step.ShopAuthorization ? '下一步' : '确定'}
        </Button>
      </Fragment>
    );
  }, [
    handleReturn,
    handleCancel,
    handleOk,
    handleOrderServices,
    id,
    isOrderServicesAuth,
    selectedPlatformType,
    step,
  ]);

  const isOfflineShop = useMemo(() => {
    if (selectedPlatformType?.platformType) {
      return PlatformTypeEnum.线下 === selectedPlatformType?.platformType;
    }
    return isOfflineShopProps;
  }, [isOfflineShopProps, selectedPlatformType?.platformType]);

  return (
    <Fragment>
      {triggerElement}

      <Modal
        type="edit"
        size="l"
        title={`${id ? '编辑' : '新增'}${title}`}
        open={visible}
        okText={step === Step.ShopAuthorization ? '下一步' : '确定'}
        onCancel={handleCancel}
        footer={footer}
      >
        {step === Step.ShopAuthorization ? (
          <ShopAuthorization
            basicShopType={basicShopType}
            selectedPlatformType={selectedPlatformType}
            shopTypeList={shopTypeList}
            onPlatformTypeChange={onPlatformTypeChange}
          />
        ) : (
          <>
            {id ? <ShopTitle shopTitleInfo={shopTitleInfo} /> : null}
            <ShopInfo
              currentPlatformTypeValue={
                selectedPlatformType?.mappingPlatformTypeValue
              }
              basicShopType={basicShopType}
              form={form}
              autoDeliver={autoDeliver}
              isOfflineShop={isOfflineShop}
              deliverPoint={deliverPoint}
              supplyOrderDownloadStatus={supplyOrderDownloadStatus}
              deliveryBeforePayStatus={deliveryBeforePayStatus}
            />
          </>
        )}
      </Modal>
    </Fragment>
  );
};
