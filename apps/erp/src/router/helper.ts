import hash from 'hash.js';
import type { Page } from './type';
import mainRoutes from './mainRoutes';

/**
 * MainLayout 下路由集合
 */
const pageMap = new Map<string, Page>();

mainRoutes.forEach((route) => {
  pageMap.set(route.route, route);
});

const menuPageMap = new Map<string, string>();

/**
 * 设置菜单 menu 页面
 */
export const addMenuPages = (pages: string[]) => {
  pages.forEach((page) => {
    menuPageMap.set(page, page);
  });
};

/**
 * 当前路由是否为菜单页面
 */
export const isMenuByRoute = (route: string) => {
  return menuPageMap.has(route);
};

/**
 * 通过 authId 获取 pageRoute
 * @param authId
 * @returns
 */
export const getPageRouteByAuthId = (authId: number) => {
  return mainRoutes.find((route) => route.authId === authId)?.route;
};

/**
 * 通过 authId 获取 pageRoute
 * @param authId
 * @returns
 */
export const getAuthIdByPageRoute = (pageRoute: string) => {
  return pageMap.get(pageRoute)?.authId;
};

/**
 * 获取 pageMap 中某一项数据
 * @param route
 * @returns
 */
export const getPageInfo = (route: string) => {
  return pageMap.get(route);
};

/**
 * 通过 pathname 获取页面信息
 * @param pathname
 * @returns PageInfo
 */
export const getPageInfoByPathname = (pathname?: string): Page | undefined => {
  if (!pathname) {
    return;
  }

  const pageInfo = pageMap.get(pathname);

  return pageInfo;
};

/**
 * 判断当前tab与urlPath是否指向同一个页面
 * @description 直接通过 route 和 search 判断
 */
export const checkTabAndPath = ({
  tab,
  url,
}: {
  tab: MainTab;
  url: string;
}) => {
  const { route, search } = tab;

  const searchParams = new URLSearchParams(search ?? '');
  const searchParamsString = searchParams.toString();

  const tabUrl = `${route}${
    searchParamsString ? `?${searchParamsString}` : ''
  }`;

  return tabUrl === url;
};

/**
 * 通过 url 获取对应 tab
 * @param tabs
 * @param route
 * @returns MainTab
 */
export const getTabByUrl = (tabs: MainTab[], url: string) => {
  return tabs.find((tab) => checkTabAndPath({ tab, url }));
};

/**
 * 生成完整的访问路由
 *
 * route+search
 */
export const getFullRoute = (route: string, search?: Record<string, any>) => {
  const searchParams = new URLSearchParams(search ?? '');

  return `${route}${
    searchParams.size > 0 ? `?${searchParams.toString()}` : ''
  }`;
};

/**
 * 格式化 url search 为对象
 * @param search string
 * @returns Record<string, any>
 */
export const formatUrlSearchToRecord = (
  search: string | Record<string, any>,
) => {
  const record: Record<string, any> = {};
  const searchParams = new URLSearchParams(search);

  searchParams.forEach((value, key) => {
    record[key] = value;
  });

  return record;
};

/**
 * 根据route-searchParams生成唯一key
 * @param route
 * @param searchParams
 * @returns string
 */
export const generateUniqueKey = (
  route: string,
  searchParams: string | Record<string, any>,
) => {
  const paramString = new URLSearchParams(searchParams).toString();
  const hashString = `${route}?${paramString}`;
  return hash.sha256().update(hashString).digest('hex').slice(0, 16);
};

export const notFoundPagePath = '/404';
