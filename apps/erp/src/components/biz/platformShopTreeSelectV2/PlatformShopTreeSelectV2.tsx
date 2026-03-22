import { useMemo } from 'react';
import clsx from 'clsx';
import { AppstoreOutlined, Form, Select } from '@slt/base-ui';
import { CustomSelectModal, GroupByLetterCheckboxList } from '@slt/biz-ui';
import {
  TabsTypeEnum,
  usePlatformShopTreeSelect,
  type Props,
} from './usePlatformShopTreeSelect';
import { PlatformShopCheckboxList } from './components/PlatformShopCheckboxList';

const searchFormItemNode = (
  <Form.Item label="" name="enable" initialValue={1}>
    <Select
      style={{ width: 110 }}
      options={[
        {
          label: '启用店铺',
          value: 1,
        },
        {
          label: '停用店铺',
          value: 0,
        },
      ]}
    />
  </Form.Item>
);

export const PlatformShopTreeSelectV2 = (props: Props) => {
  const {
    className,
    customSelectModalRef,
    activeKey,
    selectedKeys,
    checkAll,
    indeterminate,
    groupedOptions,
    shopTreeList,
    isShopListLoading,
    isShopTreeListLoading,
    showModal,
    onOk,
    onCancel,
    onTabChange,
    onSearch,
    onCheckAllChange,
    onInvertSelect,
    onCheckboxChange,
    onGroupCheckboxChange,
  } = usePlatformShopTreeSelect(props);

  const tabsOptions = useMemo(() => {
    return [
      {
        label: '按字母顺序展示',
        value: TabsTypeEnum.ByLetter,
        children: (
          <GroupByLetterCheckboxList
            loading={isShopListLoading}
            groupedOptions={groupedOptions}
            selectedKeys={selectedKeys}
            onCheckboxChange={onCheckboxChange}
          />
        ),
      },
      {
        label: '按平台展示',
        value: TabsTypeEnum.ByPlatform,
        children: (
          <PlatformShopCheckboxList
            loading={isShopTreeListLoading}
            shopTreeList={shopTreeList}
            selectedKeys={selectedKeys}
            onCheckboxChange={onCheckboxChange}
            onGroupCheckboxChange={onGroupCheckboxChange}
          />
        ),
      },
    ];
  }, [
    groupedOptions,
    isShopListLoading,
    isShopTreeListLoading,
    onCheckboxChange,
    onGroupCheckboxChange,
    selectedKeys,
    shopTreeList,
  ]);

  return (
    <>
      <AppstoreOutlined
        onClick={showModal}
        className={clsx('cursor-pointer text-lg !text-[#8c8c8c]', className)}
      />
      <CustomSelectModal
        title="选择店铺"
        ref={customSelectModalRef}
        tabsOptions={tabsOptions}
        searchFormItemNode={searchFormItemNode}
        activeKey={activeKey}
        checkAll={checkAll}
        indeterminate={indeterminate}
        selectedLength={selectedKeys?.length}
        onTabChange={onTabChange}
        onSearch={onSearch}
        onCheckAllChange={onCheckAllChange}
        onInvertSelect={onInvertSelect}
        onOk={onOk}
        onCancel={onCancel}
      />
    </>
  );
};
