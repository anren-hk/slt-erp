import { useCallback, useRef } from 'react';
import {
  ChargeCommissionBizType,
  type ChargeCommissionSetFormValues,
  type ChargeCommissionSetModalProps,
} from './ChargeCommissionSetModal.types';
import { Form, msgInfo, msgSuccess, type ModalRef } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import {
  omsBusinessConfigBatchUpdate,
  omsBusinessConfigTenantGet,
  type OmsBusinessConfigBatchUpdateParams,
} from '@slt/services';
import { isNil } from 'lodash-es';

const formatCommissionDrawPoints = (values: ChargeCommissionSetFormValues) => {
  const {
    settingEnable: enable,
    bizTypeList: list = [],
    disPoints,
    supplierPoints,
    selfPoints,
  } = values;
  return {
    commissionDrawDisPoints:
      enable && list.includes(ChargeCommissionBizType['分销']) ? disPoints : 0,
    commissionDrawSupplierPoints:
      enable && list.includes(ChargeCommissionBizType['供销'])
        ? supplierPoints
        : 0,
    commissionDrawSelfPoints:
      enable && list.includes(ChargeCommissionBizType['自营']) ? selfPoints : 0,
  };
};

export const useChargeCommissionSetModal = (
  props: ChargeCommissionSetModalProps,
) => {
  const { batchOperate = false, tableRef, record, reload } = props;

  const modalRef = useRef<ModalRef>(null);

  const [form] = Form.useForm<ChargeCommissionSetFormValues>();
  const settingEnable = Form.useWatch('settingEnable', form);
  const bizTypeList = Form.useWatch('bizTypeList', form) || [];

  const { mutate: echoSetDetail } = useMutation(omsBusinessConfigTenantGet);
  const { mutate: saveSetInfo, isMutating: saveLoading } = useMutation(
    omsBusinessConfigBatchUpdate,
  );

  const handleBeforeTrigger = useCallback(() => {
    if (batchOperate) {
      const selectedRows =
        tableRef?.current?.getSelectedRows()?.selectedRows || [];
      if (!selectedRows.length) {
        msgInfo('请先勾选数据');
        return false;
      }
    }
    return true;
  }, [batchOperate, tableRef]);

  const handleEchoSetDetail = useCallback(async () => {
    if (batchOperate) {
      form.resetFields();
      return;
    }

    // 单行数据设置抽佣，回显上一次保存的设置
    const res = await echoSetDetail({ group: 5, tenantId: record?.id ?? '' });
    if (res.success && res.data) {
      const {
        commissionDrawEnable,
        commissionDrawBizType: bizType = '',
        commissionDrawDisPoints: disPoints,
        commissionDrawSelfPoints: selfPoints,
        commissionDrawSupplierPoints: supplierPoints,
      } = res.data;
      const settingEnable = Boolean(commissionDrawEnable);
      const values: ChargeCommissionSetFormValues = { settingEnable };
      if (settingEnable) {
        // 开启抽佣设置
        if (!isNil(disPoints) && Number(disPoints) > 0) {
          // 分销业务扣点
          values.disPoints = Number(disPoints);
        }
        if (!isNil(selfPoints) && Number(selfPoints) > 0) {
          // 自营业务扣点
          values.selfPoints = Number(selfPoints);
        }
        if (!isNil(supplierPoints) && Number(supplierPoints) > 0) {
          // 供销业务扣点
          values.supplierPoints = Number(supplierPoints);
        }

        // 抽佣业务类型
        values.bizTypeList = bizType.split(',').map((r) => Number(r));
      }

      form.setFieldsValue(values);
    } else {
      form.resetFields();
    }
  }, [batchOperate, echoSetDetail, form, record?.id]);

  const handleOk = useCallback(() => {
    form.submit();
  }, [form]);

  const handleGetParamsIds = useCallback(() => {
    let ids: string[] = [];
    if (batchOperate) {
      ids = tableRef?.current?.getSelectedRows().selectedRowKeys || [];
    } else {
      ids = record?.id ? [record.id] : [];
    }
    return ids.filter(Boolean);
  }, [batchOperate, record?.id, tableRef]);

  const handleFinish = useCallback(
    async (values: ChargeCommissionSetFormValues) => {
      const ids = handleGetParamsIds();
      const { settingEnable, bizTypeList = [] } = values;
      const points = formatCommissionDrawPoints(values);

      const params = ids.map((r) => {
        const item: OmsBusinessConfigBatchUpdateParams = {
          group: 5, // 固定传值
          tenantId: r,
          commissionDrawEnable: Number(!!settingEnable),
          commissionDrawBizType: bizTypeList.length
            ? bizTypeList.join()
            : undefined,
          ...points,
        };

        return item;
      });

      const res = await saveSetInfo(params);
      if (res.success) {
        msgSuccess('设置成功');
        modalRef.current?.onClose();
        reload?.();
      }
    },
    [handleGetParamsIds, reload, saveSetInfo],
  );

  return {
    form,
    saveLoading,
    modalRef,
    batchOperate,
    settingEnable,
    bizTypeList,
    handleBeforeTrigger,
    handleOk,
    handleFinish,
    handleEchoSetDetail,
  };
};
