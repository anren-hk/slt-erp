import { useAsyncPolling } from '@/hooks/useCreatePolling';
import { routerMap } from '@/router/routerMap';
import { GlobalPollingTaskEnum } from '@/store/type';
import {
  Form,
  msgSuccess,
  type FormInstance,
  type ModalRef,
} from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import { stockPlatformBillCategoryCollect } from '@slt/services';
import { TaskManagementType } from '@slt/utils';
import type { Dayjs } from 'dayjs';
import { useCallback, useRef } from 'react';
import {
  platformBillTypeList,
  type PlatformBillTypeParamsType,
  type ProcessingRulesFormValues,
} from '../types';

type FormValues = {
  /** 所属平台 */
  platformName?: string;
  /** 到账时间 */
  arrivalTime?: Dayjs[];
  /** 拉取/导入时间 */
  importTime?: Dayjs[];
  /** 开始时间 */
  startTime?: string;
  /** 结束时间 */
  endTime?: string;
  /** 店铺 */
  shopIdList?: string[];
  /** 账单项目 */
  categoryIdList?: string[];
};

export type RearrangeBillsModalProps = {
  rulesForm: FormInstance<ProcessingRulesFormValues>;
  selectedPlatformParams?: PlatformBillTypeParamsType;
};

export const useRearrangeBillsModal = (props: RearrangeBillsModalProps) => {
  const { rulesForm, selectedPlatformParams } = props;
  const [form] = Form.useForm<FormValues>();
  const modalRef = useRef<ModalRef>(null);

  const { mutate: rearrangeAsync, isMutating: confirmLoading } = useMutation(
    stockPlatformBillCategoryCollect,
  );

  const { handleCreatePolling } = useAsyncPolling();

  const handleInit = useCallback(() => {
    const { billType } = rulesForm.getFieldsValue();

    const platform = platformBillTypeList.find((r) => r.value === billType);
    if (!platform) {
      return;
    }

    form.resetFields();
    form.setFieldsValue({ platformName: platform?.label });
  }, [form, rulesForm]);

  const handleFinish = useCallback(
    (values: FormValues) => {
      if (!selectedPlatformParams?.type) {
        return;
      }

      const {
        startTime = '',
        endTime = '',
        shopIdList = [],
        categoryIdList = [],
      } = values;
      const params = {
        platformBillType: selectedPlatformParams?.type,
        platformBillSubType: selectedPlatformParams?.subType,
        platformType: selectedPlatformParams?.platformType,
        dateQueryType: 'arrivalTime' in values ? 1 : 2, // 1-到账时间。 2-拉取/导入时间
        startTime,
        endTime,
        shopIdList,
        categoryIdList,
      };

      void handleCreatePolling({
        taskCode: TaskManagementType.重新整理账单,
        isOpenStart: true,
        condition: params,
      });
      modalRef.current?.onClose();
    },
    [
      handleCreatePolling,
      selectedPlatformParams?.platformType,
      selectedPlatformParams?.subType,
      selectedPlatformParams?.type,
    ],
  );

  return {
    form,
    modalRef,
    confirmLoading,
    selectedPlatformParams,
    handleFinish,
    handleInit,
  };
};
