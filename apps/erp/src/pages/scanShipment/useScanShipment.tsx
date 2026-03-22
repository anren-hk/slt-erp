import { usePromptSounds } from '@/hooks/bizHooks/usePromptSounds';
import { Form, msgSuccess, type InputRef } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import {
  omsSaleOrderDeliveryScanHanding,
  type SaleOrderDeliveryScanDTO,
} from '@slt/services';
import { PromptToneEnum } from '@slt/utils';
import { useCallback, useEffect, useRef, useState } from 'react';
import { v4 as uuid } from 'uuid';

type FormValues = {
  logisticsNo?: string;
  promptSound?: PromptToneEnum;
};

/** 订单发货状态: undefined-未开始 true-发货成功 string-发货失败原因 */
type ShipmentStatus = undefined | true | string;

export const SCAN_SHIPMENT_AUDIO_ID = 'scan_shipment_prompt_audio';

export const useScanShipment = () => {
  const logisticsNoInputRef = useRef<InputRef>(null);
  const [form] = Form.useForm<FormValues>();

  const [confExpand, setConfExpand] = useState(true); // 发货设置展开收起
  const [dataSource, setDataSource] = useState<SaleOrderDeliveryScanDTO[]>([]); // 扫描发货成功订单数据
  const [shipmentStatus, setShipmentStatus] = useState<ShipmentStatus>(); // 订单发货状态

  const { mutate: shipmentAsync, isMutating: loading } = useMutation(
    omsSaleOrderDeliveryScanHanding,
  );

  const { audioRef, onAudioPlayEnded, onPlayPromptSound } = usePromptSounds({
    audioId: SCAN_SHIPMENT_AUDIO_ID,
  });

  const handlePromptSound = useCallback(() => {
    const { promptSound } = form.getFieldsValue();
    if (promptSound) {
      onPlayPromptSound(promptSound);
    }
  }, [form, onPlayPromptSound]);

  // 根据物流单号发货
  const handleShipment = useCallback(async () => {
    const { logisticsNo } = form.getFieldsValue();
    if (!logisticsNo || loading) {
      return;
    }

    const { success, data, message } = await shipmentAsync({ logisticsNo });
    if (success && data) {
      msgSuccess('发货成功');
      setShipmentStatus(true);
      setDataSource((prev) => [{ ...data }, ...prev]);
      handlePromptSound();
    } else {
      setShipmentStatus(message ?? '发货失败');
      onPlayPromptSound(PromptToneEnum['失败']);
    }

    form.resetFields(['logisticsNo']);
    logisticsNoInputRef.current?.focus();
  }, [form, loading, handlePromptSound, onPlayPromptSound, shipmentAsync]);

  // 展开/收起验货设置
  const handleExpandConfig = useCallback(() => {
    setConfExpand(!confExpand);
  }, [confExpand]);

  useEffect(() => {
    logisticsNoInputRef.current?.focus();
  }, []);

  return {
    form,
    confExpand,
    logisticsNoInputRef,
    loading,
    dataSource,
    audioRef,
    shipmentStatus,
    onAudioPlayEnded,
    handleExpandConfig,
    handleShipment,
  };
};
