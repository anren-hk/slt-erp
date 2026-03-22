import {
  Alert,
  Flex,
  Modal,
  msgSuccess,
  Switch,
  TableOperationGroup,
  Typography,
  type ModalRef,
} from '@slt/base-ui';
import { parseJSON } from '@slt/base-utils';
import type { BizTableColumnType } from '@slt/biz-ui';
import {
  hubDockingErpDownloadCategory,
  type HubDockingERPPageDTO,
} from '@slt/services';
import { GoodsAutoPushModal } from './components/GoodsAutoPushModal';
import { isNil } from 'lodash-es';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { net } from '@slt/net';
import { PickingUpErpGoods } from '@/components/biz';
import { authIdsMap } from '@/constants/authIds';

export enum AuthorizeStates {
  '未授权' = 0,
  '已授权' = 1,
  '已过期' = 2,
}

export const useColumns = (props: {
  handleModify: (record: {
    id: string;
    status: number;
    config: string;
  }) => Promise<void>;
  isModifyMutating: boolean;
  handleAuthorize: (record: { id: string }) => Promise<void>;
  containerRef: React.RefObject<HTMLDivElement>;
}) => {
  const { handleModify, handleAuthorize, isModifyMutating, containerRef } =
    props;
  const { openTab } = useOpenTab();

  const columns: BizTableColumnType<HubDockingERPPageDTO>[] = [
    {
      title: '三方系统名称',
      dataIndex: 'erpName',
      key: 'erpName',
    },
    {
      title: '授权主体名称',
      dataIndex: 'authorizeEntityName',
      key: 'authorizeEntityName',
    },
    {
      title: '授权主体编码',
      dataIndex: 'authorizeEntityCode',
      key: 'authorizeEntityCode',
    },
    {
      title: '授权状态',
      dataIndex: 'authorizeStatus',
      key: 'authorizeStatus',
      render: (value: number) => {
        const type = {
          未授权: undefined,
          已授权: 'success',
          已过期: 'danger',
        }[AuthorizeStates[value]];

        return (
          <Typography.Text type={type as 'success' | 'danger' | undefined}>
            {AuthorizeStates[value]}
          </Typography.Text>
        );
      },
    },
    {
      title: '授权到期时间',
      dataIndex: 'authorizeExpiredTime',
      key: 'authorizeExpiredTime',
      width: 'time',
    },
    {
      title: '启用状态',
      dataIndex: 'status',
      key: 'status',
      render: (value: number, record) => {
        return (
          <Switch
            onChange={async (checked) => {
              await handleModify({
                ...record,
                status: checked ? 1 : 0,
              });
            }}
            loading={isModifyMutating}
            checked={value === 1}
            checkedChildren="启用"
            unCheckedChildren="停用"
          />
        );
      },
    },
    {
      title: '自动推送商品',
      dataIndex: 'autoPushGoods',
      key: 'autoPushGoods',
      render: (_, record) => {
        const { autoPushGoodsToErp, autoDownloadErpGoods } =
          parseJSON<{
            autoPushGoodsToErp: boolean;
            autoDownloadErpGoods: boolean;
          }>(record.config, 'object') ?? {};

        if (isNil(autoPushGoodsToErp)) {
          return '-';
        }
        return (
          <Switch
            onChange={async (checked) => {
              await handleModify({
                ...record,
                config: JSON.stringify({
                  autoPushGoodsToErp: checked,
                  autoDownloadErpGoods,
                }),
              });
            }}
            loading={isModifyMutating}
            checked={autoPushGoodsToErp}
            checkedChildren="启用"
            unCheckedChildren="停用"
          />
        );
      },
    },
    {
      title: '自动抓取商品',
      dataIndex: 'autoDownloadErpGoods',
      key: 'autoDownloadErpGoods',
      render: (value: number, record) => {
        const { autoDownloadErpGoods, autoPushGoodsToErp } =
          parseJSON<{
            autoDownloadErpGoods: boolean;
            autoPushGoodsToErp: boolean;
          }>(record.config, 'object') ?? {};
        if (isNil(autoDownloadErpGoods)) {
          return '-';
        }
        return (
          <>
            <Switch
              onChange={(checked) => {
                if (
                  record?.authorizeStatus !== (AuthorizeStates.已授权 as number)
                ) {
                  Modal.confirm({
                    title: '温馨提示',
                    closable: true,
                    content:
                      '当前三方ERP暂未授权,或者授权已到期,请先授权后再操作',
                    onOk: () => {
                      void handleAuthorize({ id: record?.id });
                    },
                    okText: '前往授权',
                  });
                  return;
                }

                Modal.confirm({
                  title: autoDownloadErpGoods ? '提示' : '开启自动抓取商品',
                  closable: true,
                  getContainer: containerRef.current || document.body,
                  width: 600,
                  content: (
                    <Flex vertical>
                      {autoDownloadErpGoods ? (
                        <Typography.Text>
                          确认关闭自动抓取商品吗？
                        </Typography.Text>
                      ) : (
                        <>
                          {' '}
                          <Typography.Text>
                            开启自动抓取商品前，请先确认以下信息:
                          </Typography.Text>
                          <Flex gap={2}>
                            <Typography.Text>
                              1、商品抓取设置中字段对应关系是否设置，避免同步信息有误
                            </Typography.Text>
                            <Typography.Link
                              onClick={() => {
                                openTab(
                                  routerMap.captureProductConfiguration.route,
                                  {
                                    search: {
                                      tabKey: record.id,
                                    },
                                  },
                                );
                              }}
                            >
                              抓取商品设置
                            </Typography.Link>
                          </Flex>
                          <Typography.Text>
                            2、开启后，系统
                            <Typography.Text className="text-error">
                              每20分钟
                            </Typography.Text>
                            抓取最近
                            <Typography.Text className="text-error">
                              30分钟
                            </Typography.Text>
                            内存在
                            <Typography.Text className="text-error">
                              新增/修改
                            </Typography.Text>
                            的商品数据
                          </Typography.Text>
                        </>
                      )}
                    </Flex>
                  ),
                  onOk: async () => {
                    await handleModify({
                      ...record,
                      config: JSON.stringify({
                        autoDownloadErpGoods: checked,
                        autoPushGoodsToErp,
                      }),
                    });
                  },
                  okText: autoDownloadErpGoods ? '确定' : '已设置，继续开启',
                });
              }}
              loading={isModifyMutating}
              checked={autoDownloadErpGoods}
              checkedChildren="启用"
              unCheckedChildren="停用"
            />
          </>
        );
      },
    },
    {
      title: '操作',
      dataIndex: 'action',
      key: 'action',
      width: 'action',
      render: (_, record) => {
        return (
          <TableOperationGroup
            actionColWidth={240}
            operationList={[
              {
                label: (
                  <Typography.Link
                    onClick={() => handleAuthorize({ id: record.id })}
                  >
                    授权
                  </Typography.Link>
                ),
                key: 'auth',
                show: true,
              },
              {
                label: <GoodsAutoPushModal record={record} />,
                key: 'pushGoods',
                show: true,
              },
              {
                label: (
                  <PickingUpErpGoods
                    dockingId={record.id}
                    isDefaultFirstErpSource={false}
                    onBeforeTriggerHandle={() => {
                      if (
                        record?.authorizeStatus !==
                        (AuthorizeStates.已授权 as number)
                      ) {
                        Modal.confirm({
                          title: '温馨提示',
                          closable: true,
                          content:
                            '当前三方ERP暂未授权,或者授权已到期,请先授权后再操作',
                          onOk: () => {
                            void handleAuthorize({ id: record?.id });
                          },
                        });
                        return false;
                      }
                      return true;
                    }}
                  />
                ),
                authId: authIdsMap.externalSystemConnection.captureProducts,
                key: 'pickingUpErpGoods',
                show: true,
              },
              {
                label: (
                  <Typography.Link
                    onClick={() => {
                      openTab(routerMap.captureProductConfiguration.route, {
                        search: {
                          tabKey: record.id,
                        },
                      });
                    }}
                  >
                    抓取商品设置
                  </Typography.Link>
                ),
                key: 'goodsSetting',
                authId:
                  authIdsMap.externalSystemConnection.captureProductsSetting,
                show: true,
              },
              {
                label: (
                  <Typography.Link
                    onClick={() => {
                      Modal.confirm({
                        title: '抓取商品类目',
                        width: 720,
                        icon: <></>,
                        closable: true,
                        content: (
                          <>
                            <Alert
                              description={
                                <Flex vertical>
                                  <Typography.Text>
                                    商品类目抓取说明:
                                  </Typography.Text>
                                  <Typography.Text>
                                    1、书链通自建类目仅支持4级，抓取时仅抓取聚水潭前4级类目的所有类目
                                  </Typography.Text>
                                  <Typography.Text>
                                    2、如果书链通同级类目中已经存相同名称的类目，则该类目则不会抓取
                                  </Typography.Text>
                                  <Typography.Text className="text-error">
                                    3、如果没有抓取聚水潭商品类目，直接抓取商品，则系统会将商品中的类目信息抓取到系统中
                                  </Typography.Text>
                                  <Typography.Text>
                                    4、系统仅抓取聚水潭中"启用"状态下的类目
                                  </Typography.Text>
                                </Flex>
                              }
                            />
                          </>
                        ),

                        onOk: async () => {
                          const response = await net.fetch(
                            hubDockingErpDownloadCategory({
                              erpDockingId: record.id,
                            }),
                          );
                          if (response.success) {
                            msgSuccess('抓取成功');
                          }
                        },
                        okText: '立即抓取',
                      });
                    }}
                  >
                    抓取商品类目
                  </Typography.Link>
                ),
                key: 'captureProductCategories',
                authId:
                  authIdsMap.externalSystemConnection.captureProductCategories,
                show: true,
              },
            ]}
          />
        );
      },
    },
  ];

  return { columns };
};
