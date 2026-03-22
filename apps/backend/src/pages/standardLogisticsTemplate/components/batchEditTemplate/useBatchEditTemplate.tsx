import { useCallback, useState } from 'react';
import { Form, msgSuccess, msgWarn } from '@slt/base-ui';
import { tmsLogisticsStandardTemplateUpdate } from '@slt/services';
import { useEchoImgUrl } from '@/hooks';
import type { BatchEditTemplateProps } from '../../types';
import { waybillImgUrlName } from '../../constants';
import { useMutation } from '@slt/net-query';

export const useBatchEditTemplate = (props: BatchEditTemplateProps) => {
  const { tableRef, onReload, ...rest } = props;
  const [visible, setVisible] = useState(false);

  const [form] = Form.useForm<any>();

  const { mutate: batchUpdateStandardTemplate, isMutating: isLoading } =
    useMutation(tmsLogisticsStandardTemplateUpdate);

  const { onInputBlur, onUploadChange } = useEchoImgUrl({
    form,
    inputName: waybillImgUrlName,
  });

  const getSelectedRowKeys = useCallback(() => {
    return tableRef?.current?.getSelectedRows()?.selectedRowKeys;
  }, [tableRef]);

  const showModal = useCallback(() => {
    if (getSelectedRowKeys()?.length) {
      setVisible(true);
    } else {
      msgWarn('请先勾选数据');
    }
  }, [getSelectedRowKeys]);

  const handleCancel = useCallback(() => {
    form.resetFields();
    setVisible(false);
  }, [form]);

  const handleOk = useCallback(() => {
    form.validateFields().then(async (values) => {
      const { uploadComponentName, ...rest } = values || {};
      const params = {
        templateIdList: getSelectedRowKeys(),
        ...rest,
      };
      const res = await batchUpdateStandardTemplate(params);
      if (res.success) {
        msgSuccess('操作成功');
        handleCancel();
        onReload();
      }
    });
  }, [
    batchUpdateStandardTemplate,
    form,
    getSelectedRowKeys,
    handleCancel,
    onReload,
  ]);

  return {
    ...rest,
    visible,
    form,
    isLoading,
    showModal,
    handleOk,
    handleCancel,
    onInputBlur,
    onUploadChange,
  };
};
