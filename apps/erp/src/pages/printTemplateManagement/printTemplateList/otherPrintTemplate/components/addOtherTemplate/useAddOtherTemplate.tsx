import { useCallback, useState } from 'react';
import { Form, msgSuccess } from '@slt/base-ui';
import type {
  AddOtherTemplateFormValues,
  AddOtherTemplateProps,
} from '../../../types';
import { useMutation, useQuery } from '@slt/net-query';
import {
  tmsLogisticsUserDefinedTemplateAdd,
  tmsLogisticsUserDefinedTemplateGroupClassifyList,
} from '@slt/services';
import { routerMap } from '@/router/routerMap';
import { useOpenTab } from '@/hooks/useOpenTab';

export const useAddOtherTemplate = (props: AddOtherTemplateProps) => {
  const { onReload } = props;
  const [visible, setVisible] = useState(false);

  const [form] = Form.useForm<AddOtherTemplateFormValues>();

  const { openTab } = useOpenTab();

  const { data: treeData } = useQuery(
    tmsLogisticsUserDefinedTemplateGroupClassifyList(),
  );

  const { mutate: addTemplate } = useMutation(
    tmsLogisticsUserDefinedTemplateAdd,
  );

  const handleLink = useCallback(
    (id: string) => {
      openTab(routerMap.customTemplateAdd.route, {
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
      const { templateClassify, ...rest } = values;
      const params = {
        ...rest,
        templateType: 2,
        templateGroupNo: templateClassify[0],
        templateClassifyNo: templateClassify[1],
      };
      const res = await addTemplate(params);
      if (res.success) {
        msgSuccess('新增成功');
        form.resetFields();
        handleCancel();
        onReload();
        res.data && handleLink(res.data);
      }
    });
  }, [addTemplate, form, handleCancel, handleLink, onReload]);

  return {
    ...props,
    visible,
    form,
    treeData,
    showModal,
    handleOk,
    handleCancel,
  };
};
