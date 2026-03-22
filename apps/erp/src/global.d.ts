type TabId = string;
interface MainTab {
  /** 通过 route 和 search 唯一确定一个 tab */
  id: TabId;
  name: string;
  /** 页面路由 */
  route: string;
  /** 路由查询参数 */
  search?: Record<string, any>;
  /** 通过 tab 携带查询条件，适合于一次性使用的场景 */
  tabSearch?: Record<string, any>;
  /** 关联的 跳转过来前的tab */
  prevTab?: MainTab;
  /** 当前tab页面是否需要刷新，如刷新列表等 */
  refresh?: boolean;
  /** 是否是固定的菜单 */
  isFixTab?: boolean;
  /** 关闭tab前的判断, 返回true才关闭tab */
  beforeClose?: () => Promise<boolean>;
}

type RouterMapType = {
  /** 后端提供的页面 authId */
  authId?: number;
  /** 名称 */
  name: string;
  /** 路径 */
  route: string;
};

type OpenTab = (
  to: string,
  options?: {
    replace?: boolean;
    name?: MainTab['name'];
    search?: MainTab['search'];
    tabSearch?: MainTab['tabSearch'];
    refresh?: MainTab['refresh'];
    canBack?: boolean;
  },
) => void;

type ChangeTab = (tab: MainTab) => void;

type UpdateTabsWhenPopstate = () => void;
