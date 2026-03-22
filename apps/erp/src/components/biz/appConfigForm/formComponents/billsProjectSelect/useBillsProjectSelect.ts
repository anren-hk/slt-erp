import { Form, msgWarn, type IOption, type ModalRef } from '@slt/base-ui';
import { useCallback, useRef, useState } from 'react';
import type { BillsProjectSelectProps, ModalFormValues } from './types';
import { useMutation } from '@slt/net-query';
import {
  stockPlatformBillCategoryQuery,
  type StockPlatformBillCategoryDTO,
} from '@slt/services';

export const useBillsProjectSelect = (props: BillsProjectSelectProps) => {
  const { platformParams, value, onChange, ...restProps } = props;

  const modalRef = useRef<ModalRef>(null);
  const [form] = Form.useForm<ModalFormValues>();

  const [highLightValue, setHighLightValue] = useState('');
  const [projectList, setProjectList] = useState<
    StockPlatformBillCategoryDTO[]
  >([]);
  const [selectedProjectList, setSelectedProjectList] = useState<IOption[]>([]);

  const { mutate: queryProjectList, isMutating: queryLoading } = useMutation(
    stockPlatformBillCategoryQuery,
  );

  const handleQueryProjectList = useCallback(
    async (search?: string) => {
      if (!platformParams) {
        return;
      }

      const params = {
        categoryName: search || '',
        queryForSelect: true,
        ...platformParams,
      };
      const res = await queryProjectList(params);
      if (res.success && res.data) {
        setProjectList(res.data);
      }
    },
    [platformParams, queryProjectList],
  );

  const handleClickMoreIcon = useCallback(() => {
    modalRef.current?.onOpen();
    form.resetFields();
    setSelectedProjectList(value || []);
    void handleQueryProjectList();
  }, [form, handleQueryProjectList, value]);

  const handleSearch = useCallback(
    (reset: boolean) => {
      const { searchKey = '' } = form.getFieldsValue();
      const search = reset ? '' : searchKey;

      void handleQueryProjectList(search);
      setHighLightValue(search);

      if (reset) {
        form.resetFields(['searchKey']);
      }
    },
    [form, handleQueryProjectList],
  );

  const handleGroupChange = useCallback((value: IOption[]) => {
    setSelectedProjectList((prev) => {
      const newSelectedValues = value.map((r) => r.value);
      const lastTimeSelectedList = prev.filter(
        (r) => !newSelectedValues.includes(r.value),
      );

      return [...lastTimeSelectedList, ...value];
    });
  }, []);

  const handleModalOk = useCallback(() => {
    if (!selectedProjectList.length) {
      msgWarn('请先勾选数据');
      return;
    }

    modalRef.current?.onClose();

    const idList = selectedProjectList.map((r) => r.id);
    const options = projectList.filter((r) => idList.includes(r.id));
    onChange?.(selectedProjectList, options);
  }, [onChange, projectList, selectedProjectList]);

  return {
    ...restProps,
    value,
    platformParams,
    modalRef,
    form,
    projectList,
    highLightValue,
    queryLoading,
    selectedProjectList,
    onChange,
    handleClickMoreIcon,
    handleSearch,
    handleModalOk,
    handleGroupChange,
  };
};
