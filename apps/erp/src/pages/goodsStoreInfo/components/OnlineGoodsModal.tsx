import {
  Alert,
  Flex,
  message,
  Modal,
  msgError,
  Spin,
  Typography,
  type ModalRef,
} from '@slt/base-ui';
import {
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import type { BizTableRef } from '@slt/biz-ui';
import { useRequest } from 'ahooks';
import { net } from '@slt/net';
import {
  basicDistributionBatchOnline,
  basicDistributionOnlineList,
  type DistributionOnlineResultDTO,
} from '@slt/services';
import { useMutation } from '@slt/net-query';
import { CompleteInfoModal } from './completeInfoModal/CompleteInfoModal';
import { InfoTypeEnum } from './completeInfoModal/utils';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { usePlatformSupply } from '../hooks/usePlatformSupply';
import { MarketStatusEnum } from '../utils/enum';
import { useUserInfo } from '@/store/system';

/** 上架商品弹窗 */

const SELECTION_MARKET = 'SLT_MARKET';

export interface OnlineGoodsModalRef {
  startOnline: (id: string) => Promise<void>;
}

interface Props {
  id?: string;
  trigger: ReactNode;
  tableRef?: RefObject<BizTableRef<any>>;
}

export const OnlineGoodsModal = forwardRef<OnlineGoodsModalRef, Props>(
  (props, ref) => {
    const { trigger, tableRef, id: propsId } = props;

    const [data, setData] = useState<DistributionOnlineResultDTO | undefined>();

    const modalRef = useRef<ModalRef>(null);

    const idRef = useRef(propsId);

    const completeCount = data?.completeInfoCount ?? 0;
    const unsatisfiedConditionCount = data?.unsatisfiedConditionCount ?? 0;
    const abnormalProductCount = data?.abnormalProductCount ?? 0;
    const count =
      completeCount + unsatisfiedConditionCount + abnormalProductCount;

    const { mutate: onlineGoodsMutate, isMutating: onlineGoodsMutating } =
      useMutation(basicDistributionBatchOnline);

    const { getPlatformSupply } = usePlatformSupply();

    const { openTab } = useOpenTab();
    const { admin } = useUserInfo() || {};

    const { loading, run, runAsync } = useRequest(
      (params: { ids: string[] }) =>
        net.fetch(basicDistributionOnlineList(params)),
      {
        manual: true,
        onSuccess: (res) => {
          if (res.data) {
            setData(res.data);
          }
        },
      },
    );

    const singleGoodsOnline = async (id: string) => {
      const { data } = await runAsync({ ids: [id] });

      const {
        completeInfoCount,
        abnormalProductCount,
        unsatisfiedCondition,
        abnormalProductItem,
      } = data || {};

      if (completeInfoCount) {
        // 直接上架
        const { success, data: resData } = await onlineGoodsMutate({
          platformType: SELECTION_MARKET,
          ids: [id],
        });

        if (success && resData) {
          message.success(`上架成功`);
          tableRef?.current?.reload();
        }

        return;
      }

      if (abnormalProductCount) {
        const reason: string[] = [];

        const {
          baseDistributionPriceGreaterThanPricing,
          distributionPriceGreaterThanCost,
        } = abnormalProductItem ?? {};

        if (baseDistributionPriceGreaterThanPricing?.length) {
          reason.push('基础分销价>定价');
        }

        if (distributionPriceGreaterThanCost?.length) {
          reason.push('分销价<成本价（可能亏损）');
        }

        return new Promise((resolve) => {
          Modal.confirm({
            title: '温馨提示',
            icon: null,
            content: (
              <Flex vertical>
                <Typography.Text>
                  当前商品存在异常，是否继续上架？
                </Typography.Text>
                <Typography.Text className="text-description">
                  异常原因：{reason.join('、')}
                </Typography.Text>
              </Flex>
            ),
            okText: '继续上架',
            onOk: async () => {
              const { success, data: resData } = await onlineGoodsMutate({
                platformType: SELECTION_MARKET,
                ids: [id],
              });
              if (success && resData) {
                message.success(`上架成功`);
                tableRef?.current?.reload();
              }
            },
            afterClose: () => {
              resolve(void 0);
            },
          });
        });
      }

      const {
        basicDistributionPriceIsZero,
        reOnLineList,
        noMainImages,
        disLevelExceedsTwo,
        stoppedSupplying,
      } = unsatisfiedCondition || {};

      const reason: string[] = [];
      if (basicDistributionPriceIsZero?.length) {
        reason.push('基础分销价=0');
      }
      if (reOnLineList?.length) {
        reason.push('商品重复上架');
      }

      if (noMainImages?.length) {
        reason.push('无主图');
      }

      if (stoppedSupplying?.length) {
        reason.push('停止供货');
      }

      if (disLevelExceedsTwo?.length) {
        reason.push('分销层级≥2');
      }

      return new Promise((resolve) => {
        Modal.info({
          title: '温馨提示',
          icon: null,
          content: (
            <Flex vertical>
              <Typography.Text>当前商品上架失败！</Typography.Text>
              <Typography.Text className="text-description">
                失败原因：{reason.join('、')}
              </Typography.Text>
            </Flex>
          ),
          afterClose: () => {
            resolve(void 0);
          },
        });
      });
    };

    const handleBeforeTrigger = async () => {
      const { status: authenticationStatus, reason: authenticationReason } =
        await getPlatformSupply();

      if (
        typeof authenticationStatus === 'number' &&
        authenticationStatus !== 3
      ) {
        await new Promise((resolve) => {
          if (authenticationStatus === 0) {
            // 未认证
            Modal.confirm({
              title: '温馨提示',
              icon: null,
              content:
                '您还没有通过书链通【平台供货】身份认证，无法上架商品到选品市场和分销商城，请前往【企业信息】提交“平台客户”认证信息。',
              okText: '前往认证',
              onOk: () => {
                if (admin) {
                  openTab(routerMap.enterpriseInfo.route);
                } else {
                  msgError('子账号暂无权限提交认证信息，请联系管理员处理');
                  return Promise.reject();
                }
              },
              afterClose: () => {
                resolve(void 0);
              },
            });
          } else if (authenticationStatus === 1) {
            // 待审核
            Modal.info({
              title: '温馨提示',
              icon: null,
              content:
                '您已经提交了书链通【平台供货】身份认证，请等待平台审核，平台审核通过后，即可上架商品到选品市场和分销商城。',
              okText: '我知道了',
              afterClose: () => {
                resolve(void 0);
              },
            });
          } else if (authenticationStatus === 2) {
            // 审核不通过
            Modal.confirm({
              title: '温馨提示',
              icon: null,
              content: (
                <Flex vertical>
                  <Typography.Text>
                    您提交的【平台供货】身份认证平台审核未通过，请重新提交。
                  </Typography.Text>
                  <Typography.Text className="text-description">
                    未通过原因：{authenticationReason}
                  </Typography.Text>
                </Flex>
              ),
              okText: '重新认证',
              onOk: () => {
                if (admin) {
                  openTab(routerMap.enterpriseInfo.route);
                } else {
                  msgError('子账号暂无权限提交认证信息，请联系管理员处理');
                  return Promise.reject();
                }
              },
              afterClose: () => {
                resolve(void 0);
              },
            });
          }

          resolve(void 0);
        });

        return false;
      }

      if (idRef.current) {
        await singleGoodsOnline(idRef.current);

        return false;
      } else {
        // 批量上架
        const selectedRows = tableRef?.current?.getSelectedRows().selectedRows;

        if (!selectedRows?.length) {
          message.info('请先勾选数据');
          return false;
        }

        const unOnLineRows = selectedRows?.filter(
          (item) => item.marketStatus !== MarketStatusEnum.Shelves,
        );

        if (!unOnLineRows.length) {
          message.error('所选商品均已上架选品市场，请重新选择！');
          return false;
        }

        run({ ids: unOnLineRows.map((item) => item.id) });
      }

      setData(undefined);

      return true;
    };

    const handleOk = async (cb: () => void) => {
      const { onlineList = [] } = data ?? {};

      if (!onlineList.length) {
        message.error('当前所选商品资料均未完善，请重新选择！');
        return;
      }

      const { success, data: resData } = await onlineGoodsMutate({
        platformType: SELECTION_MARKET,
        ids: onlineList,
      });

      if (success && resData) {
        message.success(`成功上架 ${resData.success} 个商品`);
        tableRef?.current?.reload();
        cb();
      }
    };

    useImperativeHandle(ref, () => ({
      startOnline: async (id: string) => {
        idRef.current = id;

        await handleBeforeTrigger();
      },
    }));

    return (
      <Modal
        ref={modalRef}
        type="edit"
        title="上架选品市场"
        size="l"
        trigger={trigger}
        okText="立即上架"
        okButtonProps={{
          loading: loading || onlineGoodsMutating,
        }}
        onBeforeTrigger={handleBeforeTrigger}
        onOk={handleOk}
      >
        <Spin spinning={loading}>
          <Flex vertical gap={16}>
            <Alert
              type="info"
              className="px-sm py-xs"
              message="上架说明："
              description={
                <Typography.Text>
                  1、仅支持上架“资料完善”和“存在异常”的商品。
                  <br />
                  2、上/下架到选品市场也将同步上/下架到您的分销商城。
                  <br />
                  3、商品重复上架、无主图、停止供货、分销层级≥2的商品不允许上架到选品市场。
                </Typography.Text>
              }
            />
            <Flex wrap="wrap" gap={8}>
              <Flex
                gap={4}
                className="rounded-xs border border-solid border-border-secondary px-sm py-xs"
              >
                <Typography.Text>已选 {count} 个商品，资料完善</Typography.Text>
                <CompleteInfoModal
                  type={InfoTypeEnum.Complete}
                  trigger={
                    <Typography.Link className="!text-green-6">
                      {completeCount}
                    </Typography.Link>
                  }
                  data={data}
                />
              </Flex>
              <Flex
                gap={8}
                className="rounded-xs border border-solid border-border-secondary px-sm py-xs"
              >
                <Flex gap={4}>
                  <Typography.Text>不满足上架条件</Typography.Text>
                  <Typography.Text className="text-error">
                    {unsatisfiedConditionCount}
                  </Typography.Text>
                </Flex>
                <CompleteInfoModal
                  type={InfoTypeEnum.UnsatisfiedCondition}
                  trigger={<Typography.Link>详情</Typography.Link>}
                  data={data}
                />
              </Flex>
              <Flex
                gap={8}
                className="rounded-xs border border-solid border-border-secondary px-sm py-xs"
              >
                <Flex gap={4}>
                  <Typography.Text>商品存在异常</Typography.Text>
                  <Typography.Text className="text-error">
                    {abnormalProductCount}
                  </Typography.Text>
                </Flex>
                <CompleteInfoModal
                  type={InfoTypeEnum.AbnormalProduct}
                  trigger={<Typography.Link>详情</Typography.Link>}
                  data={data}
                />
              </Flex>
            </Flex>
          </Flex>
        </Spin>
      </Modal>
    );
  },
);
