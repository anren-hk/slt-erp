import React, { useCallback, useMemo, useState } from 'react';
import { Form, msgSuccess, msgWarn } from '@slt/base-ui';
import type {
  AddOrEditCustomerFormValues,
  AddOrEditCustomerModalProps,
  BusinessUserFormValues,
} from './AddOrEditCustomerModal.types';
import { encryptLoginPwd } from '@slt/utils';
import {
  customerManageCreate,
  customerManageUpdate,
  customerManageUpdateBusinessPerson,
} from '@slt/services';
import type { BusinessUserDTO, BusinessUserParams } from '@slt/services';
import { isEmpty } from 'lodash-es';

const userKeys: (keyof BusinessUserFormValues)[] = [
  'businessManagerUser',
  'businessSpecialistUser',
  'productOperationsUser',
  'technicalSupportUser',
];

export const useAddOrEditCustomerModal = (
  params: AddOrEditCustomerModalProps,
) => {
  const { type, record, tableRef, reload } = params;
  const { id: recordId = 0 } = record || {};
  const { isEdit, isBatch } = useMemo(() => {
    return {
      isEdit: type === 'edit',
      isBatch: type === 'batch',
    };
  }, [type]);

  const [form] = Form.useForm<AddOrEditCustomerFormValues>();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleEchoBusinessUser = useCallback((record: BusinessUserDTO) => {
    const echoValues = userKeys.reduce((total: BusinessUserFormValues, key) => {
      const idKey = `${key}Id` as keyof BusinessUserDTO;
      const nameKey = `${key}Name` as keyof BusinessUserDTO;
      const { [idKey]: userId = '', [nameKey]: userName = '' } = record;
      total[key] =
        userName && Number(userId)
          ? { label: userName, value: userId }
          : undefined;

      return total;
    }, {});

    return echoValues;
  }, []);

  const handleSaveBusinessUser = useCallback(
    (values: BusinessUserFormValues) => {
      const params = userKeys.reduce((total: BusinessUserParams, key) => {
        const idKey = `${key}Id` as keyof BusinessUserParams;
        if (values?.[key]?.value) {
          total[idKey] = values[key]?.value + '';
        }
        return total;
      }, {});

      return params;
    },
    [],
  );

  const handleInit = useCallback(() => {
    if (isBatch) {
      const ids = tableRef?.current?.getSelectedRows()?.selectedRowKeys || [];
      if (!ids.length) {
        msgWarn('请至少勾选一条数据');
        return;
      }
    }

    setOpen(true);
    if (isEdit && record) {
      // 编辑
      const { loginName, tenantName } = record;
      const businessUsers = handleEchoBusinessUser(record);
      form.setFieldsValue({
        loginName,
        tenantName,
        ...businessUsers,
      });
    } else {
      // 新增 | 批量修改业务人员
      form.resetFields();
    }
  }, [isEdit, isBatch, form, record, tableRef, handleEchoBusinessUser]);

  const handleCancel = useCallback(() => {
    setOpen(false);
  }, []);

  const handleSuccess = useCallback(() => {
    handleCancel();
    reload?.();
  }, [handleCancel, reload]);

  const handleAdd = useCallback(
    async (values: AddOrEditCustomerFormValues) => {
      const {
        password = '',
        businessManagerUser,
        businessSpecialistUser,
        productOperationsUser,
        technicalSupportUser,
        ...rest
      } = values;
      const businessUserParams = handleSaveBusinessUser({
        businessManagerUser,
        businessSpecialistUser,
        productOperationsUser,
        technicalSupportUser,
      });
      const params = {
        ...rest,
        ...businessUserParams,
        password: encryptLoginPwd(password),
      };
      setLoading(true);
      const res = await customerManageCreate(params).finally(() => {
        setLoading(false);
      });
      const { success } = res;
      if (success) {
        handleSuccess();
      }
    },
    [handleSuccess, handleSaveBusinessUser],
  );

  const handleSingleEdit = useCallback(
    async (values: AddOrEditCustomerFormValues) => {
      const { loginName, tenantName, ...rest } = values;
      const businessUserParams = handleSaveBusinessUser(rest);
      const params = {
        ...businessUserParams,
        loginName,
        tenantName,
        tenantId: recordId,
      };
      setLoading(true);
      const res = await customerManageUpdate(params).finally(() => {
        setLoading(false);
      });
      const { success } = res;
      if (success) {
        msgSuccess('操作成功');
        handleSuccess();
      }
    },
    [recordId, handleSuccess, handleSaveBusinessUser],
  );

  const handleBatchUpdate = useCallback(
    async (values: AddOrEditCustomerFormValues) => {
      const allUnSelected = Object.values(values).every(
        (item) => !item || isEmpty(item),
      );
      if (allUnSelected) {
        // 所有业务人员均未修改，直接关闭弹窗
        handleCancel();
        return;
      }

      const businessUserParams = handleSaveBusinessUser(values);
      const ids = tableRef?.current?.getSelectedRows()?.selectedRowKeys || [];
      const params = {
        ...businessUserParams,
        tenantIds: ids.join(),
      };
      setLoading(true);
      const res = await customerManageUpdateBusinessPerson(params).finally(
        () => {
          setLoading(false);
        },
      );
      const { success } = res;
      if (success) {
        msgSuccess('操作成功');
        handleSuccess();
      }
    },
    [tableRef, handleSuccess, handleCancel, handleSaveBusinessUser],
  );

  const handleFinish = useCallback(
    async (values: AddOrEditCustomerFormValues) => {
      if (isEdit) {
        // 单条更新
        handleSingleEdit(values);
      } else if (isBatch) {
        // 批量更新
        handleBatchUpdate(values);
      } else {
        // 新增
        handleAdd(values);
      }
    },
    [isEdit, isBatch, handleAdd, handleSingleEdit, handleBatchUpdate],
  );

  return {
    ...params,
    open,
    isEdit,
    form,
    isBatch,
    loading,
    setOpen,
    handleInit,
    handleCancel,
    handleFinish,
  };
};
