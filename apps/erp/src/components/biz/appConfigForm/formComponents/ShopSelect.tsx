import { useShopList } from '@/hooks/useShopList';
import {
  ApiSelect,
  Typography,
  useAuthProps,
  type ApiSelectProps,
} from '@slt/base-ui';
import { basicShopSearchInput } from '@slt/services';
import { AddShopModal } from '../../addShopModal/AddShopModal';
import { BasicShopType } from '../../addShopModal/constants';

interface IShopSelectProps extends Omit<ApiSelectProps, 'request'> {
  request?: ApiSelectProps['request'];
  /**显示新增店铺按钮
   * @default true
   */
  showAddBtn?: boolean;
}

/**
 * 公共店铺选择组件
 * @author situ
 */
export const ShopSelect = (props: IShopSelectProps) => {
  const { request, showAddBtn = true, ...restProps } = props;
  const { hasAuth } = useAuthProps({ authId: '172' });
  const { shopTypeList } = useShopList();
  const finalRequest = request ?? basicShopSearchInput;

  return (
    <ApiSelect
      request={finalRequest}
      {...restProps}
      extraNode={
        showAddBtn && hasAuth ? (
          <AddShopModal
            authId="172"
            triggerButtonProps={{ type: 'primary' }}
            basicShopType={BasicShopType.SimpleShop}
            shopTypeList={shopTypeList}
            onReload={() => {}}
            trigger={(onClick) => (
              <Typography.Link onClick={onClick}>新增店铺</Typography.Link>
            )}
          />
        ) : undefined
      }
    />
  );
};
