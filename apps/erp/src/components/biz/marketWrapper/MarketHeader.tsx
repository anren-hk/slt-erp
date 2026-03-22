import { pageContainerMinWidth } from '@/constants/common';
import { routerMap } from '@/router/routerMap';
import { useUserInfo } from '@/store/system';
import {
  Affix,
  Avatar,
  CommentOutlined,
  Flex,
  HomeOutlined,
  IconFont,
  Row,
  StarOutlined,
  Typography,
} from '@slt/base-ui';
import { sltLogoUrl } from '@slt/utils';
import { type CSSProperties, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { CandidatePoolMenu } from './components/candidatePoolMenu/CandidatePoolMenu';
import { CustomerServiceCenter } from './components/customerServiceCenter/CustomerServiceCenter';

const menuData = [
  // 选品市场首页
  {
    title: routerMap.marketHome.name,
    key: routerMap.marketHome.route,
    route: routerMap.marketHome.route,
    icon: <HomeOutlined />,
  },
  // 待选品库
  {
    title: routerMap.goodsCandidatePool.name,
    component: <CandidatePoolMenu />,
  },
  // 我的收藏
  {
    title: routerMap.myCollection.name,
    key: routerMap.myCollection.route,
    route: routerMap.myCollection.route,
    icon: <StarOutlined />,
    target: '_blank',
  },
  // 消息
  {
    title: '消息',
    key: '/message',
    route: '',
    icon: <CommentOutlined />,
  },
  // 客服中心
  {
    title: '客服中心',
    key: '/customerServiceCenter',
    route: '',
    component: <CustomerServiceCenter />,
  },
  // 我的工作台
  {
    title: '我的工作台',
    key: routerMap.index.route,
    route: routerMap.index.route,
    icon: <IconFont type="icon-ConsoleERPOutlined" />,
    target: '_blank',
  },
];

export type MarketHeaderProps = {
  style?: CSSProperties;
  extraNode?: ReactNode;
  affix?: boolean;
  onAffixedChange?: (affixed: boolean | undefined) => void;
};

export const MarketHeader = (props: MarketHeaderProps) => {
  const { extraNode, style: containerStyle, affix, onAffixedChange } = props;

  const navigate = useNavigate();
  const userInfo = useUserInfo();

  const renderContent = () => {
    return (
      <Flex
        justify="center"
        className="z-[16] h-[74px] border-b border-solid border-b-fill-secondary bg-white"
        style={containerStyle}
      >
        <Flex
          className="h-full"
          justify="space-between"
          align="center"
          style={{ width: pageContainerMinWidth }}
        >
          <img
            src={sltLogoUrl}
            className="h-[48px] cursor-pointer"
            onClick={() => navigate(routerMap.marketHome.route)}
          />
          <Flex>{extraNode}</Flex>
          <Flex gap={32} align="center" className="h-[58px]">
            <Row>
              {/* 跳转菜单 */}
              <Flex gap={4}>
                {menuData.map((menu) =>
                  menu.component ? (
                    menu.component
                  ) : (
                    <Flex
                      key={menu.key}
                      vertical
                      align="center"
                      justify="space-between"
                      className="w-[80px] cursor-pointer py-xxs"
                      onClick={() => {
                        if (menu.target) {
                          window.open(menu.route, menu.target);
                        } else {
                          navigate(menu.route);
                        }
                      }}
                    >
                      <span className="text-[24px] leading-[24px]">
                        {menu.icon}
                      </span>
                      <Typography.Text className="text-base">
                        {menu.title}
                      </Typography.Text>
                    </Flex>
                  ),
                )}
              </Flex>
            </Row>
            {/* 用户 */}
            <Flex gap={4} align="center">
              <Avatar src={userInfo?.smallPhoto} size={48} />
              <Typography.Text className="w-[80px] text-base" ellipsis>
                {userInfo?.showName}
              </Typography.Text>
            </Flex>
          </Flex>
        </Flex>
      </Flex>
    );
  };

  return (
    <>
      {affix ? (
        <Affix
          // carousel组件的slick-dots z-index是15，高于它才能遮住
          rootClassName="z-[16]"
          onChange={(affixed) => onAffixedChange?.(affixed)}
        >
          {renderContent()}
        </Affix>
      ) : (
        <div>{renderContent()}</div>
      )}
    </>
  );
};
