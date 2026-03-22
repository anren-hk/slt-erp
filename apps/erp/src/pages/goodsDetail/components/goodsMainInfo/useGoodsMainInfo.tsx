import { useMarketGoodsActions } from '@/components/biz/addDistribution/useMarketGoodsActions';
import { useGetCandidatePoolCount } from '@/components/biz/marketWrapper/hooks/useGetCandidatePoolCount';
import { useIsExistInviteParams } from '@/hooks/useIsExistInviteParams';
import { routerMap } from '@/router/routerMap';
import {
  Modal,
  msgInfo,
  msgSuccess,
  msgWarn,
  Typography,
  useDesignToken,
} from '@slt/base-ui';
import { net } from '@slt/net';
import {
  basicSupplierMerchantApplyCooperation,
  bmsMarketCommonCheckSellerCooperateStatus,
  bmsMarketGoodsCandidatePoolCardAddDistribution,
  bmsMarketGoodsSpuPackage,
  CandidatePoolAddWay,
  CandidateStatus,
  FavoriteStatus,
} from '@slt/services';
import { CooperativeStatusEnum, windowOpen } from '@slt/utils';
import { useCallback, useMemo } from 'react';
import { useGoodsDetailContext } from '../goodsDetailProvider/GoodsDetailProvider';
import { useUserInfo } from '@/store/system';

