import { useActions } from '@/store/system';
import {
  Alert,
  Flex,
  Form,
  FullSpin,
  msgSuccess,
  ConfigForm,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import {
  bossCustomerAuthenticationApplyQuery,
  bossCustomerAuthenticationApplySubmit,
  type RequestCustomerAuthenticationApplySubmitParams,
  type ResponseCustomerAuthenticationApplyQueryData,
} from '@slt/services';
import {
  transformFileUploadData,
  transformFileUploadDataToUrl,
  VerificationTypeEnum,
} from '@slt/utils';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { TabSearchParams } from '../type';
import { getOperationTypeByAuthStatus } from '../utils';
import { FormLayout } from '@/layout/formLayout/FormLayout';
import type { FormItemOptions } from '@/layout/formLayout/types';
import {
  getCommonAuthCompanyInfo,
  getCommonAuthLegalPersonInfo,
} from '../formConfig';
import { createStyles } from 'antd-style';

type CommonAuthProps = {
  /**
   * 1、企业实名认证
   * 2、平台供货认证
   * 3、微信收款
   * 4、金融借贷
   */
  pageType: VerificationTypeEnum;
  tabSearch: TabSearchParams;
};

function CommonAuth(props: CommonAuthProps) {
  const { pageType, tabSearch } = props;
  const [form] = Form.useForm();
  const { styles } = useStyles();
  const [formInitialValues, setFormInitialValues] =
    useState<ResponseCustomerAuthenticationApplyQueryData>();
  const { closeAndRefreshPrevTab } = useActions();
  const detailDataRef = useRef<CommonRecord | null>(null);

  const operationType = useMemo(
    () => getOperationTypeByAuthStatus(tabSearch.authStatus),
    [tabSearch.authStatus],
  );

  const needAuthInfoByEnterpriseAuthStatus = useMemo(() => {
    if (
      pageType === VerificationTypeEnum.平台供货 &&
      tabSearch.hasEnterpriseAuth
    ) {
      return true;
    }
    return false;
  }, [pageType, tabSearch.hasEnterpriseAuth]);

  const { mutate: mutateCustomerAuthenticationAuditUpdate } = useMutation(
    bossCustomerAuthenticationApplySubmit,
  );
  const { mutate: mutateCustomerAuthenticationAuditQuery } = useMutation(
    bossCustomerAuthenticationApplyQuery,
  );

  const handleFormSubmit = async (values: CommonRecord) => {
    try {
      await form.validateFields();
    } catch {
      return;
    }

    const { idCard, ...rest } = values;
    const { back, front } = (idCard as CommonRecord) || {};
    const params: CommonRecord = {
      ...rest,
      id: tabSearch.authId,
      authenticationStatus: tabSearch.authStatus,
      tenantId: tabSearch.tenantId,
      // 人像是反面
      idCardFace: [back],
      idCardNationalEmblem: [front],
    };

    if (detailDataRef.current?.gmtModified) {
      params.gmtModified = detailDataRef.current.gmtModified;
    }

    const newFormValues = transformFileUploadDataToUrl(params, [
      'businessLicense',
      'bookLicense',
      'idCardNationalEmblem',
      'idCardFace',
    ]) as RequestCustomerAuthenticationApplySubmitParams;

    void mutateCustomerAuthenticationAuditUpdate(newFormValues).then((res) => {
      if (res.data) {
        msgSuccess('操作成功');
        closeAndRefreshPrevTab();
      }
    });
  };

  const getAuthInfo = useCallback(
    (id: string, authStatus: number, authType: number) => {
      void mutateCustomerAuthenticationAuditQuery({
        id,
        authStatus,
        authType,
      }).then((res) => {
        if (res.data) {
          const formData = transformFileUploadData(res.data, [
            'businessLicense',
            'bookLicense',
            'idCardNationalEmblem',
            'idCardFace',
          ]);
          const { idCardNationalEmblem, idCardFace, ...restFormData } =
            formData;
          const newFormData: CommonRecord = {
            ...restFormData,
            authenticationType: pageType,
            idCard: {
              front: (idCardNationalEmblem as CommonRecord[])?.[0],
              back: (idCardFace as CommonRecord[])?.[0],
            },
          };

          setFormInitialValues(
            newFormData as ResponseCustomerAuthenticationApplyQueryData,
          );
          detailDataRef.current = newFormData;
          form.setFieldsValue(newFormData);
        }
      });
    },
    [mutateCustomerAuthenticationAuditQuery, form, pageType],
  );

  useEffect(() => {
    if (operationType === 'add' && !needAuthInfoByEnterpriseAuthStatus) {
      const formData: CommonRecord = { authenticationType: pageType };
      setFormInitialValues(
        formData as ResponseCustomerAuthenticationApplyQueryData,
      );
      return;
    }

    getAuthInfo(tabSearch.authId, tabSearch.authStatus, pageType);
  }, [
    operationType,
    pageType,
    getAuthInfo,
    needAuthInfoByEnterpriseAuthStatus,
    tabSearch,
  ]);

  const formItemList: FormItemOptions[] = useMemo(() => {
    return [
      {
        key: 'enterpriseInfo',
        href: '#enterpriseInfo',
        title: '企业信息',
        itemElement: (
          <ConfigForm
            proportion={3}
            list={getCommonAuthCompanyInfo({
              businessLicense: formInitialValues?.businessLicense,
              bookLicense: formInitialValues?.bookLicense,
              operationType,
              pageType,
            })}
          />
        ),
      },
      {
        key: 'legalPerson',
        href: '#legalPerson',
        title: '法人信息',
        itemElement: (
          <ConfigForm
            proportion={3}
            list={getCommonAuthLegalPersonInfo({
              operationType,
            })}
          />
        ),
      },
    ];
  }, [formInitialValues, operationType, pageType]);

  return formInitialValues ? (
    <FormLayout
      formItemList={formItemList}
      rightTopSlot={
        operationType === 'edit' && formInitialValues?.rejectReason ? (
          <Alert
            className="mx-sm mb-sm"
            message={`审核不通过，拒绝原因：${formInitialValues.rejectReason}`}
            type="warning"
            showIcon
          />
        ) : null
      }
      formProps={{
        disabled: operationType === 'view',
        enableUnsavedWarning: operationType !== 'view',
        id: 'receivedBillDetailForm',
        labelWidth: 84,
        className: styles.common_auth_form,
        form,
        initialValues: formInitialValues,
        onFinish: (value: CommonRecord) => void handleFormSubmit(value),
      }}
      showSaveBtn={operationType !== 'view'}
      customSaveText="提交"
    />
  ) : (
    <Flex className="h-full w-full bg-container" vertical>
      <FullSpin spinning />
    </Flex>
  );
}

export default CommonAuth;

const useStyles = createStyles(({ css, prefixCls }) => ({
  common_auth_form: css`
    .${prefixCls}-form-item-vertical {
      margin-left: 12px;
      .${prefixCls}-row {
        .${prefixCls}-form-item-label {
          flex: 0 0 auto !important;
        }
      }
    }
  `,
}));
