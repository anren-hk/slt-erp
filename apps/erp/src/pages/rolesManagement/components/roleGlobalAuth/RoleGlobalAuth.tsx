import {
  Checkbox,
  Flex,
  Typography,
  useAuthProps,
  useDesignToken,
} from '@slt/base-ui';
import { useRoleGlobalAuth, type Props } from './RoleGlobalAuth.biz';
import { globalAuthOptionDescription } from './utils';

export const RoleGlobalAuth = (props: Props) => {
  const { globalAuth, checkedList, authId, disabled } = props;
  const { handleCheckboxChange } = useRoleGlobalAuth(props);

  const authProps = useAuthProps({ authId, disabled });

  const token = useDesignToken();

  const containerStyle = {
    backgroundColor: token.colorBgLayout,
    padding: token.paddingXS,
  };

  return (
    <Flex className="h-full" style={containerStyle}>
      <div
        style={{
          backgroundColor: token.colorWhite,
          width: '100%',
          height: '100%',
          padding: token.paddingLG,
        }}
      >
        <Checkbox.Group
          disabled={authProps.disabled}
          value={checkedList}
          onChange={handleCheckboxChange}
        >
          {globalAuth?.map((item) => (
            <Flex key={item.id}>
              <Checkbox value={item.id}>
                {item.globalResourceName}
                <Typography.Text className="ml-lg" type="secondary">
                  {globalAuthOptionDescription[item.id]}
                </Typography.Text>
              </Checkbox>
            </Flex>
          ))}
        </Checkbox.Group>
      </div>
    </Flex>
  );
};
