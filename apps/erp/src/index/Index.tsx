import { ShopAuthExpiredRemindModal } from '@/components/biz/shopAuthExpiredRemindModal/ShopAuthExpiredRemindModal';
import { useOpenTab } from '@/hooks/useOpenTab';
import { useActions, useGlobalMenuList } from '@/store/system';
import {
  Col,
  CopyOutlined,
  Flex,
  Image,
  msgSuccess,
  PhoneOutlined,
  Row,
  Typography,
} from '@slt/base-ui';
import { CommonFunctions } from '@slt/biz-ui';
import { contactUserQrCodeUrl } from '@slt/utils';
import { useCallback, useEffect } from 'react';
import FirstTodayRealTimeData from './components/FirstTodayRealTimeData';
import DemandFeedback from './components/DemandFeedback';
import { MoreContent } from './components/MoreContent';
import Notice from './components/Notice';
import SecondTodayRealTimeData from './components/SecondTodayRealTimeData';
import AutomaticPopup from './components/automaticPopup/AutomaticPopup';
import { NoticeSourceEnum } from './components/automaticPopup/constants';
import { useAutomaticPopup } from './components/automaticPopup/useAutomaticPopup';
import InviteSupplierProcessModal from './components/inviteSupplierProcessModal/InviteSupplierProcessModal';
import styles from './index.module.less';
import { copyToClipboard } from '@slt/base-utils';
import { EasyCastingTipsModal } from '@/components/biz/easyCastingTipsModal/EasyCastingTipsModal';

export default function Index() {
  const menuList = useGlobalMenuList();
  const { openTab } = useOpenTab();
  const { setModalPriority } = useActions();

  useEffect(() => {
    /**重置首页弹窗打开先后顺序 */
    setModalPriority(1);
  }, [setModalPriority]);

  const [showModal, handleAnnouncementClose, currentAnnouncement] =
    useAutomaticPopup(NoticeSourceEnum.Home);

  /** 点击常用功能跳转对应页面 */
  const handleClickFuncToPage = useCallback(
    (router: string) => {
      openTab(router);
    },
    [openTab],
  );

  return (
    <div className={styles.indexPage}>
      {showModal && currentAnnouncement ? (
        <AutomaticPopup
          announcement={currentAnnouncement}
          onClose={handleAnnouncementClose}
        />
      ) : null}

      <Row gutter={12} className="h-full">
        <Col span={20} className="!pl-xs !pr-0">
          <Flex vertical gap={8} className="h-full">
            <div className="bg-white py-sm pl-sm">
              <CommonFunctions
                menuList={menuList}
                onClickFunc={handleClickFuncToPage}
              />
            </div>
            <div className={`${styles.card} TodayRealTimeData`}>
              <FirstTodayRealTimeData />
            </div>

            <div className={`${styles.card} TodayRealTimeData`}>
              <SecondTodayRealTimeData />
            </div>

            <div className={`${styles.card} MoreContent`}>
              <MoreContent />
            </div>
          </Flex>
        </Col>
        <Col span={4} className="!px-xs">
          <Flex vertical gap={8} className="h-full">
            {/* 系统公告 */}
            <div
              className={`${styles.card} noticeWrap`}
              style={{
                height: '23%',
                backgroundImage:
                  'linear-gradient(to bottom, #FFEEEE 0%, #FFFFFF 30%)',
              }}
            >
              <Notice />
            </div>
            {/* 专属客服 */}
            <div className={`${styles.card} kefuWrap`}>
              <Flex justify="space-between" align="center" gap="small">
                <Typography.Title level={4}>专属客服</Typography.Title>
              </Flex>
              <div className="mt-sm">
                <span className="font-normal font-sans text-sm leading-5 tracking-normal">
                  您在使用书链通的过程中遇到使用疑问、功能讲解、操作问题等问题，可第一时间联系我们！
                </span>
              </div>
              <Flex justify="center" align="center" className="mt-sm">
                <Image src={contactUserQrCodeUrl} width={120} height={120} />
              </Flex>
              <div className="mt-xs text-center">
                <Typography.Text type="secondary">
                  扫码添加技术支持微信
                </Typography.Text>
              </div>
              <Flex justify="center" align="center" className="mt-xs" gap={4}>
                <Flex
                  justify="center"
                  align="center"
                  className="w-[220px] bg-[#F5F5F5] pb-xxs pt-xxs"
                  gap={4}
                >
                  <span className="font-normal text-[14px] text-text-secondary">
                    电话：
                  </span>
                  <Typography.Text className="text-lg text-text-secondary">
                    13594137735
                  </Typography.Text>
                  <CopyOutlined
                    className="cursor-copy text-[14px] text-info-active"
                    onClick={() => {
                      copyToClipboard('13594137735');
                      msgSuccess('复制成功');
                    }}
                  />
                </Flex>
              </Flex>
            </div>
            {/* 需求反馈 */}
            <div
              className={`${styles.card} demandFeedbackWrap`}
              style={{ flex: 1 }}
            >
              <DemandFeedback />
            </div>
          </Flex>
        </Col>
      </Row>
      <InviteSupplierProcessModal />
      <ShopAuthExpiredRemindModal />
      <EasyCastingTipsModal />
    </div>
  );
}
