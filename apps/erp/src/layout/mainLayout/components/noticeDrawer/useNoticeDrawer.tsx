import { useMessageCenterNoReadCount } from './useMessageCenterNoReadCount';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { type NoticeList } from '../../types';
import {
  basicMessageCenterTypeUnreadCount,
  messageCenterOneKeyRead,
  messageCenterPage,
  messageCenterRead,
  purchaseConfigQueryService,
  type MessageCenterTypeUnreadCount,
} from '@slt/services';
import { useMutation, useQuery } from '@slt/net-query';
import { msgInfo } from '@slt/base-ui';
import { useOpenTab } from '@/hooks/useOpenTab';
import { isNil } from 'lodash-es';
import {
  FUND_MSG_TITLE_LIST,
  LeftNoticeType,
  leftNoticeTypeArray,
  MessageTitleEnum,
  RightNoticeType,
  rightNoticeTypeArray,
  routeInfo,
  type RouteInfo,
} from './option';
import { useUserInfo } from '@/store/system';
import { UserType } from '@slt/utils';
import { NoticeLeftBadge } from './noticeLeftBadge/NoticeLeftBadge';
import type { CommonRecord } from '@slt/base-utils';
import { RepaymentBillTabsType } from '@/pages/easyCasting/components/coverPageModal/components/repaymentBillList/data';

type PageParams = {
  pageSize: number;
  page: number;
};

type TabParams = {
  messageType: LeftNoticeType;
  read: RightNoticeType;
};

