import React, { useMemo } from 'react';
import { isNil } from 'lodash-es';
import {
  Alert,
  Button,
  CheckCircleFilled,
  Empty,
  Flex,
  GoodsImage,
  Input,
  Modal,
  Radio,
  ReloadOutlined,
  Spin,
  Table,
  TableOperationGroup,
  Tag,
  Tooltip,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import { createStyles } from 'antd-style';
import { useTmallSubAccountAuth } from './useTmallSubAccountAuth';
import type { BasicSubShopQueryDTO } from '@slt/services';
import { ExtStatusColorEnum, ExtStatusEnum } from './constants';

type Props = {
  trigger: React.ReactNode;
};

/**淘宝（天猫）店铺子账号授权 */
export const TmallSubAccountAuthModal = (props: Props) => {
  const { trigger } = props;
  const {
    shopList,
    filterAccountList,
    shopName,
    accountName,
    shopId,
    isShopListLoading,
    isAccountListLoading,
    handleRadioChange,
    handleShopNameChange,
    handleAccountNameChange,
    handleSetDefault,
    handleAuth,
    linkToOperateDoc,
    linkToTmallShop,
    handleQueryShopName,
    handleQueryAccountName,
    afterOpenChange,
    onReload,
  } = useTmallSubAccountAuth();

  const { styles } = useStyle();

  const noAuth = useMemo(() => {
    return (
      <Tooltip
        title={
          <>
            当前子账号没有同意子账号退款权限，请前往
            <Typography.Link onClick={linkToTmallShop}>
              店铺后台-子账号管理
            </Typography.Link>
            中设置。
            <Typography.Link onClick={linkToOperateDoc}>
              查看设置教程
            </Typography.Link>
          </>
        }
      >
        <Typography.Text className="text-orange-6">
          没有子账号退款权限
        </Typography.Text>
      </Tooltip>
    );
  }, [linkToOperateDoc, linkToTmallShop]);

  const columns: Array<TableColumnType<BasicSubShopQueryDTO>> = useMemo(() => {
    return [
      {
        title: '序号',
        key: 'index',
        width: 60,
        render: (value, record, index) => index + 1,
      },
      {
        title: '子账号昵称',
        key: 'subShopNick',
        width: 260,
        render: (value, record) => {
          return (
            <>
              {record?.defaultStatus ? <Tag color="blue">默认</Tag> : null}
              <Typography.Text title={value}>{value}</Typography.Text>
            </>
          );
        },
      },
      {
        title: '授权状态',
        key: 'extStatus',
        width: 150,
        render: (value) => {
          return !isNil(value) ? (
            <Tag color={ExtStatusColorEnum[value]}>{ExtStatusEnum[value]}</Tag>
          ) : (
            '-'
          );
        },
      },
      {
        title: '操作',
        width: 150,
        key: 'action',
        render: (value, record) => {
          const { id, defaultStatus, refundPermission } = record || {};

          if (!refundPermission) {
            return noAuth;
          } else {
            return (
              <TableOperationGroup
                operationList={[
                  {
                    label: (
                      <Typography.Link onClick={() => handleAuth(id)}>
                        授权
                      </Typography.Link>
                    ),
                    key: '1',
                    authId: '',
                    show: true,
                  },
                  {
                    label: (
                      <Typography.Link onClick={() => handleSetDefault(id)}>
                        设为默认
                      </Typography.Link>
                    ),
                    key: '2',
                    authId: '',
                    show: !defaultStatus,
                  },
                ]}
              />
            );
          }
        },
      },
    ];
  }, [handleAuth, handleSetDefault, noAuth]);

  return (
    <Modal
      type="edit"
      size="xl"
      title="淘宝（天猫）店铺子账号授权"
      destroyOnClose
      footer={false}
      wrapClassName={styles.tmallSubAccountAuthModal}
      trigger={trigger}
      afterOpenChange={afterOpenChange}
    >
      <Alert
        showIcon
        type="warning"
        message={
          <>
            淘宝（天猫）店铺同意退款需要子账号授权，
            <Typography.Link onClick={linkToOperateDoc}>
              查看操作文档
            </Typography.Link>
          </>
        }
      />
      <Flex className="mt-base h-[350px] overflow-x-hidden">
        <Flex className="min-w-[280px] bg-fill-quaternary p-base" vertical>
          <Flex className="h-[32px]">
            <Input
              placeholder="搜索店铺名称"
              className="mr-xs"
              value={shopName}
              onChange={handleShopNameChange}
              onPressEnter={handleQueryShopName}
            />
            <Button type="primary" onClick={handleQueryShopName}>
              查询
            </Button>
          </Flex>
          <Flex className="mt-base flex-1 overflow-y-auto" vertical>
            <Spin spinning={isShopListLoading} className="min-h-[40px]">
              <Radio.Group
                value={shopId}
                onChange={handleRadioChange}
                className="flex flex-col gap-xs"
              >
                {shopList?.length > 0
                  ? shopList?.map((item) => {
                      return (
                        <Radio
                          key={item.shopId}
                          value={item.shopId}
                          className={styles.radio_item}
                        >
                          <Flex align="center" justify="space-between">
                            {item.platformLogoUrl ? (
                              <GoodsImage
                                size="small"
                                src={item.platformLogoUrl}
                              />
                            ) : null}
                            <div
                              title={item.shopName}
                              className="ml-xxs line-clamp-1 flex-1"
                            >
                              {item.shopName}
                            </div>
                            {item.hasDefault ? (
                              <Tooltip title="已设置默认退款子账号">
                                <CheckCircleFilled className="text-green-6" />
                              </Tooltip>
                            ) : null}
                          </Flex>
                        </Radio>
                      );
                    })
                  : null}
              </Radio.Group>
            </Spin>
          </Flex>
        </Flex>
        <Flex className="flex-1 p-base pt-0" vertical>
          <Flex>
            <Input
              placeholder="搜索子账号昵称"
              className="mr-xs w-[500px]"
              value={accountName}
              onChange={handleAccountNameChange}
              onPressEnter={handleQueryAccountName}
            />
            <Button type="primary" onClick={handleQueryAccountName}>
              查询
            </Button>
          </Flex>
          <Flex className="mt-base flex-1" vertical>
            <Flex
              justify="end"
              className="mb-xs mr-xxs cursor-pointer select-none text-primary"
              title="刷新"
              onClick={onReload}
            >
              <ReloadOutlined className="mr-[2px]" />
              刷新
            </Flex>
            <Table
              id="1745566261"
              dataSource={filterAccountList}
              columns={columns}
              scroll={{ y: 235 }}
              pagination={false}
              loading={isAccountListLoading}
              size="small"
              locale={{
                emptyText: (
                  <>
                    <Empty
                      description={
                        <Flex vertical>
                          <Typography.Text>
                            当前店铺尚未创建子账号
                          </Typography.Text>
                          <Typography.Link onClick={linkToTmallShop}>
                            去店铺后台创建
                          </Typography.Link>
                        </Flex>
                      }
                    />
                  </>
                ),
              }}
            />
          </Flex>
        </Flex>
      </Flex>
    </Modal>
  );
};

const useStyle = createStyles(({ css, prefixCls }) => {
  return {
    tmallSubAccountAuthModal: css`
      .${prefixCls}-radio-wrapper {
        margin-right: 0;
      }
    `,
    radio_item: css`
      span:nth-of-type(2) {
        width: 100%;
      }
    `,
  };
});
