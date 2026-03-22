import { ShopAuthStatus, ShopType } from '@/components/biz';

export const shopTypeOptions = [
  { label: '线上店铺', value: ShopType.OnlineShop },
  { label: '线下店铺', value: ShopType.OfflineShop },
  { label: '面单店铺', value: ShopType.ExpressShop },
  // { label: '奇门店铺', value: ShopType.QiMenShop },
];

export const enableOptions = [
  { label: '启用', value: 1 },
  { label: '停用', value: 0 },
];

export const authOptions = [
  { label: '未授权', value: ShopAuthStatus.Unauthorized },
  { label: '已授权', value: ShopAuthStatus.Authorized },
  { label: '无需授权', value: ShopAuthStatus.NoNeedAuthorized },
  { label: '已过期', value: ShopAuthStatus.Expired },
];

export enum BillPullAuth {
  Authorized = 1,
  Unauthorized = 0,
}

export const billPullAuthOptions = [
  { label: '已授权', value: BillPullAuth.Authorized },
  { label: '未授权', value: BillPullAuth.Unauthorized },
];
