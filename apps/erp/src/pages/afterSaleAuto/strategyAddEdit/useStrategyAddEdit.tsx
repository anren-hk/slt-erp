import type {
  AfterSaleSellerStrategyConditionVO,
  AfterSalesStrategyAddRequest,
} from '@slt/services';
import {
  basicQueryPlatformTypeList,
  basicSubShopAllHasDefault,
  omsAfterSaleStrategyAdd,
  omsAfterSaleStrategyDetail,
  omsAfterSaleStrategyEdit,
  omsAfterSaleStrategySelectedCondition,
  type BasicShopSearchInputDTO,
  type AfterSaleStrategyExecuteRecordStatisticsVO,
  type AfterSaleTenantStrategyVO,
  StrategyConditionTypeEnum,
} from '@slt/services';
import { useCallback, useRef, useState } from 'react';
import { Form, msgSuccess } from '@slt/base-ui';
import {
  STRATEGY_OPTIONS,
  Field_MAP_ENUM,
  StrategyTypeEnum,
} from '../constant';
import { useMutation } from '@slt/net-query';
import { type SelectedPlatformTypeDetail } from '@/components/biz';
import { useActions } from '@/store/system';
import { parseJSON } from '@slt/base-utils';
import { PlatformTypeEnum } from '@slt/utils';
import type { StrategyFormType } from './type';

interface Condition {
  conditionCode: string;
  conditionValue: any;
}

interface FormatDetailInfo {
  shopIds: any[];
  singleRefundLimit: any;
  refundReason: any;
  receiveStatus: any;
}

