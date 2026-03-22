import { useCallback, useState } from 'react';
import { Form, msgSuccess } from '@slt/base-ui';
import {
  tmsLogisticsStandardTemplateDownload,
  type LogisticsStandardTemplateDownloadParams,
} from '@slt/services';
import { useMutation } from '@slt/net-query';
import type { DownloadStandardTemplateProps } from '../../types';

export const useDownloadStandardTemplate = (
  props: DownloadStandardTemplateProps,
) => {
  const { currentChannelPlatform, onReload } = props;
  const [visible, setVisible] = useState(false);

  const [form] = Form.useForm<{ shopId: string }>();

  const { mutate: downloadStandardTemplate, isMutating: isLoading } =
    useMutation(tmsLogisticsStandardTemplateDownload);

  const handleCancel = useCallback(() => {
    form.resetFields();
    setVisible(false);
  }, [form]);

  const handleDownload = useCallback(
    async (params: LogisticsStandardTemplateDownloadParams) => {
      const res = await downloadStandardTemplate(params);
      if (res.success) {
        msgSuccess('下载成功');
        handleCancel();
        onReload();
      }
    },
    [downloadStandardTemplate, handleCancel, onReload],
  );

  const showModal = useCallback(() => {
    if (
      currentChannelPlatform?.channelCode &&
      ['CN', 'PDD'].includes(currentChannelPlatform?.channelCode)
    ) {
      /**菜鸟、拼多多直接下载 */
      const params = {
        channelNo: currentChannelPlatform?.channelCode,
      };
      handleDownload(params);
    } else {
      setVisible(true);
    }
  }, [currentChannelPlatform, handleDownload]);

  const handleOk = useCallback(() => {
    form.validateFields().then(async (values) => {
      const params = {
        channelNo: currentChannelPlatform?.channelCode,
        ...values,
      };
      handleDownload(params);
    });
  }, [currentChannelPlatform?.channelCode, form, handleDownload]);

  return {
    ...props,
    visible,
    form,
    isLoading,
    showModal,
    handleOk,
    handleCancel,
  };
};
