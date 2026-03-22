import {
  Button,
  Checkbox,
  Flex,
  Input,
  Space,
  useAuthProps,
  useDesignToken,
  type AuthId,
} from '@slt/base-ui';
import { useStyles } from './RoleFunctionAuth.styles';
import { useRoleFunctionAuth } from './RoleFunctionAuth.biz';
import { useCallback } from 'react';
import type { RoleListResourceDTOWithStatus } from './utils';
import type { RoleListResourceDTO } from 'packages/services/src';

export type RoleFunctionAuthProps = {
  authState?: RoleListResourceDTOWithStatus[];
  setAuthState: (authState: RoleListResourceDTOWithStatus[]) => void;
  disabled?: boolean;
  authId?: AuthId;
  authSource?: RoleListResourceDTO[];
  selectedRole: any;
  authSourceReload: () => Promise<void>;
  onChange?: (authData: any) => void;
  setDataChange: (change: boolean) => void;
};

export const RoleFunctionAuth = (props: RoleFunctionAuthProps) => {
  const { authId, authState } = props;

  const {
    searchInput,
    currentSelectedMenu,
    secondMenus,
    thirdMenus,
    isCheckAll,
    indeterminate,
    setSearchInput,
    handleSearchAuth,
    handleFirstClick,
    handleSecondClick,
    handleCheck,
  } = useRoleFunctionAuth(props);

  const authProps = useAuthProps({ authId, disabled: props.disabled });

  const { styles, cx } = useStyles();
  const token = useDesignToken();

  const renderTitleWithSearch = useCallback(
    (title: string) => {
      if (
        searchInput &&
        title.toLowerCase().includes(searchInput.toLowerCase())
      ) {
        const index = title.toLowerCase().indexOf(searchInput.toLowerCase());
        const before = title.slice(0, index);
        const after = title.slice(index + searchInput.length);

        return (
          <span>
            {before}
            <span style={{ color: token.colorPrimary, fontWeight: 'bold' }}>
              {searchInput}
            </span>
            {after}
          </span>
        );
      }
      return title;
    },
    [searchInput, token.colorPrimary],
  );

  return (
    <Flex vertical className={styles.container}>
      <Space className={styles.checkAllSpace}>
        <Checkbox
          disabled={authProps.disabled}
          onChange={(e) =>
            handleCheck({
              checked: e.target.checked,
              isAll: true,
              target: undefined,
            })
          }
          checked={isCheckAll}
          indeterminate={indeterminate}
        >
          全选
        </Checkbox>
        <Input
          value={searchInput}
          style={{ width: 354 }}
          placeholder="输入菜单名称/功能权限名称查询"
          onChange={(e) => setSearchInput(e.target.value)}
          onPressEnter={handleSearchAuth}
        />
        <Button type="primary" onClick={handleSearchAuth}>
          查询
        </Button>
      </Space>
      <Flex flex={1} style={{ margin: 8 }}>
        <Flex style={{ backgroundColor: 'white', height: '100%' }}>
          <Flex style={{ width: 324 }}>
            <Flex vertical style={{ width: '50%' }}>
              <div
                className={cx(styles.checkboxHeader, styles.checkboxBlockOdd)}
              >
                一级菜单
              </div>
              <Flex
                vertical
                flex={1}
                className={cx(styles.checkboxArea, styles.checkboxBlockOdd)}
              >
                {authState?.map((first) => (
                  <Flex
                    className={cx(styles.checkboxItem, {
                      [styles.activeMenu]:
                        currentSelectedMenu.first?.key === first.key,
                    })}
                    key={first.key}
                    onClick={() => handleFirstClick(first)}
                    gap="small"
                  >
                    <Checkbox
                      disabled={authProps.disabled}
                      onChange={(e) =>
                        handleCheck({
                          checked: e.target.checked,
                          target: first,
                        })
                      }
                      checked={first.checked}
                      indeterminate={first.indeterminate}
                    />
                    <div>{renderTitleWithSearch(first.title)}</div>
                  </Flex>
                ))}
              </Flex>
            </Flex>
            <Flex vertical style={{ width: '50%' }}>
              <div
                className={cx(styles.checkboxHeader, styles.checkboxBlockEven)}
              >
                二级菜单
              </div>
              <Flex vertical className={styles.checkboxArea}>
                {secondMenus?.map((second) => (
                  <Flex
                    className={cx(styles.checkboxItem, {
                      [styles.activeMenu]:
                        currentSelectedMenu.second?.key === second.key,
                    })}
                    key={second.key}
                    onClick={() => handleSecondClick(second)}
                    gap="small"
                  >
                    <Checkbox
                      disabled={authProps.disabled}
                      onChange={(e) =>
                        handleCheck({
                          checked: e.target.checked,
                          target: second,
                        })
                      }
                      checked={second.checked}
                      indeterminate={second.indeterminate}
                    />
                    <div>{renderTitleWithSearch(second.title)}</div>
                  </Flex>
                ))}
              </Flex>
            </Flex>
          </Flex>
        </Flex>
        <Flex
          vertical
          flex={1}
          style={{ marginLeft: 8, backgroundColor: 'white' }}
        >
          <Flex style={{ width: '100%' }}>
            <div
              style={{ width: 162 }}
              className={cx(styles.checkboxHeader, styles.checkboxBlockOdd)}
            >
              三级菜单
            </div>
            <div
              className={cx(
                styles.checkboxHeader,
                styles.checkboxBlockEven,
                'flex-1',
              )}
            >
              功能明细权限
            </div>
          </Flex>
          {thirdMenus?.map((third) => (
            <Flex key={third.key} style={{ width: '100%' }}>
              <Flex
                align="center"
                style={{ width: 162 }}
                className={cx(styles.checkboxItem, styles.checkboxBlockOdd)}
              >
                <Checkbox
                  disabled={authProps.disabled}
                  onChange={(e) =>
                    handleCheck({
                      checked: e.target.checked,
                      target: third,
                    })
                  }
                  checked={third.checked}
                  indeterminate={third.indeterminate}
                >
                  {renderTitleWithSearch(third.title)}
                </Checkbox>
              </Flex>
              <Flex flex={1}>
                <Flex
                  wrap
                  gap="small"
                  className={cx(styles.checkboxItem, styles.checkboxBlockEven)}
                >
                  {third?.children?.map((funcAuth) => (
                    <Checkbox
                      disabled={authProps.disabled}
                      key={funcAuth.key}
                      checked={funcAuth.checked}
                      onChange={(e) =>
                        handleCheck({
                          checked: e.target.checked,
                          target: funcAuth,
                        })
                      }
                    >
                      {renderTitleWithSearch(funcAuth.title)}
                    </Checkbox>
                  ))}
                </Flex>
              </Flex>
            </Flex>
          ))}
        </Flex>
      </Flex>
    </Flex>
  );
};
