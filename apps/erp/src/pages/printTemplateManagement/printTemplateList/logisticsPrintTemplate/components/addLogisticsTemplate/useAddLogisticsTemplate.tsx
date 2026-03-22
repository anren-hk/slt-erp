import { useCallback, useState } from 'react';
import { Form, msgSuccess } from '@slt/base-ui';
import type {
  AddLogisticsTemplateFormValues,
  AddLogisticsTemplateProps,
} from '../../../types';
import { parseJSON, type CommonRecord } from '@slt/base-utils';
import {
  tmsLogisticsResourcesSelectInputByChannel,
  tmsLogisticsStandardTemplateSelectInput,
  tmsLogisticsUserDefinedTemplateAdd,
  type LogisticsResourcesSelectInputByChannelDTO,
  type LogisticsStandardTemplateSelectInputDTO,
} from '@slt/services';
import { useMutation } from '@slt/net-query';
import { routerMap } from '@/router/routerMap';
import { useOpenTab } from '@/hooks/useOpenTab';
import { isNil } from 'lodash-es';

export const useAddLogisticsTemplate = (props: AddLogisticsTemplateProps) => {
  const { onReload } = props;
  const [visible, setVisible] = useState(false);
  /**物流公司 */
  const [logisticOptions, setLogisticOptions] = useState<
    LogisticsResourcesSelectInputByChannelDTO[]
  >([]);
  /**标准模板 */
  const [templateOptions, setTemplateOptions] = useState<
    LogisticsStandardTemplateSelectInputDTO[]
  >([]);

  const [form] = Form.useForm<AddLogisticsTemplateFormValues>();

  const { openTab } = useOpenTab();

  const { mutate: addTemplate } = useMutation(
    tmsLogisticsUserDefinedTemplateAdd,
  );

  const { mutate: queryLogisticList } = useMutation(
    tmsLogisticsResourcesSelectInputByChannel,
  );

  const { mutate: queryTemplateList } = useMutation(
    tmsLogisticsStandardTemplateSelectInput,
  );

  const getLogisticList = useCallback(
    async (channelNo?: string) => {
      if (channelNo) {
        const res = await queryLogisticList({
          searchKey: channelNo,
        });
        if (res.success && res.data) {
          setLogisticOptions(res.data);
        }
      }
    },
    [queryLogisticList],
  );

  const getTemplateList = useCallback(
    async (waybillChannelCode?: string, logisticsResourceId?: string) => {
      if (waybillChannelCode && logisticsResourceId) {
        const res = await queryTemplateList({
          waybillChannelCode,
          logisticsResourceId,
        });
        if (res.success && res.data) {
          setTemplateOptions(res.data);
        }
      }
    },
    [queryTemplateList],
  );

  const handleLink = useCallback(
    (id: string) => {
      openTab(routerMap.logisticsTemplateAdd.route, {
        search: { id },
      });
    },
    [openTab],
  );

  const showModal = useCallback(() => {
    setVisible(true);
  }, []);

  const handleCancel = useCallback(() => {
    form.resetFields();
    setVisible(false);
  }, [form]);

  const handleOk = useCallback(() => {
    void form.validateFields().then(async (values) => {
      const params = {
        ...values,
        templateType: 1,
      };
      const res = await addTemplate(params);
      if (res.success) {
        msgSuccess('新增成功');
        handleCancel();
        onReload();
        res.data && handleLink(res.data);
      }
    });
  }, [addTemplate, form, handleCancel, handleLink, onReload]);

  const handleValuesChange = useCallback(
    (obj: CommonRecord) => {
      //面单渠道改变
      if ('channelNo' in obj) {
        form.setFieldsValue({
          resourceLogisticsId: undefined,
          standardTemplateId: undefined,
        });
        setLogisticOptions([]);
        setTemplateOptions([]);
        void getLogisticList(obj['channelNo']);
      }

      //物流公司改变
      if ('resourceLogisticsId' in obj) {
        form.setFieldsValue({
          standardTemplateId: undefined,
        });
        setTemplateOptions([]);
        const { channelNo } = form.getFieldsValue();
        void getTemplateList(channelNo, obj['resourceLogisticsId']);
      }

      //标准模板改变
      if ('standardTemplateId' in obj && obj['standardTemplateId']) {
        const { extra } =
          templateOptions?.find(
            (item) => item.value === obj['standardTemplateId'],
          ) || {};
        if (extra) {
          const { customizeWidth, customizeHeight } = parseJSON<{
            customizeWidth: string;
            customizeHeight: string;
          }>(extra, 'object');
          form.setFieldsValue({
            width: !isNil(customizeWidth) ? Number(customizeWidth) : undefined,
            height: !isNil(customizeHeight)
              ? Number(customizeHeight)
              : undefined,
          });
        }
      }
    },
    [form, getLogisticList, getTemplateList, templateOptions],
  );

  return {
    ...props,
    visible,
    form,
    logisticOptions,
    templateOptions,
    showModal,
    handleOk,
    handleCancel,
    handleValuesChange,
  };
};
