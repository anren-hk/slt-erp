export type AddAddressProps = {
  type: OperateType;
  nodeId?: string;
  onReload: () => void;
};

export enum OperateType {
  /**新增 */
  Add = 1,
  /**编辑 */
  Edit = 2,
}

export type AddressDTO = {
  /**行政区划名称 */
  addressName: string;
  /**行政区划编码 */
  addressCode: string;
  /**行政区划类型 */
  typeCaption: string;
};

export type AddressFormItems = {
  /**上级行政区划 */
  parentIds: string[];
  /**行政区划名称 */
  addressName: string;
  /**行政区划编码 */
  addressCode: string;
};