export const useGoodsMainInfo = () => {
  const { goodsDetail, mallDetail, setGoodsDetail, setMallDetail } =
    useGoodsDetailContext();
  const [inviteParams] = useIsExistInviteParams();
  const { starGoods, unStarGoods, addCandidatePool, removeCandidatePool } =
    useMarketGoodsActions();

  const userInfo = useUserInfo();

  // 判断是否是自己商城
  const isSelfMall = useMemo(() => {
    return String(userInfo?.tenantId) === String(mallDetail?.tenantId);
  }, [mallDetail?.tenantId, userInfo?.tenantId]);

  const { reload: refreshCandidatePoolCount } = useGetCandidatePoolCount();

  const token = useDesignToken();

  const starGoodsRequest = useCallback(async () => {
    // 收藏
    const response = await starGoods({
      targetType: 2, // 商品,
      targetId: goodsDetail?.spu?.id ?? '',
    });
    if (response.success) {
      if (response.data) {
        msgSuccess(
          <span>
            操作成功，可以在
            <Typography.Link
              href={routerMap.myCollection.route}
              target="_blank"
            >
              【我的收藏-我收藏的商品】
            </Typography.Link>
            中查看
          </span>,
        );
        // 修改star状态
        setGoodsDetail?.((data) => {
          if (!data?.spu) {
            return data;
          }
          return {
            ...data,
            spu: {
              ...data.spu,
              favorite: FavoriteStatus.Favorite,
            },
          };
        });
      }
    }
  }, [goodsDetail?.spu?.id, setGoodsDetail, starGoods]);

  const unStarGoodsRequest = useCallback(async () => {
    // 取消收藏
    const response = await unStarGoods({
      targetType: 2, // 商品,
      targetIdList: [goodsDetail?.spu?.id ?? ''],
    });
    if (response.success) {
      if (response.data) {
        msgSuccess('已成功从我的收藏中移除');

        // 修改star状态
        setGoodsDetail?.((data) => {
          if (!data?.spu) {
            return data;
          }
          return {
            ...data,
            spu: {
              ...data.spu,
              favorite: FavoriteStatus.UnFavorite,
            },
          };
        });
      }
    }
  }, [goodsDetail?.spu?.id, setGoodsDetail, unStarGoods]);

  // 收藏/取消收藏商品
  const handleStar = useCallback(async () => {
    // 未收藏，就是要加入收藏
    const star = goodsDetail?.spu?.favorite === FavoriteStatus.UnFavorite;
    if (star) {
      await starGoodsRequest();
    } else {
      await unStarGoodsRequest();
    }
  }, [goodsDetail?.spu?.favorite, starGoodsRequest, unStarGoodsRequest]);

  /** 未合作，申请合作 */
  const handleApplyCooperation = async (params: {
    contact?: string;
    mobile?: string;
    applyInfo?: string;
  }) => {
    const response = await net.fetch(
      basicSupplierMerchantApplyCooperation({
        supplierTenantId: goodsDetail?.spu?.tenantId ?? '',
        distributorTenantContact: params.contact ?? '',
        distributorTenantMobile: params.mobile ?? '',
        distributorTenantApplyInfo: params.applyInfo ?? '',
      }),
    );
    if (response.success) {
      setMallDetail?.({
        ...mallDetail,
        cooperateStatus: CooperativeStatusEnum.待授权,
      });
    }
    return response.success;
  };

  const addCandidateRequest = useCallback(async () => {
    const response = await addCandidatePool({
      ids: goodsDetail?.spu?.id ?? '',
    });
    if (response.success) {
      if (response.data) {
        msgSuccess(
          <span>
            加入成功，可以在
            <Typography.Link
              href={routerMap.goodsCandidatePool.route}
              target="_blank"
            >
              【待选品库】
            </Typography.Link>
            中查看
          </span>,
        );

        // 修改candidateStatus状态
        setGoodsDetail?.((data) => {
          if (!data?.spu) {
            return data;
          }
          return {
            ...data,
            spu: {
              ...data.spu,
              candidateStatus: CandidateStatus.Candidate,
            },
          };
        });
        await refreshCandidatePoolCount();
      }
    }
  }, [
    addCandidatePool,
    goodsDetail?.spu?.id,
    refreshCandidatePoolCount,
    setGoodsDetail,
  ]);

  const removeCandidateRequest = useCallback(async () => {
    const response = await removeCandidatePool({
      ids: `${goodsDetail?.spu?.id}`,
    });
    if (response.success) {
      if (response.data) {
        msgSuccess('已成功从待选品库中移除');

        // 修改candidateStatus状态
        setGoodsDetail?.((data) => {
          if (!data?.spu) {
            return data;
          }
          return {
            ...data,
            spu: {
              ...data.spu,
              candidateStatus: CandidateStatus.Unselected,
            },
          };
        });
        await refreshCandidatePoolCount();
      }
    }
  }, [
    goodsDetail?.spu?.id,
    refreshCandidatePoolCount,
    removeCandidatePool,
    setGoodsDetail,
  ]);

  // 加入/移除待选品库
  const handleAddCandidate = useCallback(async () => {
    // 未选品，就是要加入待选品库，否则就是移除待选品库
    const isUnselected =
      goodsDetail?.spu?.candidateStatus === CandidateStatus.Unselected;
    if (isUnselected) {
      await addCandidateRequest();
    } else {
      await removeCandidateRequest();
    }
  }, [
    addCandidateRequest,
    goodsDetail?.spu?.candidateStatus,
    removeCandidateRequest,
  ]);

  const checkCooperationStatus = useCallback(
    async (type: 'addDistribution' | 'downloadMaterialPackage') => {
      let cooperationStatus: CooperativeStatusEnum | undefined;

      if (type === 'addDistribution') {
        // 加分销接口，返回合作状态信息，如果已合作，则直接加分销
        const { data } = await net.fetch(
          bmsMarketGoodsCandidatePoolCardAddDistribution({
            marketGoodsSpuIds: `${goodsDetail?.spu?.id ?? ''}`,
            addWay: CandidatePoolAddWay['分销商城'],
            ...inviteParams,
          }),
        );
        cooperationStatus = data?.cooperationStatus;
      } else if (type === 'downloadMaterialPackage') {
        const { data } = await net.fetch(
          bmsMarketCommonCheckSellerCooperateStatus({
            id: goodsDetail?.spu?.id ?? '',
          }),
        );
        cooperationStatus = data?.status;
      }

      const result = {
        openApplyModal: false,
        operated: false,
      };
      if (cooperationStatus) {
        switch (cooperationStatus) {
          case CooperativeStatusEnum.未合作: {
            // 未合作，返回promise true，调起弹窗
            // 其他情况都不返回true，不弹窗
            result.openApplyModal = true;
            break;
          }
          case CooperativeStatusEnum.已合作: {
            // 已合作，处理后续逻辑
            result.operated = true;
            break;
          }
          case CooperativeStatusEnum.待授权: {
            // 待授权 Modal.info提示
            Modal.info({
              title: '温馨提示',
              content: (
                <div>
                  您当前已经向
                  <span style={{ color: token.colorSuccess }}>
                    【{mallDetail?.companyName ?? ''}】
                  </span>
                  申请了审核，请等待对方审核通过后才可操作
                </div>
              ),
            });
            break;
          }
          default: {
            break;
          }
        }
      }
      return result;
    },
    [
      goodsDetail?.spu?.id,
      inviteParams,
      mallDetail?.companyName,
      token.colorSuccess,
    ],
  );

  const handleAddDistribution = useCallback(async () => {
    if (isSelfMall) {
      msgWarn('不允许对自己商城的商品操作');
      // 不打开申请合作弹窗
      return false;
    }

    const { openApplyModal, operated } =
      await checkCooperationStatus('addDistribution');
    if (operated) {
      // 已合作，已加分销
      msgSuccess(
        <span>
          加入成功，可以在
          <Typography.Link
            href={routerMap.distributionGoodsMgmt.route}
            target="_blank"
          >
            【商品-分销商品管理】
          </Typography.Link>
          中查看
        </span>,
      );
      setGoodsDetail?.((data) => {
        if (!data?.spu) {
          return data;
        }
        return {
          ...data,
          spu: {
            ...data.spu,
            candidateStatus: CandidateStatus.Selected,
          },
        };
      });
    }

    return openApplyModal;
  }, [isSelfMall, checkCooperationStatus, setGoodsDetail]);

  const handleDownloadMaterialPkg = useCallback(async () => {
    const res = await net.fetch(
      bmsMarketGoodsSpuPackage({
        id: goodsDetail?.spu?.id ?? '',
      }),
    );
    if (res.success && res.data) {
      windowOpen({ route: res.data, target: '_blank' });
    }
  }, [goodsDetail?.spu?.id]);

  /** 下载素材包 */
  const handleDownloadMaterialPkgWithCooperation = useCallback(async () => {
    if (isSelfMall) {
      await handleDownloadMaterialPkg();
      // 不打开申请合作弹窗
      return false;
    }

    const { openApplyModal, operated } = await checkCooperationStatus(
      'downloadMaterialPackage',
    );
    // 先判断合作关系，没有合作，return true, 打开申请合作弹窗

    if (operated) {
      // 已合作，下载素材包
      await handleDownloadMaterialPkg();
    } else {
      msgInfo('需要和供应商达成合作后才能下载商品的素材包');
    }

    return openApplyModal;
  }, [checkCooperationStatus, handleDownloadMaterialPkg, isSelfMall]);

  return {
    handleStar,
    handleAddCandidate,
    handleAddDistribution,
    handleApplyCooperation,
    handleDownloadMaterialPkg,
    handleDownloadMaterialPkgWithCooperation,
  };
};
