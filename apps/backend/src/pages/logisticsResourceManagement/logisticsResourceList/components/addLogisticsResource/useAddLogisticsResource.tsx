import { useState } from 'react';
import { Form, msgSuccess } from '@slt/base-ui';
import {
  tmsAddLogisticsResources,
  tmsEditLogisticsResources,
  tmsQueryLogisticsResources,
} from '@slt/services';
import { echoUploadImg } from '@slt/utils';
import { uploadComponentName, useEchoImgUrl } from '@/hooks';
import type { AddLogisticsResourceProps } from '../../../types';
import { logisticsLogoName } from '../../../constants';

export const useAddLogisticsResource = (props: AddLogisticsResourceProps) => {
  const { id, onReload, ...rest } = props;
  const [visible, setVisible] = useState(false);

  const [form] = Form.useForm<any>();

  const { onInputBlur, onUploadChange } = useEchoImgUrl({
    form,
    inputName: logisticsLogoName,
  });

  const showModal = () => {
    setVisible(true);
    if (id) {
      getLogisticsResource(id);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    setVisible(false);
  };

  const getLogisticsResource = async (id: string) => {
    const res = await tmsQueryLogisticsResources(id);
    if (res.data) {
      const { logisticsLogoUrl, enable, ...rest } = res.data;
      const values = {
        ...rest,
        logisticsLogoUrl,
        enable: Boolean(enable),
        [uploadComponentName]: [echoUploadImg(logisticsLogoUrl)],
      };

      form.setFieldsValue(values);
    }
  };

  const handleOk = () => {
    form.validateFields().then(async (values) => {
      const { uploadComponentName, enable, ...rest } = values || {};
      const params = {
        ...rest,
        enable: Number(enable),
        idList: id ? [id] : undefined,
      };
      const api = id ? tmsEditLogisticsResources : tmsAddLogisticsResources;
      const res = await api(params);
      if (res.success) {
        msgSuccess(`${id ? '编辑' : '新增'}成功`);
        handleCancel();
        onReload();
      }
    });
  };

  return {
    ...rest,
    id,
    visible,
    form,
    showModal,
    handleOk,
    handleCancel,
    onInputBlur,
    onUploadChange,
  };
};
