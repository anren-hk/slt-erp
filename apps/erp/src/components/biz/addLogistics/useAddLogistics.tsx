import { Form, msgSuccess } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import type { LogisticsResourceItemDTO } from '@slt/services';
import {
  tmsAddUserLogistics,
  tmsEditUserLogistics,
  tmsQueryLogisticsResourcesList,
} from '@slt/services';
import { useCallback, useState } from 'react';
import type { AddLogisticsProps } from './types';

export const useAddLogistics = (props: AddLogisticsProps) => {
  const { id, record, onReload, ...rest } = props;
  const [visible, setVisible] = useState(false);
  const [logisticsResourceList, setLogisticsResourceList] = useState<
    LogisticsResourceItemDTO[]
  >([]);

  const { mutate: addUserLogistics } = useMutation(tmsAddUserLogistics);
  const { mutate: editUserLogistics } = useMutation(tmsEditUserLogistics);

  const [form] = Form.useForm<any>();

  const findLogisticsResourceItem = useCallback(
    (logisticsCode?: string) => {
      return logisticsResourceList.find(
        (item) => item.logisticsCode === logisticsCode,
      );
    },
    [logisticsResourceList],
  );

  const onSelectChange = useCallback(
    (logisticsResourceId: string) => {
      const { logisticsName, logisticsCode } =
        findLogisticsResourceItem(logisticsResourceId) || {};
      form.setFieldsValue({
        logisticsResourceNo: logisticsCode,
      });
    },
    [findLogisticsResourceItem, form],
  );

  const getLogisticsResourceList = useCallback(async () => {
    const res = await tmsQueryLogisticsResourcesList({
      page: 1,
      pageSize: 999,
      enable: 1,
    });
    if (res.success && res.data) {
      const { list } = res.data;
      setLogisticsResourceList(list);
    }
  }, []);

  const handleEchoValues = useCallback(() => {
    const {
      logisticsResourceNo,
      logisticsName,
      logisticsNo,
      payType,
      keyWords,
    } = record || {};
    const values = {
      logisticsResource: logisticsResourceNo,
      logisticsResourceNo,
      logisticsName,
      logisticsNo,
      payType,
      keyWords,
    };
    form.setFieldsValue(values);
  }, [form, record]);

  const showModal = useCallback(() => {
    setVisible(true);
    getLogisticsResourceList();
    if (id) {
      handleEchoValues();
    }
  }, [getLogisticsResourceList, handleEchoValues, id]);

  const handleCancel = useCallback(() => {
    form.resetFields();
    setVisible(false);
  }, [form]);

  const handleOk = useCallback(() => {
    form.validateFields().then(async (values) => {
      const { logisticsResource, ...rest } = values || {};
      const {
        logisticsName: logisticsResourceName,
        logisticsLogoUrl: logisticsResourceLogoUrl,
      } = findLogisticsResourceItem(logisticsResource) || {};
      const params = {
        ...rest,
        logisticsResourceName,
        logisticsResourceLogoUrl,
        id: id ? id : undefined,
      };
      const api = id ? editUserLogistics : addUserLogistics;
      const res = await api(params);
      if (res.success) {
        msgSuccess(`${id ? '编辑' : '新增'}成功`);
        handleCancel();
        onReload();
      }
    });
  }, [
    addUserLogistics,
    editUserLogistics,
    findLogisticsResourceItem,
    form,
    handleCancel,
    id,
    onReload,
  ]);

  return {
    id,
    visible,
    form,
    logisticsResourceList,
    showModal,
    handleOk,
    handleCancel,
    onSelectChange,
    ...rest,
  };
};
