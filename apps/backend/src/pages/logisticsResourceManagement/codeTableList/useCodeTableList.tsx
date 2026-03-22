import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CodeItemDTO } from '@slt/services';
import {
  tmsEditPlatformShippingCode,
  tmsEditWaybillCode,
  tmsQueryPlatformShippingCodeList,
  tmsQueryWaybillCodeList,
} from '@slt/services';
import { msgSuccess, msgWarn, useAuthProps } from '@slt/base-ui';
import type { CodeTableListProps } from '../types';
import { CodeType } from '../constants';

export const useCodeTableList = (props: CodeTableListProps) => {
  const { logisticsResourcesId, ...rest } = props;

  const [codeType, setCodeType] = useState(CodeType.DeliveryCode);
  const [dataSource, setDataSource] = useState<CodeItemDTO[]>([]);
  const [selectedRow, setSelectedRow] = useState<CodeItemDTO | null>(null);
  const [currentRow, setCurrentRow] = useState<CodeItemDTO | null>(null);

  const { hasAuth: canEdit } = useAuthProps({
    authId: '2086',
  });

  const isDeliveryCode = useMemo(
    () => codeType === CodeType.DeliveryCode,
    [codeType],
  );

  const getDataSource = useCallback(
    async (logisticsResourcesId: string) => {
      const api = isDeliveryCode
        ? tmsQueryPlatformShippingCodeList
        : tmsQueryWaybillCodeList;
      const res = await api(logisticsResourcesId);
      if (res.success) {
        setSelectedRow(null);
        setCurrentRow(null);
        setDataSource(res?.data || []);
      }
    },
    [isDeliveryCode],
  );

  const onReset = useCallback(() => {
    setDataSource([]);
    setCodeType(CodeType.DeliveryCode);
    setSelectedRow(null);
    setCurrentRow(null);
  }, []);

  useEffect(() => {
    if (logisticsResourcesId) {
      getDataSource(logisticsResourcesId);
    } else {
      onReset();
    }
  }, [getDataSource, logisticsResourcesId, onReset]);

  const onTabChange = (value: string) => {
    if (!logisticsResourcesId) {
      msgWarn('请先选择物流资源');
      return;
    }

    onReset();
    setCodeType(value as CodeType.DeliveryCode);
  };

  const onReload = useCallback(() => {
    if (logisticsResourcesId) {
      getDataSource(logisticsResourcesId);
    }
  }, [getDataSource, logisticsResourcesId]);

  const handleInputOnBlur = useCallback(async () => {
    if (currentRow) {
      const { id, platformShippingCode, waybillCode } = currentRow || {};

      const params: {
        id?: string;
        platformShippingCode?: string;
        waybillCode?: string;
      } = {
        id,
      };
      if (isDeliveryCode) {
        params.platformShippingCode = platformShippingCode;
      } else {
        params.waybillCode = waybillCode;
      }

      const api = isDeliveryCode
        ? tmsEditPlatformShippingCode
        : tmsEditWaybillCode;
      const res = await api(params);
      if (res.success) {
        msgSuccess('编辑成功');
        onReload();
      }
    }
  }, [currentRow, isDeliveryCode, onReload]);

  const onRowDataChange = useCallback(
    (row: CodeItemDTO, list: CodeItemDTO[]) => {
      setCurrentRow(row);
      setDataSource(list);
    },
    [],
  );

  const onRowClick = useCallback((record: CodeItemDTO) => {
    setSelectedRow(record);
  }, []);

  const handleInputOnFocus = useCallback(() => {
    setCurrentRow(null);
  }, []);

  return {
    logisticsResourcesId,
    codeType,
    isDeliveryCode,
    dataSource,
    selectedRow,
    canEdit,
    onTabChange,
    onReload,
    onRowDataChange,
    onRowClick,
    handleInputOnBlur,
    handleInputOnFocus,
    ...rest,
  };
};
