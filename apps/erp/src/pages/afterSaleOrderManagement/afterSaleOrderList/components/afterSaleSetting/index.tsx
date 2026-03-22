/***
 * @description: 售后设置
 * @lastModify: 2025/8/7 15:31
 */
import React, { useMemo, useState } from 'react';
import {
  Form,
  Typography,
  Modal,
  SettingOutlined,
  Tooltip,
  Tabs,
  type TabsProps,
} from '@slt/base-ui';
import AfterSaleSettingPublish from './AfterSaleSetting';
import { type AfterSalesSettingProps, AfterSaleSettingEnum } from './type';
import { AuthSetting } from './AuthSetting';
import AutoUploadRemark from './AutoUploadRemark';
import OtherSetting from './OtherSetting';

type Props = {
  message?: string;
  title?: string;
  authId?: string;
};

export const AfterSaleSetting: React.FC<Props> = (props: Props) => {
  const { authId } = props;
  const [open, setOpen] = useState(false);
  const [activeKey, setActiveKey] = useState(AfterSaleSettingEnum.推送设置);
  const [form] = Form.useForm<AfterSalesSettingProps>();
  const getModalProps = useMemo(() => {
    return {
      form,
      cb: () => {
        setOpen(false);
      },
    };
  }, [form]);
  const items: TabsProps['items'] = [
    {
      key: AfterSaleSettingEnum.推送设置,
      label: '推送设置',
      children: <AfterSaleSettingPublish {...getModalProps} />,
    },
    {
      key: AfterSaleSettingEnum.授权设置,
      label: '授权设置',
      children: <AuthSetting {...getModalProps} />,
    },
    {
      key: AfterSaleSettingEnum.备注设置,
      label: '备注设置',
      children: <AutoUploadRemark {...getModalProps} />,
    },
    {
      key: AfterSaleSettingEnum.其他设置,
      label: '其他设置',
      children: <OtherSetting {...getModalProps} />,
    },
  ];
  const classNames = {
    className: activeKey === AfterSaleSettingEnum.授权设置 ? 'hidden' : '',
  };
  return (
    <>
      <Typography.Link
        authId={authId}
        onClick={() => {
          setOpen(!open);
        }}
        className="flex items-center !p-xs"
      >
        <Tooltip title="售后设置">
          <SettingOutlined className="text-[16px]" />
        </Tooltip>
      </Typography.Link>
      <Modal
        size="xxl"
        type="edit"
        title="售后设置"
        open={open}
        onOk={() => {
          form.submit();
        }}
        okButtonProps={classNames}
        cancelButtonProps={classNames}
        onCancel={() => setOpen(false)}
      >
        <Tabs
          tabPosition="left"
          destroyInactiveTabPane
          defaultActiveKey={AfterSaleSettingEnum.推送设置}
          onChange={(v) => setActiveKey(v as AfterSaleSettingEnum)}
          items={items}
        />
      </Modal>
    </>
  );
};

export default AfterSaleSetting;
