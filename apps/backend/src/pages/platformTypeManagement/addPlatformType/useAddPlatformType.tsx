import { useState } from 'react';
import { Form, msgSuccess } from '@slt/base-ui';
import { echoUploadImg } from '@slt/utils';
import {
  addPlatformType,
  editPlatformType,
  queryPlatformTypeDetail,
} from '@slt/services';
import { uploadComponentName, useEchoImgUrl } from '@/hooks';
import { platformLogoUrlName } from '../constants';
import type { AddPlatformTypeProps } from '../types';

export const useAddPlatformType = (props: AddPlatformTypeProps) => {
  const { id, onReload, ...rest } = props;
  const [visible, setVisible] = useState(false);

  const [form] = Form.useForm<any>();
  /**授权类型 */
  const authType = Form.useWatch('authType', form);

  const { onInputBlur, onUploadChange } = useEchoImgUrl({
    form,
    inputName: platformLogoUrlName,
  });

  const showModal = () => {
    setVisible(true);
    if (id) {
      getPlatformTypeDetail(id);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    setVisible(false);
  };

  const getPlatformTypeDetail = async (id: string) => {
    const res = await queryPlatformTypeDetail({ id });
    if (res.data) {
      const { platformLogoUrl, enable, dockingType, authType, ...rest } =
        res.data;
      const values = {
        ...rest,
        platformLogoUrl,
        enable: Boolean(enable),
        dockingType: dockingType + '',
        authType: authType + '',
        [uploadComponentName]: [echoUploadImg(platformLogoUrl)],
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
        id: id ? id : undefined,
      };
      const api = id ? editPlatformType : addPlatformType;
      const res = await api(params);
      if (res.success) {
        msgSuccess(`${id ? '编辑' : '新增'}成功`);
        handleCancel();
        onReload();
      }
    });
  };

  return {
    id,
    visible,
    form,
    authType,
    showModal,
    handleOk,
    handleCancel,
    onInputBlur,
    onUploadChange,
    ...rest,
  };
};
