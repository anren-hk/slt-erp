import { useMemo, useState } from 'react';
import { Form, msgSuccess, msgWarn } from '@slt/base-ui';
import {
  tmsAddPlatformShippingCode,
  tmsAddWaybillCode,
  basicQueryPlatformList,
  tmsQueryWayBillChannelList,
} from '@slt/services';
import type { AddCodeProps, CodeFormItems } from '../../../types';
import { CodeType } from '../../../constants';

export const useAddCode = (props: AddCodeProps) => {
  const { type, logisticsResourcesId, onReload, ...rest } = props;
  const [visible, setVisible] = useState(false);
  const [platformOptions, setPlatformOptions] = useState([]);
  const [wayBillChannelOptions, setWayBillChannelOptions] = useState([]);

  const [form] = Form.useForm<CodeFormItems>();

  const isDeliveryCode = type === CodeType.DeliveryCode;

  const showModal = () => {
    if (!logisticsResourcesId) {
      msgWarn('请先选择物流资源');
      return;
    }

    setVisible(true);
    if (isDeliveryCode) {
      getPlatformList();
    } else {
      getWayBillChannelList();
    }
  };

  const handleCancel = () => {
    form.resetFields();
    setVisible(false);
  };

  const handleOk = (isClose = true) => {
    form.validateFields().then(async (values) => {
      const { platformInfo, waybillChannelInfo, ...rest } = values;
      const params = {
        logisticsResourcesId,
        ...rest,
      };
      if (isDeliveryCode) {
        const { label, value } = platformInfo || {};
        params.platformName = label;
        params.platformTypeId = value;
      } else {
        const { label, value } = waybillChannelInfo || {};
        params.waybillChannelName = label;
        params.waybillChannelCode = value;
      }

      const api = isDeliveryCode
        ? tmsAddPlatformShippingCode
        : tmsAddWaybillCode;
      const res = await api(params);
      if (res.success) {
        msgSuccess('新增成功');
        form.resetFields();
        onReload();
        if (isClose) {
          handleCancel();
        }
      }
    });
  };

  const getPlatformList = async () => {
    const res = await basicQueryPlatformList();
    if (res.success && res?.data) {
      setPlatformOptions(res.data);
    }
  };

  const getWayBillChannelList = async () => {
    const res = await tmsQueryWayBillChannelList();
    if (res.success && res?.data) {
      setWayBillChannelOptions(res.data);
    }
  };

  const btnText = useMemo(() => {
    const title = isDeliveryCode ? '发货代码' : '面单代码';
    return `新增${title}`;
  }, [isDeliveryCode]);

  return {
    logisticsResourcesId,
    type,
    btnText,
    visible,
    form,
    platformOptions,
    wayBillChannelOptions,
    showModal,
    handleOk,
    handleCancel,
    ...rest,
  };
};
