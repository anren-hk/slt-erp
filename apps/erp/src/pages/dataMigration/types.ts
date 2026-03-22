import { routerMap } from '@/router/routerMap';
export enum MigrationType {
  员工管理 = 1,
  资料包迁移 = 2,
  商品库 = 3,
  我的分销商 = 4,
  我的供应商 = 5,
  客户价格管理 = 6,
  企业信息管理 = 7,
  限价管理 = 8,
  分销商城管理 = 9,
  资金管理分销商 = 10,
  资金管理供应商 = 11,
}

export const enum MigrationStepEnum {
  账号校验 = 0,
  迁移选择 = 1,
  迁移详情 = 2,
}

export enum TaskStatus {
  等待搬移 = 1,
  搬移中 = 2,
  搬移完成 = 3,
  搬移失败 = 4,
}

export interface IMigrationModule {
  key: MigrationType;
  oldModule: string;
  newModule: string;
  viewUrl: RouterMapType;
  migrationRule: string[] | string;
  dependencies?: MigrationType[];
}

export interface MigrationListItem {
  businessType?: MigrationType;
  currentName?: string;
  failedNumber?: number;
  failReason?: string;
  gmtCreate?: string;
  gmtModified?: string;
  id?: number;
  oldName?: string;
  status?: TaskStatus;
  successNumber?: number;
  totalNumber?: number;
  oldModule?: string;
  [property: string]: any;
}

export const moduleData: IMigrationModule[] = [
  {
    key: MigrationType.商品库,
    oldModule: '商品库（仅自发商品）',
    newModule: '商品信息',
    viewUrl: routerMap.goodsInfo,
    migrationRule: [
      '升级时，按对应商品类型升级。若无非图书类商品类型，则老产品非图书类升级为准图书类（缺少资料）',
      '图书类商品，升级时会用ISBN去匹配新产品图书标品，匹配不到继续用商品编码匹配。匹配到则6要素信息取图书标品库的内容，6要素以外的图书字段取老产品；未匹配上，则所有字段信息均取老产品，并用5要素（除作者外）自动创建一条待审核标品',
      '商品升级成功后，会自动通过商品创建一份平台铺货资料，后续可用于上架选品市场或铺货',
    ],
    dependencies: [MigrationType.资料包迁移],
  },
  {
    key: MigrationType.资料包迁移,
    oldModule: '资料包管理',
    newModule: '素材库管理',
    viewUrl: routerMap.materialPackAdmin,
    migrationRule: [
      '新系统会将老系统中的所有文件夹和文件完整迁移',
      '文件迁移后，新系统中的商品和素材库的关联关系也会迁移',
    ],
    dependencies: [MigrationType.商品库],
  },
  {
    key: MigrationType.我的分销商,
    oldModule: '我的分销商',
    newModule: '客户管理 (含信用额度)',
    viewUrl: routerMap.distributorMgmt,
    migrationRule: [
      '分销商迁移后会存成一条线下基础资料，线上分销合作状态不会迁移',
    ],
  },
  {
    key: MigrationType.我的供应商,
    oldModule: '我的供应商',
    newModule: '供应商管理',
    viewUrl: routerMap.supplierMgmt,
    migrationRule: [
      '供应商迁移后会存成一条线下基础资料，线上分销合作状态不会迁移',
    ],
  },
  {
    key: MigrationType.客户价格管理,
    oldModule: '客户价格管理(分销折扣等级)',
    newModule: '分销价格设置 (分销价)',
    viewUrl: routerMap.distributionPrice,
    migrationRule:
      ' 1～5级客户分销价对应搬移老产品的1～5级分销价，公式下拉参数默认=基础分销价，折扣取老产品折扣。',
    dependencies: [MigrationType.商品库, MigrationType.我的分销商],
  },
  {
    key: MigrationType.限价管理,
    oldModule: '限价管理',
    newModule: '商品控价管理',
    viewUrl: routerMap.commodityPriceControlManagement,
    migrationRule: [
      '搬移成功后，控价规则是设置在新系统【平台铺货资料】中',
      '新系统支持对指定分销商设置控价，搬移成功后控价默认对全部分销商生效',
    ],
    dependencies: [MigrationType.商品库, MigrationType.我的分销商],
  },
  {
    key: MigrationType.员工管理,
    oldModule: '员工管理',
    newModule: '职员信息 (仅基础信息不含登录信息)',
    viewUrl: routerMap.staffInfo,
    migrationRule: [
      '搬移时先搬移部门',
      '职员信息只搬移员工编号/姓名 /手机号，其他登录信息（如登录账号/ 密码/角色权限等）不搬移，需要升级后自己设置',
    ],
  },
  {
    key: MigrationType.分销商城管理,
    oldModule: '分销商城管理',
    newModule: '分销商城管理 (联系人/合作说明/推广渠道)',
    viewUrl: routerMap.supplierDistributionMallDetail,
    migrationRule: [
      '截单时间需要在新系统中进行手动维护',
      '老系统中没有售后地址，可以在新系统中进行维护',
      '新系统的地址库为4级地址库，无法和老系统的3级地址库进行匹配，因此发货地址无法搬移，需要手动在新系统中进行维护',
      '新系统中一个员工只能创建一个推广渠道',
      '如果老系统一个员工存在多个推广渠道，则仅取创建时间最新且状态为启用的数据进行搬移',
    ],
  },
  {
    key: MigrationType.资金管理分销商,
    oldModule: '资金管理 (我的分销商)',
    newModule: '期初应收应付 (客户期初应收/预收)',
    viewUrl: routerMap.initialReceivablePayable,
    migrationRule: [
      '搬移时把该客户的授信待结算搬移到期初应收款；专属余额搬移到期初预收款',
      '期初升级有值后，会同步更新新系统中客户管理的预收款、应收账款、可用额度、信用余额、总信用额度字段，同时如果升级了总信用额度，则该客户的控制信用额度开关默认开启',
    ],
  },
  {
    key: MigrationType.资金管理供应商,
    oldModule: '资金管理 (我的供应商)',
    newModule: '期初应收应付 (供应商期初应付/预付)',
    viewUrl: routerMap.initialReceivablePayable,
    migrationRule: [
      '搬移时把该供应商的授信待结算搬移到期初应付款；专属余额搬移到期初预付款',
    ],
  },
  {
    key: MigrationType.企业信息管理,
    oldModule: '企业信息管理',
    newModule: '企业信息',
    viewUrl: routerMap.enterpriseInfo,
    migrationRule: [
      '认证状态将迁移为已认证，个体户不支持迁移认证信息',
      '老系统的企业实名认证中上传了出版物经营许可证时，迁移后认证类型为平台供货；未上传时，认证类型为实名认证',
    ],
  },
];

export interface IMigrationModuleFormData {
  modules?: string[];
  companyOrMobile?: string;
  password?: string;
}
