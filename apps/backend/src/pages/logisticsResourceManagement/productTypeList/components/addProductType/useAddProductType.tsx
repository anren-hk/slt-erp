import { useState } from 'react';
import { Form, msgSuccess, msgWarn } from '@slt/base-ui';
import type { AddProductTypeParams } from '@slt/services';
import { tmsAddProductType, tmsEditProductType } from '@slt/services';
import type { AddProductTypeProps, ProductTypeFormItems } from '../../../types';

export const useAddProductType = (props: AddProductTypeProps) => {
  const {
    id,
    logisticsResourcesId,
    waybillCodeId,
    detailInfo,
    onReload,
    ...rest
  } = props;
  const [visible, setVisible] = useState(false);

  const [form] = Form.useForm<ProductTypeFormItems>();

  const showModal = () => {
    if (!waybillCodeId) {
      msgWarn('请先选择电子面单代码');
      return;
    }

    setVisible(true);
    handleInit();
  };

  const handleInit = () => {
    if (detailInfo) {
      form.setFieldsValue({
        productName: detailInfo?.productName,
        productCode: detailInfo?.productCode,
      });
    }
  };

  const handleCancel = () => {
    setVisible(false);
    form.resetFields();
  };

  const handleOk = (isClose = true) => {
    form.validateFields().then(async (values) => {
      const params: AddProductTypeParams = {
        ...values,
      };
      if (id) {
        params.id = id;
      } else {
        params.logisticsResourcesId = logisticsResourcesId;
        params.waybillCodeId = waybillCodeId;
      }

      const api = id ? tmsEditProductType : tmsAddProductType;
      const res = await api(params);
      if (res.success) {
        msgSuccess(`${id ? '编辑' : '新增'}成功`);
        form.resetFields();
        onReload();
        if (isClose) {
          handleCancel();
        }
      }
    });
  };

  return {
    id,
    visible,
    form,
    showModal,
    handleOk,
    handleCancel,
    ...rest,
  };
};
