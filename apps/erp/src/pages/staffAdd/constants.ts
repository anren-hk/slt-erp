export const default_password_str = '********';

export const bindShopDesc =
  '绑定后，订单操作、打单拣货、销售出库、售后等模块都只能看到绑定店铺的单据；绑定后重新登录生效；超级管理员及管理员角色默认拥有全部数据权限不支持设置为指定数据';

export const bindWarehouseDesc =
  '绑定后，仓库列表、开单选择、订单处理、销售报表等模块都只能看到绑定仓库的单据及数据；绑定后重新登录生效；超级管理员及管理员角色默认拥有全部数据权限不支持设置为指定数据';

export const bindDistributorDesc =
  '绑定后，客户列表、开单选择、订单处理、销售报表等模块都只能看到绑定客户的单据及数据；绑定后重新登录生效；超级管理员及管理员角色默认拥有全部数据权限不支持设置为指定数据';

export const bindSupplierDesc =
  '绑定后，供应商列表、开单选择、采购报表等模块都只能看到绑定客户的单据及数据；绑定后重新登录生效；超级管理员及管理员角色默认拥有全部数据权限不支持设置为指定数据';

export const staffInfoMenuItems = [
  {
    key: 'basicInfo',
    label: '基本信息',
  },
  {
    key: 'bindShop',
    label: '绑定店铺',
  },
  {
    key: 'bindWarehouse',
    label: '绑定仓库',
  },
  {
    key: 'bindDistributor',
    label: '绑定客户',
  },
  {
    key: 'bindSupplier',
    label: '绑定供应商',
  },
];
