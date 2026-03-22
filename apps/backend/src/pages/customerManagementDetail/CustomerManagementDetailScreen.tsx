import {
  Button,
  Descriptions,
  Flex,
  FullSpin,
  Partition,
  Spin,
  Tabs,
} from '@slt/base-ui';
import { BizTable } from '@slt/biz-ui';
import type { BossCustomerManagePageVO } from '@slt/services';
import { useMemo } from 'react';
import { AddOrEditCustomerModal } from '../customerManagement/components/addOrEditCustomerModal/AddOrEditCustomerModal';
import {
  RegisterPortEnum,
  RegisterSourceEnum,
} from '../customerManagement/constants';
import { getColumns } from './columns';
import { useCustomerManagementDetail } from './useCustomerManagementDetail';
import { createStyles } from 'antd-style';

const useStyles = createStyles(({ css, token }) => {
  return {
    tabs_warp: css`
      flex: 1;

      .ant-tabs-content,
      .ant-tabs-tabpane-active {
        height: 100%;
      }
    `,
  };
});

const CustomerManagementDetailScreen = () => {
  const { loading, detailInfo, tenantId, handleGetDetailInfo } =
    useCustomerManagementDetail();
  const { styles } = useStyles();

  const {
    contacts = '-',
    tenantName = '',
    registerSource,
    registerPort,
    gmtCreate = '',
    id = '',
    enable,
    loginName = '',
    expirationDate = '',
    businessManagerUserName = '-',
    businessSpecialistUserName = '-',
    productOperationsUserName = '-',
    technicalSupportUserName = '-',
  } = detailInfo || {};

  const basicInfoColumns = useMemo(() => {
    return [
      {
        key: 'tenantName',
        label: '公司名称',
        children: tenantName,
      },
      {
        key: 'id',
        label: '客户编码',
        children: id,
      },
      {
        key: 'loginName',
        label: '账号名',
        children: loginName,
      },
      {
        key: 'enable',
        label: '账号状态',
        children: enable ? '启用' : '禁用',
      },
      {
        key: 'expirationDate',
        label: '账号到期时间',
        children: expirationDate,
      },
      {
        key: 'businessManagerUserName',
        label: '商务经理',
        children: businessManagerUserName,
      },
      {
        key: 'businessSpecialistUserName',
        label: '商务专员',
        children: businessSpecialistUserName,
      },
      {
        key: 'productOperationsUserName',
        label: '产品运营',
        children: productOperationsUserName,
      },
      {
        key: 'technicalSupportUserName',
        label: '技术支持',
        children: technicalSupportUserName,
      },
    ];
  }, [
    businessManagerUserName,
    businessSpecialistUserName,
    enable,
    expirationDate,
    id,
    loginName,
    productOperationsUserName,
    technicalSupportUserName,
    tenantName,
  ]);

  const behaviorInteract = useMemo(() => {
    return [
      {
        key: 'registerSource',
        label: '客户来源',
        children: registerSource ? RegisterSourceEnum[registerSource] : '-',
      },
      {
        key: 'registerPort',
        label: '注册设备',
        children: registerPort ? RegisterPortEnum[registerPort] : '-',
      },
      {
        key: 'gmtCreate',
        label: '注册时间',
        children: gmtCreate,
      },
    ];
  }, [registerSource, registerPort, gmtCreate]);

  const loginAccountColumns = useMemo(() => getColumns(), []);

  return (
    <Flex vertical className="h-full overflow-y-auto bg-white p-base">
      <FullSpin spinning={loading} />
      <Flex vertical>
        <div className="text-[20px] font-strong">{tenantName}</div>
        <Flex gap="middle" className="mt-sm text-description">
          <span>商务经理：{businessManagerUserName}</span>
          <span>联系人：{contacts}</span>
        </Flex>
      </Flex>
      <Flex gap="middle" className="my-base">
        <AddOrEditCustomerModal
          type="edit"
          modalTitle="修改基础信息"
          record={detailInfo as BossCustomerManagePageVO | undefined}
          reload={handleGetDetailInfo}
        >
          <Button color="primary" variant="outlined">
            修改基础信息
          </Button>
        </AddOrEditCustomerModal>
      </Flex>
      <Tabs
        className={styles.tabs_warp}
        items={[
          {
            key: '1',
            label: '基础信息',
            children: (
              <div>
                <Partition title="基础信息">
                  <Descriptions column={2} items={basicInfoColumns} />
                </Partition>
              </div>
            ),
          },
          {
            key: '2',
            label: '行为互动信息',
            children: (
              <Flex vertical className="h-full">
                <Partition title="行为互动信息">
                  <Descriptions column={2} items={behaviorInteract} />
                </Partition>
                <Partition
                  title="登录账号"
                  className="mt-sm flex-1"
                  wrapperClassName="h-full"
                >
                  <BizTable
                    table={{
                      id: '1731641889',
                      rowKey: 'id',
                      columns: loginAccountColumns,
                    }}
                    search={false}
                    requestConfig={{
                      extraParams: { tenantId },
                      api: { url: '/iac/user/customer/manage/users/page' },
                    }}
                  />
                </Partition>
              </Flex>
            ),
          },
        ]}
      />
    </Flex>
  );
};

export default CustomerManagementDetailScreen;
