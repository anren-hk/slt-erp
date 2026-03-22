import {
  Modal,
  theme,
  Flex,
  Typography,
  Image,
  AntdTree,
  Transfer,
  msgInfo,
  msgSuccess,
} from '@slt/base-ui';
import { forwardRef, useEffect, useState } from 'react';
import { isEmpty } from 'lodash-es';
import { commonFunctionsAdd } from '@slt/utils';
import { useMutation } from '@slt/net-query';
import { commonFunctionsAddOrEdit, type MenuItemDTO } from '@slt/services';

type TreeNode = {
  key: string;
  title: string;
  children?: TreeNode[];
  pagePath?: string;
  disabled?: boolean;
};

type CommonFunctionsAddModalProps = {
  menuList?: MenuItemDTO[];
  selectList: { resourceId: string; id?: any }[];
  reload: () => void;
};
const isChecked = (selectedKeys, eventKey) => selectedKeys.includes(eventKey);
const generateTree = (
  treeNodes: TreeNode[] = [],
  checkedKeys: string[] = [],
): TreeNode[] =>
  treeNodes.map(({ children, pagePath, ...props }) => ({
    ...props,
    disabled: checkedKeys.includes(props.key) || !pagePath,
    checkable: !!pagePath,
    children: generateTree(children, checkedKeys),
  }));

const TreeTransfer = ({ dataSource, targetKeys = [], ...restProps }) => {
  const { token } = theme.useToken();
  const [expandedKeys, setExpandedKeys] = useState([]);
  const [autoExpandParent, setAutoExpandParent] = useState(true);
  const transferDataSource = [];

  function flatten(list = []) {
    list.forEach((item) => {
      transferDataSource.push(item);
      flatten(item.children);
    });
  }

  flatten(dataSource);

  return (
    <Transfer
      {...restProps}
      targetKeys={targetKeys}
      titles={['所有菜单', '常用菜单']}
      dataSource={transferDataSource}
      className="tree-transfer"
      render={(item) => item.title}
      showSelectAll={false}
      // filterOption={filterOption}
      // showSearch
    >
      {({ direction, onItemSelect, selectedKeys }) => {
        if (direction === 'left') {
          const checkedKeys = [...selectedKeys, ...targetKeys];
          return (
            <div
              style={{
                padding: token.paddingXS,
              }}
            >
              <AntdTree
                // treeLoading={false}
                blockNode
                checkable
                checkStrictly
                // // defaultExpandedKeys={[]}
                defaultExpandedKeys={[]}
                // // defaultExpandParent={false}
                // // defaultExpandAll={false}
                checkedKeys={checkedKeys}
                treeData={generateTree(dataSource, targetKeys)}
                autoExpandParent={autoExpandParent}
                expandedKeys={expandedKeys}
                titleRender={(nodeData) => {
                  const style = nodeData.disabled ? { color: '#000000' } : {};
                  return <span style={style}>{nodeData.title}</span>;
                }}
                onExpand={(keys) => {
                  setExpandedKeys(keys);
                  setAutoExpandParent(false);
                }}
                onCheck={(_, { node: { key } }) => {
                  onItemSelect(key, !isChecked(checkedKeys, key));
                }}
                onSelect={(_, { node: { key } }) => {
                  onItemSelect(key, !isChecked(checkedKeys, key));
                }}
              />
            </div>
          );
        }
      }}
    </Transfer>
  );
};

const CommonFunctionsAddModal = forwardRef<
  unknown,
  CommonFunctionsAddModalProps
>((props, ref) => {
  const { reload, selectList, menuList = [] } = props;

  const { mutate: commonFunctionsAddOrEdiMutate } = useMutation(
    commonFunctionsAddOrEdit,
  );

  const [targetKeys, setTargetKeys] = useState<string[]>([]);

  const getTargetHandle = () => {
    setTargetKeys(() => {
      return selectList.map((item) => item.resourceId);
    });
  };

  useEffect(() => {
    getTargetHandle();
  }, [selectList]);

  const onChange = (keys) => {
    setTargetKeys(keys);
  };

  const submit = async (cb: () => void) => {
    if (!targetKeys.length) {
      msgInfo('常用菜单无数据');
      return;
    }

    const data = targetKeys.reduce<
      { resourceId: string; sort: number; id?: any }[]
    >((pre, cur, index) => {
      const selectInfo = selectList.find((val) => val.resourceId === cur);
      const param = !isEmpty(selectInfo) ? { id: selectInfo.id } : {};
      pre.push({
        ...param,
        resourceId: cur,
        sort: index + 1,
      });
      return pre;
    }, []);

    const resData = await commonFunctionsAddOrEdiMutate({
      functionsList: data,
    });
    if (resData.code === 200) {
      msgSuccess('保存成功');
      reload();
      cb();
    }
  };
  return (
    <Modal
      maskArea="body"
      type="edit"
      size="l"
      title="常用菜单设置"
      onCancel={() => {
        getTargetHandle();
      }}
      onOk={submit}
      trigger={
        <Flex
          className="mb-xs h-[98px] w-[80px] cursor-pointer select-none rounded-sm border border-dashed border-border py-[10px]"
          vertical
          align="center"
          gap={4}
        >
          <Image
            src={commonFunctionsAdd}
            width={48}
            height={48}
            preview={false}
          />
          <Typography.Text className="text-base">添加</Typography.Text>
        </Flex>
      }
      onBeforeTrigger={async () => {
        return true;
      }}
    >
      <TreeTransfer
        dataSource={[...menuList.slice(1)]}
        targetKeys={targetKeys}
        onChange={onChange}
      />
    </Modal>
  );
});

export default CommonFunctionsAddModal;
