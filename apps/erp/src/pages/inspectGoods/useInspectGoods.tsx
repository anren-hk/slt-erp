import { Form, Modal, msgError, msgSuccess, type InputRef } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import {
  omsDeliverConfigAutoShipAfterInspect,
  omsDeliverConfigAutoShipAfterInspectUpdate,
  omsSaleOrderInspectMatchOrder,
  omsSaleOrderInspectPass,
} from '@slt/services';
import { PLACEHOLDER, PromptToneEnum, defaultGoodsImgUrl } from '@slt/utils';
import { sum } from 'lodash-es';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  INSPECT_GOODS_AUDIO_ID,
  InspectStatus,
  initInputDisabled,
  statusColorClass,
} from './data';
import type {
  InspectGoodsFormValues,
  InspectOrderDTO,
  ScanGoodsDTO,
} from './types';
import { usePromptSounds } from '@/hooks/bizHooks/usePromptSounds';

export const useInspectGoods = () => {
  const [form] = Form.useForm<InspectGoodsFormValues>();
  const logisticsNoInputRef = useRef<InputRef>(null);
  const skuCodeInputRef = useRef<InputRef>(null);

  const [confExpand, setConfExpand] = useState(true); // 验货设置展开收起
  const [status, setStatus] = useState<InspectStatus>(InspectStatus['未开始']); // 验货状态
  const [failReason, setFailReason] = useState(''); // 订单验货失败/商品扫描失败原因
  const [inputDisabled, setInputDisabled] = useState(initInputDisabled); // 验货流程输入框禁用态
  const [scanGoodsInfo, setScanGoodsInfo] = useState<ScanGoodsDTO>(); // 扫描商品信息
  const [inspectOrderInfo, setInspectOrderInfo] = useState<InspectOrderDTO>(); // 验货订单信息
  const [inspectedOrderNum, setInspectedOrderNum] = useState(0); // 已验货的订单数量

  const { skuList = [], totalNum: totalGoodsNum = 0 } = inspectOrderInfo || {};

  /** 当前订单已验货的商品数量 */
  const inspectedGoodsNum = useMemo(
    () => (skuList.length ? sum(skuList.map((r) => r.inspectedNum || 0)) : 0),
    [skuList],
  );
  /** 订单所有商品已验货完成 */
  const allGoodsInspected = useMemo(
    () => totalGoodsNum && inspectedGoodsNum === totalGoodsNum,
    [inspectedGoodsNum, totalGoodsNum],
  );
  /**  */
  const inspectStatusText = useMemo(() => {
    switch (status) {
      case InspectStatus['失败']:
        return '失败';
      case InspectStatus['未开始']:
        return PLACEHOLDER;
      case InspectStatus['验货中']:
        return `${inspectedGoodsNum}/${totalGoodsNum}`;
      case InspectStatus['已完成']:
        return '通过';
    }
  }, [inspectedGoodsNum, status, totalGoodsNum]);
  /**  */
  const colorClassName = useMemo(() => statusColorClass[status], [status]);

  const { mutate: queryAutoShipConfAsync } = useMutation(
    omsDeliverConfigAutoShipAfterInspect,
  );
  const { mutate: setAutoShipConfAsync } = useMutation(
    omsDeliverConfigAutoShipAfterInspectUpdate,
  );
  const { mutate: queryMatchOrderAsync, isMutating: matchLoading } =
    useMutation(omsSaleOrderInspectMatchOrder);
  const { mutate: orderInspectPassAsync, isMutating: passLoading } =
    useMutation(omsSaleOrderInspectPass);

  const { audioRef, onAudioPlayEnded, onPlayPromptSound } = usePromptSounds({
    audioId: INSPECT_GOODS_AUDIO_ID,
  });

  // 点击[发货流程]的重置，清空所有验货信息信息
  const handleResetInfo = useCallback(() => {
    form.resetFields(['logisticsNo', 'skuCode']);
    setStatus(InspectStatus['未开始']);
    setInputDisabled(initInputDisabled);
    setInspectOrderInfo(undefined);
    setScanGoodsInfo(undefined);
    setFailReason('');
    setTimeout(() => {
      logisticsNoInputRef.current?.focus();
    }, 100);
  }, [form]);

  // 点击[验货设置]的重置
  const handleResetInspectedOrderNum = useCallback(() => {
    if (!inspectedOrderNum) {
      return;
    }

    Modal.confirm({
      title: '提示',
      content: '确定要重置已验货包裹数吗？',
      onOk: () => {
        setInspectedOrderNum(0);
      },
    });
  }, [inspectedOrderNum]);

  // 修改验货后自动发货配置
  const handleUpdateAutoDelivery = useCallback(
    async (checked: boolean) => {
      const res = await setAutoShipConfAsync({ autoShipAfterInspect: checked });
      if (res.success) {
        msgSuccess('修改成功');
      }
    },
    [setAutoShipConfAsync],
  );

  // 根据物流单号查询订单
  const handleLogisticsNoInputPressEnter = useCallback(async () => {
    const { logisticsNo: value } = form.getFieldsValue();
    if (!value) {
      return;
    }

    const res = await queryMatchOrderAsync({ logisticsNo: value.trim() });
    if (res.success && res.data) {
      const { skuList = [] } = res.data;
      setInspectOrderInfo({
        ...res.data,
        skuList: skuList.map((r) => ({
          ...r,
          inspectedGoodsNum: 0,
          skuImgUlr: r.skuImgUlr || defaultGoodsImgUrl,
        })),
      });
      setStatus(InspectStatus['验货中']);
      setInputDisabled({ logisticsNo: true, skuCode: false });
      setFailReason('');
      setTimeout(() => {
        skuCodeInputRef.current?.focus();
      }, 100);
    } else {
      // 订单已验货/无需验货，重置物流单号输入框
      setStatus(InspectStatus['失败']);
      setFailReason(res.message || '验货失败');
      onPlayPromptSound(PromptToneEnum['失败']);
      form.resetFields(['logisticsNo']);
      setTimeout(() => {
        logisticsNoInputRef.current?.focus();
      }, 100);
    }
  }, [form, onPlayPromptSound, queryMatchOrderAsync]);

  // 扫描/输入商品规格编码匹配商品
  const handleSkuCodeInputPressEnter = useCallback(() => {
    const { skuCode: value } = form.getFieldsValue();
    const scanSkuCode = value?.trim();
    if (!scanSkuCode) {
      return;
    }

    const { skuList = [] } = inspectOrderInfo || {};
    if (!skuList.length) {
      return;
    }

    const matchedGoods = skuList.find((r) => r.skuNo === scanSkuCode);
    if (matchedGoods) {
      if (matchedGoods.number === matchedGoods.inspectedNum) {
        setFailReason('当前商品已验货完成');
        onPlayPromptSound(PromptToneEnum['失败']);
      } else {
        // 验货商品数量+1
        const newSkuList = skuList.map((o) => {
          const { inspectedNum: num = 0, ...rest } = o;
          return {
            ...rest,
            inspectedNum: num + Number(o.skuNo === scanSkuCode),
          };
        });

        setInspectOrderInfo({ ...inspectOrderInfo, skuList: newSkuList });
        setScanGoodsInfo(matchedGoods);
        setFailReason('');
        onPlayPromptSound(PromptToneEnum['扫描商品']);
      }
    } else {
      setFailReason('订单中不包含此商品');
      onPlayPromptSound(PromptToneEnum['失败']);
    }

    form.resetFields(['skuCode']);
    setTimeout(() => {
      skuCodeInputRef.current?.focus();
    }, 100);
  }, [form, inspectOrderInfo, onPlayPromptSound]);

  // 展开/收起验货设置
  const handleExpandConfig = useCallback(() => {
    setConfExpand(!confExpand);
  }, [confExpand]);

  // 查询是否开启验货后自动发货
  const handleGetAutoShipConfig = useCallback(async () => {
    const { success, data } = await queryAutoShipConfAsync();
    if (success) {
      form.setFieldsValue({
        autoDelivery: !!data,
      });
    }
  }, [form, queryAutoShipConfAsync]);

  useEffect(() => {
    logisticsNoInputRef.current?.focus();
    handleGetAutoShipConfig();
  }, [handleGetAutoShipConfig]);

  // 订单验货通过
  const handleOrderInspectPass = useCallback(async () => {
    if (!inspectOrderInfo?.saleOrderId) {
      return;
    }

    const res = await orderInspectPassAsync({
      saleOrderId: inspectOrderInfo.saleOrderId,
    });
    if (res.success) {
      setFailReason('');
      setStatus(InspectStatus['已完成']);
      setInspectedOrderNum((prev) => prev + 1);
      const { promptTone } = form.getFieldsValue();
      if (promptTone) {
        onPlayPromptSound(promptTone);
      }

      form.resetFields(['logisticsNo', 'skuCode']);
      setInputDisabled(initInputDisabled);
      setTimeout(() => {
        logisticsNoInputRef.current?.focus();
      }, 100);
    } else {
      setStatus(InspectStatus['失败']);
      setFailReason(res.message || '验货失败');
    }
  }, [
    form,
    inspectOrderInfo?.saleOrderId,
    orderInspectPassAsync,
    onPlayPromptSound,
  ]);

  useEffect(() => {
    if (allGoodsInspected && status === InspectStatus['验货中']) {
      // 所有商品均验货完成，订单验货通过
      handleOrderInspectPass();
    }
  }, [allGoodsInspected, status, handleOrderInspectPass]);

  return {
    form,
    confExpand,
    inspectedOrderNum,
    inspectOrderInfo,
    colorClassName,
    inputDisabled,
    logisticsNoInputRef,
    skuCodeInputRef,
    scanGoodsInfo,
    matchLoading,
    inspectStatusText,
    passLoading,
    audioRef,
    failReason,
    onAudioPlayEnded,
    handleExpandConfig,
    handleLogisticsNoInputPressEnter,
    handleResetInfo,
    handleSkuCodeInputPressEnter,
    handleResetInspectedOrderNum,
    handleUpdateAutoDelivery,
  };
};
