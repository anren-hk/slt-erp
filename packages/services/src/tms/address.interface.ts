export type AddAddressParams = {
  /**行政区域名称 */
  addressName: string;
  /**行政区域编码 */
  addressCode: string;
  /**节点id */
  parentId: number;
  /**原节点id */
  nodeId?: string;
};

export type TreeDataDTO = {
  title: string;
  key: string;
  /**后端返回字段，无法返回isLeaf */
  leaf?: boolean;
  isLeaf?: boolean;
  loading?: boolean;
  level: number;
  children?: TreeDataDTO[];
};

export type GetAddressDetail = {
  addressName: string;
  addressCode: string;
  /**树结构信息 */
  treeVOList: TreeDataDTO[];
  /**所选节点信息 */
  cascadeNodeList: CascadeNodeDTO[];
};

export type QueryAddressTreeDataParams = {
  nodeId?: string;
  addressName?: string;
};

export type CascadeNodeDTO = {
  label: string;
  value: string;
};

/**
 * IntelligentAddressVO
 */
export type IntelligentAddressVO = {
  /**
   * 市，字符串数字
   */
  city?: number;
  cityName?: string;
  /**
   * 区/县，字符串数字
   */
  county?: number;
  countyName?: string;
  /**
   * 姓名
   */
  name?: string;
  /**
   * 手机号
   */
  phone?: string;
  /**
   * 省，字符串数字
   */
  province?: number;
  provinceName?: string;
  /**
   * 乡镇、街道，字符串数字
   */
  town?: number;
  townName?: string;
  //详细地址
  detail?: string;
  [property: string]: any;
};

export type QueryAddressDetailParams = {
  /**末级地址id */
  nodeId?: string;
  /**是否移除第一级地址 */
  removeTopNode?: boolean;
};
