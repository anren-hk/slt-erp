import { useCallback, useEffect } from 'react';
import Marquee from 'react-fast-marquee';
import { Flex, ReloadOutlined } from '@slt/base-ui';
import { type BasicRollMessageQueryDTO } from '@slt/services';
import { routerMap } from '@/router/routerMap';
import { useOpenTab } from '@/hooks/useOpenTab';
import { CreditAvailableStatusEnum, RollMessageType } from '@slt/utils';
import { useTopScrollMessage } from '@/hooks/bizHooks';

/** 超期应收款相关的消息类型 */
const NeedJumpToPageTypes = [
  RollMessageType.超期应收,
  RollMessageType.超期冻结,
  RollMessageType.店铺认证过期,
];

/**顶部滚动消息 */
export const ScrollMessage = () => {
  const { openTab } = useOpenTab();

  const { scrollMessageList: messageList, refreshScrollMessage } =
    useTopScrollMessage();

  useEffect(() => {
    refreshScrollMessage();
  }, [refreshScrollMessage]);

  const jumpToPageByMessageType = useCallback(
    (item: BasicRollMessageQueryDTO) => {
      const { messageType, extraInfo = [] } = item;

      switch (messageType) {
        case RollMessageType.超期应收:
        case RollMessageType.超期冻结: {
          const customers = Array.isArray(extraInfo)
            ? extraInfo
                .map((r) => ({ label: r.label, value: r.value }))
                .filter((r) => !!r.value)
            : [];
          openTab(routerMap.overdueReceivables.route, {
            tabSearch: {
              creditAvailableStatus: CreditAvailableStatusEnum.已冻结,
              customers,
            },
          });
          break;
        }
        case RollMessageType.店铺认证过期:
          openTab(routerMap.shopManagement.route);
          break;

        default:
          break;
      }
    },
    [openTab],
  );

  if (messageList?.length) {
    return (
      <Flex gap={8} align="center" className="group">
        <ReloadOutlined
          className="cursor-pointer text-warning opacity-0 group-hover:opacity-100"
          onClick={() => refreshScrollMessage()}
        />
        <Flex className="w-[400px]">
          <Marquee speed={50} pauseOnHover>
            <Flex gap={50}>
              {messageList?.map((item, idx) => {
                const { id, messageInfo, messageType } = item;
                const needJumpToPage =
                  NeedJumpToPageTypes.includes(messageType);

                return (
                  <div
                    key={id}
                    className={`cursor-pointer text-orange-6 ${idx ? '' : 'ml-[50px]'} ${needJumpToPage ? 'cursor-pointer' : ''}`}
                    onClick={() => jumpToPageByMessageType(item)}
                  >
                    {messageInfo}
                  </div>
                );
              })}
            </Flex>
          </Marquee>
        </Flex>
      </Flex>
    );
  }
};
