/**
 * 路由路径统一维护
 * - key: 后端提供的页面code
 * - value: 路由配置
 */
export const routerMap = Object.freeze({
  index: {
    name: '首页',
    route: '/index',
  },
  importResult: {
    name: '导入结果查询',
    route: '/importResult',
  },
  exportResult: {
    name: '导出结果查询',
    route: '/exportResult',
  },
  login: {
    name: '登录页面',
    route: '/login',
  },
  staffInfo: {
    name: '职员管理',
    route: '/staffInfo',
  },
  staffInfoAdd: {
    name: '新增职员',
    route: '/staffInfoAdd',
  },
  staffInfoEdit: {
    name: '编辑职员',
    route: '/staffInfoEdit',
  },
  staffInfoDetail: {
    name: '职员详情',
    route: '/staffInfoDetail',
  },
  rolesManagement: {
    name: '角色及权限管理',
    route: '/rolesManagement',
  },
  dataInfoManagement: {
    name: '资料属性管理',
    route: '/dataInfoManagement',
  },
  notFound: {
    name: '404页面',
    route: '*',
  },
  platformTypeManagement: {
    name: '平台类型管理',
    route: '/platformTypeManagement',
  },
  addressManagement: {
    name: '地址库管理',
    route: '/addressManagement',
  },
  logisticsResourceManagement: {
    name: '物流资源管理',
    route: '/logisticsResourceManagement',
  },
  goodsTagMgmt: {
    name: '官方标签管理',
    route: '/goodsTagMgmt',
  },
  goodsCategoryMgmt: {
    name: '官方类目管理',
    route: '/goodsCategoryMgmt',
  },
  goodsMgmt: {
    name: '企业自有商品',
    route: '/goodsMgmt',
  },
  qimenDockingMgmt: {
    name: '奇门对接管理',
    route: '/qimenDockingMgmt',
  },
  goodsSpuTypeMgmt: {
    name: '商品类型管理',
    route: '/goodsSpuTypeMgmt',
  },
  bookInfo: {
    name: '图书标品',
    route: '/bookInfo',
  },
  bookInfoAdd: {
    name: '新增图书标品',
    route: '/bookInfoAdd',
  },
  bookInfoEdit: {
    name: '图书标品管理编辑',
    route: '/bookInfoEdit',
  },
  bookInfoView: {
    name: '图书标品详情',
    route: '/bookInfoView',
  },
  customerManagement: {
    name: '客户管理',
    route: '/customerManagement',
  },
  customerManagementDetail: {
    name: '客户管理详情',
    route: '/customerManagementDetail',
  },
  platformGoodsMgmt: {
    name: '选品市场商品管理',
    route: '/platformGoodsMgmt',
  },
  customerTagMgmt: {
    name: '客户标签管理',
    route: '/customerTagMgmt',
  },
  marketZoneMgmt: {
    name: '首页专区管理',
    route: '/marketZoneMgmt',
  },
  standardLogisticsTemplate: {
    name: '物流标准模板',
    route: '/standardLogisticsTemplate',
  },
  systemLog: {
    name: '系统日志',
    route: '/systemLog',
  },
  clientFeedback: {
    name: '客户反馈',
    route: '/clientFeedback',
  },
  platformAnnouncementMgmt: {
    name: '系统公告',
    route: '/platformAnnouncementMgmt',
  },
  addPlatformAnnouncement: {
    name: '新增平台公告',
    route: '/addPlatformAnnouncement',
  },
  editPlatformAnnouncement: {
    name: '修改平台公告',
    route: '/editPlatformAnnouncement',
  },
  customerAuth: {
    name: '客户认证',
    route: '/customerAuth',
  },
  realNameAuthDetail: {
    name: '认证详情',
    route: '/realNameAuthDetail',
  },
  customerChargeCommissionStatistics: {
    name: '客户抽佣统计',
    route: '/customerChargeCommissionStatistics',
  },
}) satisfies Record<string, RouterMapType>;
