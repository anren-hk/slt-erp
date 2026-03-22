import { useMutation, useQuery } from '@slt/net-query';
import {
  bossCustomerAuthenticationInfo,
  iacTenantGet,
  iacTenantUpdate,
} from '@slt/services';
import {
  isSubset,
  transformFileUploadData,
  transformFileUploadDataToUrl,
  transformDateStringToDate,
  transformDateToDateString,
} from '@slt/utils';
import { useCallback, useMemo } from 'react';
import type { EnterpriseInfoFormValuesType } from '../type';
import type { CommonRecord } from '@slt/base-utils';

export const useEnterpriseInfo = () => {
  const { data: enterpriseData, reload: enterpriseDataReload } =
    useQuery(iacTenantGet());
  const { data: authenticationInfo, reload: authenticationInfoReload } =
    useQuery(bossCustomerAuthenticationInfo());

  const { mutate: enterpriseInfoUpdate } = useMutation(iacTenantUpdate);

  /** form表单需要的格式数据 */
  const formInitialValues = useMemo(() => {
    if (!enterpriseData) {
      return undefined;
    }

    const newEnterpriseData: CommonRecord = {
      tenantName: enterpriseData.tenantName,
      contacts: enterpriseData.contacts,
      gmtCreate: enterpriseData.gmtCreate,
      tenantLogo: enterpriseData.tenantLogo,
    };
    return transformFileUploadData(
      transformDateStringToDate(newEnterpriseData, ['gmtCreate']),
      ['tenantLogo'],
    ) as EnterpriseInfoFormValuesType;
  }, [enterpriseData]);

  const getIsSameAndParams = useCallback(
    (values: EnterpriseInfoFormValuesType) => {
      const params = transformFileUploadDataToUrl(
        transformDateToDateString(values, ['gmtCreate']),
        ['tenantLogo'],
      );
      if (!enterpriseData) {
        return {
          isSame: false,
          params,
        };
      }

      const initialValues = {
        tenantName: enterpriseData.tenantName,
        contacts: enterpriseData.contacts,
        gmtCreate: enterpriseData.gmtCreate,
        tenantLogo: enterpriseData.tenantLogo,
      };
      return {
        isSame: isSubset(initialValues, params),
        params,
      };
    },
    [enterpriseData],
  );

  return {
    enterpriseDataReload,
    enterpriseData,
    authenticationInfo,
    authenticationInfoReload,
    formInitialValues,
    getIsSameAndParams,
    enterpriseInfoUpdate,
  };
};
