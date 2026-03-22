import type { Key } from 'react';
import { useEffect, useState, useCallback } from 'react';
import type { VolumeInfo } from '../types';
import type { FormInstance } from '@slt/base-ui';
import { Form, message } from '@slt/base-ui';

type Props = {
  form: FormInstance;
};

export const useEditableTable = (props: Props) => {
  const { form } = props;

  const isVolume = Form.useWatch('isVolume', form);

  const isbn = Form.useWatch('isbn', form);

  const [dataSource, setDataSource] = useState<VolumeInfo[]>([]);

  const [selectedRowKeys, setSelectedRowKeys] = useState<Key[]>([]);

  const [newVolumeIndex, setNewVolumeIndex] = useState<number>(1);

  useEffect(() => {
    if (isbn) {
      setDataSource(
        (prev) =>
          prev?.map((item) => ({
            ...item,
            booksIsbn: isbn,
          })),
      );
    }
  }, [isbn]);

  const onVolumeTableChange = useCallback((newDataSource: VolumeInfo[]) => {
    setDataSource(newDataSource);
  }, []);

  const onAddVolume = useCallback(() => {
    setDataSource((prev) => [
      ...prev,
      {
        booksIsbn: isbn,
        volumeName: undefined,
        volumeNo: undefined,
        id: `new-${newVolumeIndex}`,
      },
    ]);
    setNewVolumeIndex((prev) => prev + 1);
  }, [isbn, newVolumeIndex]);

  const onSelectedRowKeys = useCallback((keys: Key[]) => {
    setSelectedRowKeys(keys);
  }, []);

  const onDeleteVolume = useCallback(() => {
    setDataSource((prev) =>
      prev.filter((item) => !selectedRowKeys.includes(item.id)),
    );
  }, [selectedRowKeys]);

  return {
    dataSource,
    selectedRowKeys,
    onVolumeTableChange,
    onAddVolume,
    onDeleteVolume,
    onSelectedRowKeys,
  };
};
