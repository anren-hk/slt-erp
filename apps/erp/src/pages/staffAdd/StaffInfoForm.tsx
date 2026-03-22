import { useActions } from '@/store/system';
import { Button, Condition, Flex, Form, Menu, Space, Spin } from '@slt/base-ui';
import clsx from 'clsx';
import { useMemo } from 'react';
import { useStyles } from './StaffInfoForm.styles';
import BaseInfoForm from './components/BaseInfoForm';
import { BindBizData } from './components/BindBizData';
import {
  bindDistributorDesc,
  bindShopDesc,
  bindSupplierDesc,
  bindWarehouseDesc,
  staffInfoMenuItems,
} from './constants';
import { useStaffInfoForm } from './hooks/useStaffInfoForm.biz';

type Props = {
  pageType: 'add' | 'edit' | 'detail';
};

const StaffInfoForm = (props: Props) => {
  const { pageType } = props;
  const isDetailPage = pageType === 'detail';
  const isEditPage = pageType === 'edit';

  const {
    basicData,
    basicDataDisabled,
    handleRefreshBasicData,
    form,
    initialValues,
    initialLoading,
    handleFinish,
    handleFinishFailed,
    showBasicDataBind,
    selectedKey,
    handleMenuSelect,
  } = useStaffInfoForm(props);

  const { closeActiveTab } = useActions();
  const { styles } = useStyles();

  // 左侧菜单项
  const menuItems = useMemo(
    () =>
      showBasicDataBind ? staffInfoMenuItems : staffInfoMenuItems.slice(0, 1),
    [showBasicDataBind],
  );

  // 菜单项对应右侧表单内容
  const formContent = useMemo(() => {
    const formNodes = [
      {
        key: 'basicInfo',
        title: '基础信息',
        content: <BaseInfoForm pageType={pageType} form={form} />,
      },
      {
        key: 'bindShop',
        title: '绑定店铺',
        content: (
          <BindBizData
            partitionTitle="绑定店铺"
            partitionDescription={bindShopDesc}
            selectTypeField="wholeShop"
            selectTypeText="店铺"
            checkboxGroupField="shopIds"
            options={basicData.shopList}
            disabled={basicDataDisabled}
            onRefreshClick={handleRefreshBasicData}
          />
        ),
      },
      {
        key: 'bindWarehouse',
        title: '绑定仓库',
        content: (
          <BindBizData
            partitionTitle="绑定仓库"
            partitionDescription={bindWarehouseDesc}
            selectTypeField="wholeWarehouse"
            selectTypeText="仓库"
            checkboxGroupField="warehouseIds"
            options={basicData.warehouseList}
            disabled={basicDataDisabled}
            onRefreshClick={handleRefreshBasicData}
          />
        ),
      },
      {
        key: 'bindDistributor',
        title: '绑定客户',
        content: (
          <BindBizData
            partitionTitle="绑定客户"
            partitionDescription={bindDistributorDesc}
            selectTypeField="wholeDistributor"
            selectTypeText="客户"
            checkboxGroupField="distributorIds"
            options={basicData.distributorList}
            disabled={basicDataDisabled}
            onRefreshClick={handleRefreshBasicData}
          />
        ),
      },
      {
        key: 'bindSupplier',
        title: '绑定供应商',
        content: (
          <BindBizData
            partitionTitle="绑定供应商"
            partitionDescription={bindSupplierDesc}
            selectTypeField="wholeSupplier"
            selectTypeText="供应商"
            checkboxGroupField="supplierIds"
            options={basicData.supplierList}
            disabled={basicDataDisabled}
            onRefreshClick={handleRefreshBasicData}
          />
        ),
      },
    ];

    // 不现实基础数据绑定菜单，也不渲染对应表单组件
    const formContentNodes = showBasicDataBind
      ? formNodes
      : formNodes.slice(0, 1);

    return formContentNodes.map((node) => {
      return (
        <div
          key={node.key}
          className={clsx('h-full w-full overflow-y-auto', {
            hidden: selectedKey !== node.key,
            'bg-white': node.key !== 'basicInfo',
          })}
        >
          {node.content}
        </div>
      );
    });
  }, [
    pageType,
    form,
    basicData.shopList,
    basicData.warehouseList,
    basicData.distributorList,
    basicData.supplierList,
    basicDataDisabled,
    handleRefreshBasicData,
    showBasicDataBind,
    selectedKey,
  ]);

  return (
    <Spin spinning={initialLoading} wrapperClassName={styles.spinContainer}>
      <Form
        id="staffAddBaseForm"
        onFinish={handleFinish}
        onFinishFailed={handleFinishFailed}
        enableUnsavedWarning={!isDetailPage}
        form={form}
        initialValues={{
          loginOpen: false,
          wholeShop: true,
          wholeWarehouse: true,
          wholeDistributor: true,
          wholeSupplier: true,
          ...initialValues,
        }}
        style={{ height: '100%' }}
        disabled={isDetailPage}
        onFieldsChange={(changedFields) => {
          // 监听"设置为登录用户"switch切换
          if (changedFields[0].name[0] === 'loginOpen') {
            const values = form.getFieldsValue();
            if (values.loginOpen) {
              if (!values?.mobile) {
                form.setFieldsValue({ mobile: values?.contactMobile });
              }
              if (!values?.loginName) {
                form.setFieldsValue({ loginName: values?.showName });
              }
            }
          }
        }}
      >
        <Flex vertical justify="space-between" className={styles.formPage}>
          <Flex className="h-[1px]" flex={1}>
            <Menu
              className="mr-xs"
              style={{ width: 120 }}
              mode="inline"
              selectedKeys={[selectedKey]}
              items={menuItems}
              onSelect={handleMenuSelect}
            />
            <Flex className="h-full" flex={1}>
              {formContent}
            </Flex>
          </Flex>

          <Condition visible={!isDetailPage}>
            <Flex justify="flex-end" className={styles.actions}>
              <Space>
                <Button onClick={closeActiveTab} size="large">
                  取消
                </Button>
                <Button type="primary" htmlType="submit" size="large">
                  保存
                </Button>
              </Space>
            </Flex>
          </Condition>
        </Flex>
      </Form>
    </Spin>
  );
};

export default StaffInfoForm;
