import {
  ConfigForm,
  EyeOutlined,
  Flex,
  Form,
  FullSpin,
  msgInfo,
  msgSuccess,
  Tag,
  Typography,
} from '@slt/base-ui';
import { useEnterpriseInfo } from './hooks/useEnterpriseInfo';
import type { AuthStatusTypeEnum, EnterpriseInfoFormValuesType } from './type';
import {
  authStatusTagsInfo,
  CompanyAuthenticationStatusEnum,
} from './constants';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import type { RequestIacTenantUpdateParams } from '@slt/services';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { useCallback, useEffect, useMemo } from 'react';
import { baseInfoList, getCertificationInfoList } from './formConfig';
import { FormLayout } from '@/layout/formLayout/FormLayout';
import type { FormItemOptions } from '@/layout/formLayout/types';
import { createStyles } from 'antd-style';
import { useActions } from '@/store/system';

const { Link } = Typography;

function EnterpriseInfo() {
  const [form] = Form.useForm<EnterpriseInfoFormValuesType>();
  const { styles } = useStyles();
  const {
    enterpriseDataReload,
    enterpriseData,
    authenticationInfo,
    authenticationInfoReload,
    formInitialValues,
    getIsSameAndParams,
    enterpriseInfoUpdate,
  } = useEnterpriseInfo();
  const { openTab } = useOpenTab();

  const { updateFormValueToLatest } = useActions();

  useTabRefresh({
    refreshFunc: () => void authenticationInfoReload(),
  });

  useEffect(() => {
    if (formInitialValues) {
      form.setFieldsValue(formInitialValues);
    }
  }, [formInitialValues, form]);

  const handleFormSubmit = async (values: EnterpriseInfoFormValuesType) => {
    const { isSame, params } = getIsSameAndParams(values);
    if (isSame) {
      msgInfo('请勿重复保存');
    } else {
      const res = await enterpriseInfoUpdate(
        params as RequestIacTenantUpdateParams,
      );
      if (res.data) {
        msgSuccess('保存成功');
        updateFormValueToLatest();
        void enterpriseDataReload();
      }
    }
  };

  const handleToAuth = useCallback(
    (authType: number, status: AuthStatusTypeEnum, authId: string) => {
      if (!enterpriseData) {
        return;
      }

      const route =
        authType === 1
          ? routerMap.enterpriseRealNameAuth.route
          : routerMap.platformSupplyAuth.route;
      openTab(route, {
        tabSearch: {
          tenantId: enterpriseData.id,
          authId,
          authStatus: status,
          hasEnterpriseAuth:
            authenticationInfo?.companyAuthenticationStatus ===
            CompanyAuthenticationStatusEnum.已认证,
        },
      });
    },
    [enterpriseData, authenticationInfo, openTab],
  );

  const getAuthTagInfo = useCallback(
    (
      status: AuthStatusTypeEnum | undefined,
      authId: string | undefined,
      authType: number,
    ) => {
      if (status === undefined || authId === undefined) {
        return null;
      }

      const tagInfo = authStatusTagsInfo[status];
      if (!tagInfo) {
        return null;
      }
      return (
        <>
          <Tag color={tagInfo.color}>{tagInfo.text}</Tag>
          <Link
            className="ml-lg pt-xxs"
            onClick={() => handleToAuth(authType, status, authId)}
          >
            <EyeOutlined className="mr-xxs" />
            {tagInfo.operationText}
          </Link>
        </>
      );
    },
    [handleToAuth],
  );

  const formItemList: FormItemOptions[] = useMemo(() => {
    return [
      {
        key: 'baseInfo',
        href: '#baseInfo',
        title: '基本信息',
        itemElement: <ConfigForm proportion={3} list={baseInfoList} />,
      },
      {
        key: 'certificationInfo',
        href: '#certificationInfo',
        title: '认证信息',
        itemElement: (
          <ConfigForm
            proportion={3}
            list={getCertificationInfoList({
              getAuthTagInfo,
              authenticationInfo,
            })}
          />
        ),
      },
    ];
  }, [getAuthTagInfo, authenticationInfo]);

  return !formInitialValues ? (
    <Flex className="h-full w-full flex-1" vertical>
      <FullSpin spinning />
    </Flex>
  ) : (
    <FormLayout
      formItemList={formItemList}
      formProps={{
        form,
        enableUnsavedWarning: true,
        id: 'enterpriseInfo',
        className: styles.enterprise_info_form,
        initialValues: formInitialValues,
        onFinish: (values: EnterpriseInfoFormValuesType) =>
          void handleFormSubmit(values),
      }}
    />
  );
}

export default EnterpriseInfo;

const useStyles = createStyles(({ css, prefixCls }) => ({
  enterprise_info_form: css`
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
