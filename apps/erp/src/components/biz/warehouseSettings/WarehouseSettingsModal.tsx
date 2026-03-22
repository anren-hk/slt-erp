import { CloudWarehouseSetting } from './cloudWarehouseSetting/CloudWarehouseSetting';
import { OwnerSetting } from './ownerSetting/OwnerSetting';

interface WarehouseSettingsModalProps {
  open?: boolean;
  type: 'oms' | 'wms';
  warehouseId?: string;
  showDefaultWarehouse?: boolean;
  trigger?: JSX.Element;
  onSuccess?: () => void;
  onCancel?: () => void;
}

/**
 * 仓库设置弹窗统一封装
 * 包含货主设置和云仓设置两种类型
 *
 * - 如果通过 trigger 触发（编辑场景），warehouseId 是配置id，应该作为 id 传递
 * - 如果通过 open 控制（新增场景），warehouseId 是仓库id，需要查询仓库信息
 */
export const WarehouseSettingsModal = ({
  open,
  type,
  warehouseId,
  trigger,
  showDefaultWarehouse,
  onCancel,
  onSuccess,
}: WarehouseSettingsModalProps) => {
  if (!type) {
    return null;
  }

  /** 是否是展示编辑状态还是默认展示仓库
   * showDefaultWarehouse：展示默认已经选择的仓库
   * !showDefaultWarehouse：展示编辑状态
   */
  const configId =
    !showDefaultWarehouse && warehouseId ? warehouseId : undefined;
  const newWarehouseId =
    showDefaultWarehouse && warehouseId ? warehouseId : undefined;

  return (
    <>
      {type === 'oms' ? (
        <OwnerSetting
          open={open}
          onCancel={onCancel}
          id={configId}
          warehouseId={newWarehouseId}
          onSuccess={onSuccess}
          trigger={trigger}
          showDefaultWarehouse
        />
      ) : null}

      {type === 'wms' ? (
        <CloudWarehouseSetting
          open={open}
          onCancel={onCancel}
          id={configId}
          warehouseId={newWarehouseId}
          onSuccess={onSuccess}
          trigger={trigger}
          showDefaultWarehouse
        />
      ) : null}
    </>
  );
};
