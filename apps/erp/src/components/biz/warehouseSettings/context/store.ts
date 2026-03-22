import { createCtx } from '@slt/utils';
import type { CloudWarehouseDockingDTO } from '@slt/services';

export interface CloudWarehouseConsoleContext {
  activeWarehouse?: CloudWarehouseDockingDTO;
  reload: () => void;
}

const [useCloudWarehouseConsoleContext, CloudWarehouseConsoleContextProvider] =
  createCtx<CloudWarehouseConsoleContext>();

export {
  useCloudWarehouseConsoleContext,
  CloudWarehouseConsoleContextProvider,
};
