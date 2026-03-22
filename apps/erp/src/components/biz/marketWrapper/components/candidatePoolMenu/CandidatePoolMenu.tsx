import { routerMap } from '@/router/routerMap';
import { Flex, ShoppingCartOutlined, Typography } from '@slt/base-ui';
import { useNavigate } from 'react-router-dom';
import { useGetCandidatePoolCount } from '../../hooks/useGetCandidatePoolCount';
import { useMount } from 'ahooks';

const menuData = {
  title: routerMap.goodsCandidatePool.name,
  key: routerMap.goodsCandidatePool.route,
  route: routerMap.goodsCandidatePool.route,
  icon: <ShoppingCartOutlined />,
  target: '_blank',
};

export const CandidatePoolMenu = () => {
  const navigate = useNavigate();
  const { data: count, reload } = useGetCandidatePoolCount();

  useMount(() => {
    reload();
  });

  return (
    <Flex
      vertical
      align="center"
      justify="space-between"
      className="relative w-[80px] cursor-pointer py-xxs"
      onClick={() => {
        if (menuData.target) {
          window.open(menuData.route, menuData.target);
        } else {
          navigate(menuData.route);
        }
      }}
    >
      {count ? (
        <Flex
          justify="center"
          align="center"
          className="absolute left-[54px] top-[0px] h-[14px] rounded-[7px] bg-red-5 px-xxs text-sm text-white"
        >
          {count > 99 ? 99 : count}
        </Flex>
      ) : null}
      <span className="text-[24px] leading-[24px]">{menuData.icon}</span>
      <Typography.Text className="text-base">{menuData.title}</Typography.Text>
    </Flex>
  );
};