export const useNoticeDrawer = () => {
  /**抽屉是否打开 */
  const [open, setOpen] = useState(false);
  /**请求是否加载 */
  const [spin, setSpin] = useState(false);
  /**当前是已读tab还是未读tab */
  const [readTab, setReadTab] = useState(true);
  /**页码 */
  const [pageParams, setPageParams] = useState({
    pageSize: 10,
    page: 1,
  });
  /**tab类型 */
  const [tabParams, setTabParams] = useState({
    messageType: LeftNoticeType['全部'],
    read: RightNoticeType['未读'],
  });

  const [noticeList, setNoticeList] = useState<NoticeList[]>([]);
  const [tabItem, setTabItem] =
    useState<{ label: string; key: string }[]>(rightNoticeTypeArray);
  const [total, setTotal] = useState<number>(0);
  const [noticeUnReadList, setNoticeUnReadList] =
    useState<MessageCenterTypeUnreadCount[]>();

  const { openTab } = useOpenTab();

  const { mutate: getMessageCenterPage } = useMutation(messageCenterPage);
  const { mutate: singleMessageCenterRead } = useMutation(messageCenterRead);
  const { mutate: batchMessageCenterOneKeyRead } = useMutation(
    messageCenterOneKeyRead,
  );
  const { mutate: messageCenterTypeUnreadCount } = useMutation(
    basicMessageCenterTypeUnreadCount,
  );

  const { data: purchaseData } = useQuery(purchaseConfigQueryService());
  const userInfo = useUserInfo();

  const getMessageCenterTypeUnreadCount = useCallback(async () => {
    const res = await messageCenterTypeUnreadCount();
    if (res.success) {
      setNoticeUnReadList(res?.data || []);
    }
  }, [messageCenterTypeUnreadCount]);

  /**
   * @description: 根据传入的key值来过滤掉leftNoticeTypeArray里面的值
   * @param {{ key: string; label: string }[]} leftNoticeTypeArray
   * @param {string[]} filterKey
   * @return {{ key: string; label: string }[]}
   */
  const filterNoticeByKey = useCallback(
    (
      leftNoticeTypeArray: { key: string; label: string }[],
      filterKey: string[],
    ) => {
      return leftNoticeTypeArray.filter(
        (notice) => !filterKey.includes(notice.key),
      );
    },
    [],
  );

  /**
   * @description: 处理接口basic/message/center/count的请求参数
   * 1、如果系统配置开启了印刷协同、不传全部类型消息和印刷协同的key
   * 2、如果系统配置没开启印刷协同、不传全部类型消息的key
   */
  const getMessageTypeList = useCallback(() => {
    const { printCoordination } = purchaseData || {};

    if (printCoordination === true) {
      return filterNoticeByKey(leftNoticeTypeArray, [LeftNoticeType.全部]).map(
        (v) => v.key,
      );
    } else {
      return filterNoticeByKey(leftNoticeTypeArray, [
        LeftNoticeType.全部,
        LeftNoticeType.印刷协同,
      ]).map((v) => v.key);
    }
  }, [filterNoticeByKey, purchaseData]);

  const { reload: reloadMessageCenterNoReadCount, data: count } =
    useMessageCenterNoReadCount({
      read: false,
      messageTypeList: getMessageTypeList(),
    });

  /**
   * @description: 消息中心左侧展示消息类型
   * 如果系统配置开启了印刷系统、就展示，反之不展示
   * 如果租户类型为印刷厂，直接返回所有通知类型
   * @param {*} useMemo
   * @return {*}
   */
  const noticeLeftArray = useMemo(() => {
    const { printCoordination } = purchaseData || {};
    const { tenantType, openFinance } = userInfo || {};

    if (tenantType === UserType['印刷厂']) {
      return leftNoticeTypeArray;
    }

    const filterTypes: LeftNoticeType[] = [];
    if (printCoordination === false) {
      // 如果未进行印刷协同，并且租户类型不是印刷厂，则过滤掉印刷协同类型
      filterTypes.push(LeftNoticeType.印刷协同);
    }
    if (!openFinance) {
      // 未开启金融服务，则过滤掉资金服务类型
      filterTypes.push(LeftNoticeType.资金服务);
    }

    return filterNoticeByKey(leftNoticeTypeArray, filterTypes);
  }, [filterNoticeByKey, purchaseData, userInfo]);

  /**
   * @description: 左侧消息类型展示的样式
   * @param {*} useMemo
   * @return {*}
   */
  const noticeLeftArrayBadge = useMemo(() => {
    if (noticeUnReadList?.length) {
      return noticeLeftArray.map((v) => {
        // 根据 v.key 和 noticeUnReadList 中的 type 匹配
        const unreadItem = noticeUnReadList.find(
          (item) => item.type === Number(v.key),
        );

        // 如果找到匹配项，则更新 num，否则保持原来的值
        const unreadCount = unreadItem ? unreadItem.unreadCount : 0;

        return {
          ...v,
          label: <NoticeLeftBadge num={unreadCount} title={v.label} />,
        };
      });
    } else {
      return noticeLeftArray;
    }
  }, [noticeLeftArray, noticeUnReadList]);

  const getReadValue = (read: RightNoticeType): boolean | undefined => {
    if (read === RightNoticeType['未读']) {
      return false;
    }
    if (read === RightNoticeType['已读']) {
      return true;
    }
    return undefined;
  };

  /**
   * @description: 右侧上栏 未读、已读、全部
   * 给未读加上数量 未读（数量）
   * @param {number} count 当前点击的消息类型未读数量
   * @return {*}
   */
  const getTopTabs = useCallback((count: number) => {
    const tab = rightNoticeTypeArray.map((v) => {
      if (v.key === '1') {
        return {
          ...v,
          label: `未读（${count || 0}）`,
        };
      } else {
        return v;
      }
    });

    return tab;
  }, []);

  /**
   * @description:获取未读消息count
   * @param {*} useCallback
   * @return {*}
   */
  const getTabList = useCallback(
    (count: number) => {
      const tabItem = getTopTabs(count);
      setTabItem(tabItem);
    },
    [getTopTabs],
  );

  /**
   * @description: 处理获取消息列表数据
   * @param {TabParams} tabParams 消息类型和消息状态参数
   * @param {PageParams} pageParams 页码和当前页参数
   */
  const getParams = useCallback(
    async (tabParams: TabParams, pageParams: PageParams) => {
      const updatedTabParams: {
        read?: boolean; // read 设置为布尔类型
        messageTypeList?: string[];
      } = {
        read: getReadValue(tabParams.read),
      };

      if (tabParams.messageType === LeftNoticeType['全部']) {
        updatedTabParams.messageTypeList = getMessageTypeList();
      } else {
        updatedTabParams.messageTypeList = [tabParams.messageType];
      }

      const params = { ...pageParams, ...updatedTabParams };

      setSpin(true);
      const res = await getMessageCenterPage(params);
      if (res.success && res.data) {
        const { list = [], total, unReadCount, page = 1 } = res.data;
        let newList: NoticeList[] = [];
        if (list.length) {
          newList = list.map((v) => {
            return {
              ...v,
              checked: false,
            };
          });
        }

        // 右侧未读消息数量
        getTabList(unReadCount);

        setTotal(total);
        setPageParams({ ...pageParams, page });
        setNoticeList(newList);
        if (updatedTabParams.read === false) {
          setTabItem(getTopTabs(res.data.total || 0));
        }
      }

      setSpin(false);
    },
    [getMessageCenterPage, getMessageTypeList, getTabList, getTopTabs],
  );

  useEffect(() => {
    if (open) {
      getParams(tabParams, pageParams);
      reloadMessageCenterNoReadCount();
      getMessageCenterTypeUnreadCount();
    }
  }, [open, getMessageCenterTypeUnreadCount]);

  const showDrawer = useCallback(() => {
    setOpen(true);
  }, [setOpen]);

  const onClose = useCallback(() => {
    setOpen(false);
  }, [setOpen]);

  /**
   * @description: 左侧Tab点击key
   * @param {string} messageType 点击的tab
   */
  const LeftTabChange = useCallback(
    async (messageType: string) => {
      const typedMessageType = messageType as LeftNoticeType; // 类型断言
      setTabParams({ ...tabParams, messageType: typedMessageType });
      await getParams(
        { ...tabParams, messageType: typedMessageType },
        { ...pageParams, page: 1 },
      );

      setPageParams({ ...pageParams, page: 1 });
    },
    [tabParams, pageParams, setTabParams, getParams],
  );

  /**
   * @description: 右侧Tab点击key
   * 1，如果是全部，不传read
   * 2，其它传对应1=>false,2=>true
   * @param {string} activeTopKey 点击的tab
   */
  const TopTabChange = useCallback(
    async (read: string) => {
      const typedMessageType = read as RightNoticeType; // 类型断言
      setTabParams({ ...tabParams, read: typedMessageType });

      await getParams(
        { ...tabParams, read: typedMessageType },
        { ...pageParams, page: 1 },
      );
      setPageParams({ ...pageParams, page: 1 });
      if (typedMessageType === RightNoticeType['已读']) {
        setReadTab(false);
      } else {
        setReadTab(true);
      }
    },
    [tabParams, pageParams, setTabParams, getParams, setReadTab],
  );

  /**
   * @description: 初始化时、点击单个标记已读、批量标记已读、一键已读需要执行的api
   * 1、getParams重新获取数据
   * 2、reloadMessageCenterNoReadCount重新获取消息中心的所有消息类型的未读数量
   * 3、getMessageCenterTypeUnreadCount获取每个消息类型的未读数量的api
   */
  const commandMessageApi = useCallback(
    async (readCount?: number) => {
      let page = 1;
      if (readCount) {
        // 点击标记已读、批量已读、一键已读后，决定下一次page的页码
        page =
          noticeList.length - readCount > 0
            ? pageParams.page
            : Math.max(pageParams.page - 1, 1);
      }

      await getParams(tabParams, { ...pageParams, page });
      await reloadMessageCenterNoReadCount();
      await getMessageCenterTypeUnreadCount();
    },
    [
      tabParams,
      pageParams,
      noticeList,
      getParams,
      reloadMessageCenterNoReadCount,
      getMessageCenterTypeUnreadCount,
    ],
  );

  /**
   * @description: 批量标记已读
   */
  const batchMarkRead = useCallback(async () => {
    const data = noticeList.filter((v) => v.checked);
    if (data.length) {
      const ids = data.map((v) => v.id).join(',');
      await singleMessageCenterRead({ ids });
      await commandMessageApi(data.length);
    } else {
      msgInfo('请选择消息');
    }
  }, [noticeList, singleMessageCenterRead, commandMessageApi]);

  /**
   * @description: 一键已读
   */
  const batchRead = useCallback(async () => {
    if (noticeList.length) {
      await batchMessageCenterOneKeyRead({
        messageTypeList:
          tabParams.messageType === LeftNoticeType['全部']
            ? getMessageTypeList()
            : [tabParams.messageType],
      });
      await commandMessageApi();
    } else {
      msgInfo('请选择消息');
    }
  }, [
    tabParams,
    noticeList.length,
    batchMessageCenterOneKeyRead,
    getMessageTypeList,
    commandMessageApi,
  ]);

  /**
   * @description: 标记已读
   * @param {NoticeList} notice
   */
  const handleMarkRead = useCallback(
    async (notice: NoticeList) => {
      const ids = notice.id;
      if (ids) {
        await singleMessageCenterRead({ ids });
        // 标记已读只有一条数据
        await commandMessageApi(1);
      }
    },
    [singleMessageCenterRead, commandMessageApi],
  );

  /**
   * @description:选择消息
   * @param {boolean} check 当前消息复选框的状态
   * @param {NoticeList} list 当前消息
   */
  const handleCheckboxChange = useCallback(
    (check: boolean, list: NoticeList) => {
      const newNoticeList = noticeList.map((v) => {
        if (v.id === list.id) {
          return {
            ...v,
            checked: check,
          };
        } else {
          return v;
        }
      });

      setNoticeList(newNoticeList);
    },
    [noticeList, setNoticeList],
  );

  const getRouteAndParamsBySkipPageDesc = (
    skipPageDesc: string,
    options: RouteInfo[],
    notice: NoticeList,
  ) => {
    const option = options.find((v) => v.tabName === skipPageDesc);
    if (!option) {
      return {};
    }

    const { searchKeyList, messageTitle } = notice;
    const { route, deconstruction, key } = option;
    let param: CommonRecord = {
      [key]: deconstruction ? searchKeyList?.[0] : searchKeyList,
    };
    if (FUND_MSG_TITLE_LIST.includes(messageTitle as MessageTitleEnum)) {
      // 金融-易投流提示消息
      param = {
        showBillList: true,
        tabKey: `${
          messageTitle === MessageTitleEnum.易投流账单逾期提醒
            ? RepaymentBillTabsType.逾期
            : RepaymentBillTabsType.近7日待还
        }`,
      };
    }

    return {
      route: route,
      param,
    };
  };

  /**
   * @description: 去查看
   * @param {NoticeList} notice
   */
  const handleLinkToWatch = useCallback(
    async (notice: NoticeList) => {
      if (isNil(notice.skipPageDesc) || isNil(notice.searchKeyList)) {
        return;
      }

      const { route, param } = getRouteAndParamsBySkipPageDesc(
        notice.skipPageDesc,
        routeInfo,
        notice,
      );

      if (route) {
        // 打开标签页
        openTab(route, {
          tabSearch: { ...param },
          search: { newTab: true },
        });
      }

      // 将消息标记已读
      await handleMarkRead(notice);

      setOpen(false);
    },
    [openTab, setOpen, handleMarkRead],
  );

  const handlePaginationChange = async (page: number, pageSize: number) => {
    setPageParams({
      page,
      pageSize,
    });

    await getParams(tabParams, { page, pageSize });
  };

  return {
    open,
    spin,
    count,
    readTab,
    noticeList,
    tabParams,
    pageParams,
    tabItem,
    total,
    noticeLeftArray,
    noticeLeftArrayBadge,
    getTopTabs,
    setSpin,
    onClose,
    LeftTabChange,
    TopTabChange,
    batchMarkRead,
    batchRead,
    showDrawer,
    handleCheckboxChange,
    handleMarkRead,
    handleLinkToWatch,
    handlePaginationChange,
    reloadMessageCenterNoReadCount,
  };
};
