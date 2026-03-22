import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Form, msgWarn, type InputRef } from '@slt/base-ui';
import { parseJSON, toNumber, type CommonRecord } from '@slt/base-utils';
import { useUserInfo } from '@/store/system';
import { useMutation } from '@slt/net-query';
import {
  omsPromptSoundGet,
  omsSaleOrderSettleWeighMatchOrder,
  omsSaleOrderSettleWeighPass,
  type OmsSaleOrderSettleWeighMatchOrderDTO,
  type OmsSaleOrderSettleWeighPassDTO,
  type OmsSaleOrderSettleWeighPassParams,
} from '@slt/services';
import { defaultPromptSound, defaultTipsInfo } from './constants';
import type { TipsInfoDTO } from './type';

export const useWeigh = () => {
  /**成功提示音-base64 */
  const [successSound, setSuccessSound] = useState<string | undefined>(
    undefined,
  );
  /**失败提示音-base64*/
  const [errorSound, setErrorSound] = useState<string | undefined>(undefined);
  /**左侧错误提示信息 */
  const [tipsInfo, setTipsInfo] = useState<TipsInfoDTO>(defaultTipsInfo);
  /**右侧称重校验通过订单信息列表 */
  const [weighPassList, setWeighPassList] = useState<
    OmsSaleOrderSettleWeighMatchOrderDTO[]
  >([]);
  /**重量误差超出允许范围信息 */
  const [weighDifferentInfo, setWeighDifferentInfo] = useState<
    OmsSaleOrderSettleWeighPassDTO | undefined
  >(undefined);
  const [visible, setVisible] = useState(false);
  const [weightInputVal, setWeightInputVal] = useState<string | undefined>(
    undefined,
  );
  const [logisticsInputVal, setLogisticsInputVal] = useState<
    string | undefined
  >(undefined);

  /**当前订单信息 */
  const currentOrderInfoRef = useRef<
    OmsSaleOrderSettleWeighMatchOrderDTO | undefined
  >(undefined);
  const weightInputRef = useRef<InputRef>(null);
  const logisticsInputRef = useRef<InputRef>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  const [form] = Form.useForm<any>();

  const { mutate: queryPromptSound } = useMutation(omsPromptSoundGet);
  const { mutate: queryOrderInfoByLogisticsNo } = useMutation(
    omsSaleOrderSettleWeighMatchOrder,
  );
  const { mutate: weighCheck, isMutating: isLoading } = useMutation(
    omsSaleOrderSettleWeighPass,
  );

  const userInfo = useUserInfo();

  const localStorageKey = useMemo(
    () => `weighSetting-${userInfo?.userId}`,
    [userInfo?.userId],
  );

  const onInputInit = useCallback(() => {
    setWeightInputVal(undefined);
    setLogisticsInputVal(undefined);
    setTimeout(() => {
      weightInputRef.current?.focus();
    });
  }, []);

  const onClearCurrentInfo = useCallback(() => {
    setVisible(false);
    setWeighDifferentInfo(undefined);
    currentOrderInfoRef.current = undefined;
  }, []);

  /**称重设置表单初始化 */
  const initFormValues = useCallback(() => {
    const obj =
      parseJSON(localStorage.getItem(localStorageKey), 'object') || {};
    form.setFieldsValue(obj);
  }, [form, localStorageKey]);

  /**提示音播放 */
  const handlePaly = useCallback((audioUrl?: string) => {
    if (audioUrl && audioRef.current) {
      const audioElement = audioRef.current;
      audioElement.src = `data:audio/mp3;base64,${audioUrl}`;
      audioElement?.play();
    }
  }, []);

  /**获取失败提示音-type=1 */
  const getErrorPromptSound = useCallback(async () => {
    const res = await queryPromptSound({ type: 1 });
    if (res.success && res.data) {
      setErrorSound(res.data);
    }
  }, [queryPromptSound]);

  /**获取成功提示音 */
  const getSuccessPromptSound = useCallback(
    async (type: number) => {
      if (type) {
        const res = await queryPromptSound({ type });
        if (res.success && res.data) {
          setSuccessSound(res.data);
        }
      }
    },
    [queryPromptSound],
  );

  /**获取当前设置的成功提示音 */
  const getCurrentSuccessPromptSound = useCallback(() => {
    const { promptSound = defaultPromptSound } =
      parseJSON<{ promptSound: number }>(
        localStorage.getItem(localStorageKey),
        'object',
      ) || {};
    getSuccessPromptSound(promptSound);
  }, [getSuccessPromptSound, localStorageKey]);

  useEffect(() => {
    initFormValues();
    onInputInit();
    getCurrentSuccessPromptSound();
    getErrorPromptSound();
  }, [
    getCurrentSuccessPromptSound,
    getErrorPromptSound,
    getSuccessPromptSound,
    onInputInit,
    initFormValues,
  ]);

  /**称重校验 */
  const handleWeighCheck = useCallback(
    async (values: OmsSaleOrderSettleWeighPassParams) => {
      const { isEnter, userInfo } = form.getFieldsValue() || {};
      const params = {
        ...values,
        userId: isEnter && userInfo ? userInfo.value : undefined,
      };

      const res = await weighCheck(params);
      if (res.success && res.data) {
        const { checkPass = true } = res.data;
        if (checkPass) {
          /**称重校验通过 */
          if (currentOrderInfoRef.current) {
            setWeighPassList([
              { ...currentOrderInfoRef.current, weighWeight: weightInputVal },
              ...weighPassList,
            ]);
          }

          setTipsInfo({
            text: '成功',
            theme: 'success',
          });
          handlePaly(successSound);
          onInputInit();
          onClearCurrentInfo();
        } else {
          /**重量误差超出允许范围*/
          setVisible(true);
          setWeighDifferentInfo(res.data);
          logisticsInputRef.current?.blur();
        }
      } else {
        setTipsInfo({
          text: res.message && res.message !== 'success' ? res.message : '错误',
          theme: 'error',
        });
        handlePaly(errorSound);
        onInputInit();
        onClearCurrentInfo();
      }
    },
    [
      errorSound,
      form,
      onInputInit,
      handlePaly,
      onClearCurrentInfo,
      successSound,
      weighCheck,
      weighPassList,
      weightInputVal,
    ],
  );

  /**通过物流单号查询订单信息 */
  const getOrderInfoByLogisticsNo = useCallback(
    async (logisticsNo: string) => {
      const res = await queryOrderInfoByLogisticsNo({
        logisticsNo,
      });
      if (res.success && res.data) {
        const { saleOrderId } = res.data;
        if (saleOrderId && weightInputVal) {
          currentOrderInfoRef.current = res.data;
          handleWeighCheck({
            saleOrderId,
            weight: toNumber(weightInputVal) || 0,
            mustPass: false,
          });
        }
      } else {
        setTipsInfo({
          text: res.message && res.message !== 'success' ? res.message : '错误',
          theme: 'error',
        });
        handlePaly(errorSound);
        onInputInit();
      }
    },
    [
      errorSound,
      onInputInit,
      handlePaly,
      handleWeighCheck,
      queryOrderInfoByLogisticsNo,
      weightInputVal,
    ],
  );

  const handleCheckWeight = useCallback((value?: string) => {
    if (!value) {
      msgWarn('请先录入包裹重量');
      return false;
    }

    //校验重量录入是否正确
    if (!/^\d+(\.\d{1,4})?$/.test(value)) {
      msgWarn('包裹重量仅支持4位小数数字');
      return false;
    }

    return true;
  }, []);

  /**
   * 为什么不直接使用onPressEnter事件：
   * 1、当前输入法为中文时，扫描存在字母的单号时无法触发；
   * 2、在onPressEnter事件中让另一个输入框获得焦点，会导致上一个输入框onPressEnter事件首次无法触发
   */
  const onWeightInputKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      const element = e.target as HTMLInputElement;
      if (e.code === 'Enter' && handleCheckWeight(element?.value)) {
        logisticsInputRef.current?.focus();
      }
    },
    [handleCheckWeight],
  );

  const onLogisticsInputKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.code === 'Enter' && handleCheckWeight(weightInputVal)) {
        const element = e.target as HTMLInputElement;
        if (element?.value) {
          getOrderInfoByLogisticsNo(element?.value);
        } else {
          msgWarn('请扫描物流单号');
        }
      }
    },
    [getOrderInfoByLogisticsNo, handleCheckWeight, weightInputVal],
  );

  const onWeightInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      // const value = e.target.value?.replaceAll(/[^0-9.]/g, '');
      setWeightInputVal(e.target.value);
    },
    [],
  );

  const onLogisticsInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      // const value = e.target.value?.replaceAll(/[^0-9a-zA-Z]/g, '');
      setLogisticsInputVal(e.target.value);
    },
    [],
  );

  /**称重确认 */
  const handleOk = useCallback(async () => {
    const { saleOrderId } = currentOrderInfoRef.current || {};
    if (saleOrderId && weightInputVal) {
      handleWeighCheck({
        saleOrderId,
        weight: toNumber(weightInputVal) || 0,
        mustPass: true,
      });
    }
  }, [currentOrderInfoRef, handleWeighCheck, weightInputVal]);

  const handleCancel = useCallback(() => {
    onInputInit();
    onClearCurrentInfo();
  }, [onInputInit, onClearCurrentInfo]);

  const updateLocalValues = useCallback(
    (values: CommonRecord) => {
      const obj =
        parseJSON(localStorage.getItem(localStorageKey), 'object') || {};
      const str = JSON.stringify({
        ...obj,
        ...values,
      });
      localStorage.setItem(localStorageKey, str);
    },
    [localStorageKey],
  );

  const onValuesChange = useCallback(
    (obj: CommonRecord) => {
      //录入打包员-默认选中当前登录用户
      if ('isEnter' in obj) {
        let value = undefined;
        if (obj['isEnter'] && userInfo) {
          value = {
            label: userInfo?.showName,
            value: userInfo?.userId + '',
          };
        }

        form.setFieldValue('userInfo', value);
        obj.userInfo = value;
      }

      //称重通过提示音
      if ('promptSound' in obj) {
        getSuccessPromptSound(obj['promptSound']);
      }

      updateLocalValues(obj);
    },
    [updateLocalValues, userInfo, form, getSuccessPromptSound],
  );

  const handleClear = useCallback(() => {
    setWeighPassList([]);
  }, []);

  const handleReset = useCallback(() => {
    setTipsInfo(defaultTipsInfo);
    onInputInit();
    onClearCurrentInfo();
  }, [onClearCurrentInfo, onInputInit]);

  return {
    audioRef,
    form,
    weightInputRef,
    logisticsInputRef,
    weightInputVal,
    logisticsInputVal,
    weighPassList,
    tipsInfo,
    isLoading,
    visible,
    weighDifferentInfo,
    onWeightInputChange,
    onLogisticsInputChange,
    onWeightInputKeyDown,
    onLogisticsInputKeyDown,
    handleCancel,
    handleOk,
    onValuesChange,
    handleClear,
    handleReset,
  };
};