export const useStrategyAddEdit = ({
  id,
  type,
}: {
  id?: string | null;
  type?: string | null;
}) => {
  const [visible, setVisible] = useState(false);
  const [selectedCondition, setSelectedCondition] = useState<string[]>([]);
  const { closeAndRefreshPrevTab } = useActions();
  const [detailInfo, setDetailInfo] =
    useState<AfterSaleStrategyExecuteRecordStatisticsVO | null>(null);
  const strategy = STRATEGY_OPTIONS.find((e) => e.id === type)?.title;
  const { mutate: queryPlatformTypeList } = useMutation(
    basicQueryPlatformTypeList,
  );
  const { mutate: querySelectedCondition } = useMutation(
    omsAfterSaleStrategySelectedCondition,
  );
  const { mutate: addStrategy, isMutating: isAddLoading } = useMutation(
    omsAfterSaleStrategyAdd,
  );
  const { mutate: editStrategy, isMutating: isEditLoading } = useMutation(
    omsAfterSaleStrategyEdit,
  );
  const { mutate: detailStrategy } = useMutation(omsAfterSaleStrategyDetail);
  const { mutate: checkShopHasDefaultSubAccount, isMutating: isCheckLoading } =
    useMutation(basicSubShopAllHasDefault);
  const [form] = Form.useForm<StrategyFormType>();
  const [detailLoading, setDetailLoading] = useState(false);
  const [shopTypeList, setShopTypeList] = useState<
    SelectedPlatformTypeDetail[]
  >([]);

  const shopListRef = useRef<BasicShopSearchInputDTO[] | null>(null);

  const getSelectedCondition = useCallback(
    async (detailInfos?: AfterSaleTenantStrategyVO) => {
      const res = await querySelectedCondition({
        bizType: '1',
        bizSubType: type ?? '1',
        conditionCode: StrategyConditionTypeEnum.shopIds,
      });
      if (res.success) {
        if (id) {
          // 编辑模式下需要排除当前选中得店铺
          const hasSelectedShopIds = detailInfos?.conditionVOList?.find(
            (el) => el.conditionCode === StrategyConditionTypeEnum.shopIds,
          );
          const hasSelectShopIds = hasSelectedShopIds
            ? hasSelectedShopIds?.conditionValue
            : [];
          setSelectedCondition(
            res?.data?.filter((el) => !hasSelectShopIds?.includes(el)) || [],
          );
        } else {
          setSelectedCondition(res?.data || []);
        }
      }
    },
    [type, querySelectedCondition, id],
  );
  const getDetail = useCallback(
    async (id: string) => {
      setDetailLoading(true);
      try {
        const res = await detailStrategy({ id });
        const data = res?.data as AfterSaleTenantStrategyVO | undefined;
        setDetailInfo(data ?? null);
        getSelectedCondition(data);

        const activeTimeStart =
          typeof data?.activeTimeStart === 'string'
            ? data.activeTimeStart
            : null;
        const activeTimeEnd =
          typeof data?.activeTimeEnd === 'string' ? data.activeTimeEnd : null;
        const activeType =
          typeof data?.activeType === 'number' ? data.activeType : 2;

        const conditionVOList = Array.isArray(data?.conditionVOList)
          ? data.conditionVOList
          : [];

        const reducedDetail = conditionVOList.reduce(
          (acc, condition) => {
            const { conditionCode, conditionValue } = condition;
            switch (conditionCode as StrategyConditionTypeEnum) {
              case StrategyConditionTypeEnum.shopIds:
                acc.shopIds = Array.isArray(conditionValue)
                  ? conditionValue
                  : [];
                break;
              case StrategyConditionTypeEnum.singleRefundLimit:
                acc.singleRefundLimit = Array.isArray(conditionValue)
                  ? conditionValue?.[0] || 0
                  : conditionValue || 0;
                break;
              case StrategyConditionTypeEnum.refundReason:
                acc.refundReason = Array.isArray(conditionValue)
                  ? conditionValue
                  : [];
                break;
              case StrategyConditionTypeEnum.receiveStatus:
                acc.receiveStatus = Array.isArray(conditionValue)
                  ? conditionValue.map((el) => Number(el))
                  : [];
                break;
              default:
                break;
            }
            return acc;
          },
          {
            shopIds: [],
            singleRefundLimit: 0,
            refundReason: [],
            receiveStatus: [],
          },
        );

        const formatDetailInfo = {
          ...(data ?? {}),
          activeTime: {
            startTime: activeTimeStart || '',
            endTime: activeTimeEnd || '',
            noExpiration: activeType === 1,
          },
          disclaimer: true,
          ...reducedDetail,
        };

        form.setFieldsValue(formatDetailInfo as StrategyFormType);
        setDetailLoading(false);
      } catch (error) {
        setDetailLoading(false);
      }
    },
    [detailStrategy, form, getSelectedCondition],
  );

  const getShopTypeList = useCallback(async () => {
    const params = {
      page: 1,
      pageSize: 999,
    };
    const res = await queryPlatformTypeList(params);

    if (res.data) {
      const data = res.data as { list?: SelectedPlatformTypeDetail[] };
      const list: SelectedPlatformTypeDetail[] = data.list ?? [];
      setShopTypeList(list);
    }
  }, [queryPlatformTypeList]);

  /***表单值转换 */
  const handleFormValue = useCallback(() => {
    const values = form.getFieldsValue();
    const { activeTime, refundReason } = values;
    const params: {
      id?: string | null;
      bizType: number;
      type: string | null;
      activeTimeStart: string | null;
      activeTimeEnd: string | null;
      activeType: number;
      conditionRequestList?: AfterSaleSellerStrategyConditionVO[];
      bizSubType?: string | null;
      refundReason?: string[];
    } = {
      ...values,
      id: id,
      bizType: 1,
      type: values?.type ?? null,
      bizSubType: type,
      activeTimeStart: activeTime?.startTime ? activeTime?.startTime : null,
      activeTimeEnd: activeTime?.endTime ? activeTime?.endTime : null,
      activeType: activeTime?.noExpiration ? 1 : 2,
      refundReason: refundReason?.length ? refundReason : undefined,
    };
    const conditionRequestList: AfterSaleSellerStrategyConditionVO[] = [];
    Object.keys(values).forEach((key) => {
      const value = values[key as keyof StrategyFormType];
      const field = Field_MAP_ENUM[key as keyof typeof Field_MAP_ENUM] ?? null;
      if (field && value) {
        let conditionValue = null;
        if (value) {
          conditionValue = Array.isArray(value) && value ? value : [value];
        }
        if (conditionValue?.length) {
          conditionRequestList.push({
            conditionCode: field.conditionType,
            conditionValue: conditionValue as string[],
            matchType: field.compareType,
          });
        }
      }
    });
    params.conditionRequestList = conditionRequestList;
    /***params过滤掉null或者undefined */
    return Object.fromEntries(
      Object.entries(params).filter(
        ([_, value]) => value !== null && value !== undefined,
      ),
    );
  }, [form, id, type]);

  /**
   * 如果选择的是系统自动化策略，则需要判断是否选择了淘宝、天猫店铺，且店铺是否已经设置了默认退款子账号；
   */
  const handleCheckBeforeSave = useCallback(
    async (type: StrategyTypeEnum, selectedShopIds: string[]) => {
      if (type === StrategyTypeEnum.SystemAutoStrategy) {
        const shopIds = shopListRef.current
          ?.filter((item) => {
            const { platformType } =
              parseJSON<{ platformType: number }>(item.extra) || {};
            return (
              platformType &&
              [PlatformTypeEnum.淘宝, PlatformTypeEnum.天猫].includes(
                platformType,
              ) &&
              selectedShopIds?.includes(item?.value)
            );
          })
          ?.map((item) => item.value);

        if (shopIds?.length) {
          const res = await checkShopHasDefaultSubAccount({
            shopIds,
          });
          if (res.success) {
            !res.data && setVisible(true);
            return res.data;
          }
        }
      }

      return true;
    },
    [checkShopHasDefaultSubAccount],
  );

  /**表单保存 */
  const handleSave = useCallback(() => {
    void form.validateFields().then(async () => {
      const values = handleFormValue() as AfterSalesStrategyAddRequest;
      const { type, shopIds } = values;
      const result = await handleCheckBeforeSave(
        type as number,
        shopIds as string[],
      );
      if (result) {
        if (!id) {
          const res = await addStrategy(values);
          if (res.success) {
            msgSuccess('保存成功');
            closeAndRefreshPrevTab();
          }
        } else {
          const res = await editStrategy(values);
          if (res.success) {
            msgSuccess('编辑成功');
            closeAndRefreshPrevTab();
          }
        }
      }
    });
  }, [
    form,
    handleFormValue,
    handleCheckBeforeSave,
    id,
    addStrategy,
    closeAndRefreshPrevTab,
    editStrategy,
  ]);

  const handleCancel = useCallback(() => {
    closeAndRefreshPrevTab();
  }, [closeAndRefreshPrevTab]);

  const updateShopList = useCallback((list: BasicShopSearchInputDTO[]) => {
    shopListRef.current = list;
  }, []);

  const closeCheckInfoModal = useCallback(() => {
    setVisible(false);
  }, []);

  return {
    modal: {
      type: id ? 'edit' : 'add',
      title: id ? '编辑策略' : '创建策略',
      module: strategy ?? '-',
    },
    type,
    shopTypeList,
    form,
    detailLoading,
    visible,
    isCheckLoading,
    isAddLoading,
    isEditLoading,
    handleSave,
    handleCancel,
    selectedCondition,
    detailInfo,
    getDetail,
    getSelectedCondition,
    getShopTypeList,
    updateShopList,
    closeCheckInfoModal,
  };
};
