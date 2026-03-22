import { useMemo, useState } from 'react';
import { Form, msgSuccess } from '@slt/base-ui';
import type { AddAddressProps, AddressFormItems } from '../types';
import { OperateType } from '../types';
import type { TreeDataDTO } from '@slt/services';
import {
  queryAddressTreeData,
  addAddress,
  getAddressDetail,
  editAddress,
} from '@slt/services';

export const useAddAddress = (props: AddAddressProps) => {
  const { type, nodeId, onReload, ...rest } = props;
  const [visible, setVisible] = useState(false);
  const [treeData, setTreeData] = useState([]);

  const [form] = Form.useForm<AddressFormItems>();

  const isAdd = useMemo(() => type === OperateType.Add, [type]);

  const showModal = () => {
    setVisible(true);
    if (isAdd) {
      getTreeData();
    } else {
      getAddressInfo();
    }
  };

  const handleCancel = () => {
    form.resetFields();
    setVisible(false);
  };

  const getAddressInfo = async () => {
    const res = await getAddressDetail({ nodeId, removeTopNode: false });
    if (res.data) {
      const {
        addressName,
        addressCode,
        treeVOList = [],
        cascadeNodeList,
      } = res.data;

      if (treeVOList?.length) {
        const list = formatTreeData(treeVOList);
        setTreeData(list);
      }

      form.setFieldsValue({
        addressName,
        addressCode,
        parentIds: cascadeNodeList?.map((item) => item.value + ''),
      });
    }
  };

  const handleOk = () => {
    form.validateFields().then(async (values) => {
      const { parentIds = [], ...rest } = values;
      const parentId = !isAdd
        ? parentIds[parentIds.length - 2]
        : parentIds[parentIds.length - 1];
      const params = {
        ...rest,
        nodeId: !isAdd ? nodeId : undefined,
        parentId: Number(parentId) || 1,
      };
      const api = isAdd ? addAddress : editAddress;
      const res = await api(params);
      if (res.success) {
        msgSuccess(`${isAdd ? '新增' : '编辑'}成功`);
        handleCancel();
        onReload();
      }
    });
  };

  const getTreeData = async (nodeId?: string, targetOption?: TreeDataDTO) => {
    const res = await queryAddressTreeData({ nodeId });
    const { data = [] } = res;
    if (nodeId && targetOption) {
      const list = formatTreeData(data);
      targetOption.loading = false;
      targetOption.children = list;
      targetOption.isLeaf = !list?.length;
      setTreeData([...treeData]);
    } else {
      const list = formatTreeData(data);
      setTreeData(list);
    }
  };

  const loadTreeData = (selectedOptions: TreeDataDTO[]) => {
    const targetOption = selectedOptions[
      selectedOptions.length - 1
    ] as TreeDataDTO;
    targetOption.loading = true;
    if (!targetOption?.children) {
      getTreeData(targetOption?.key, targetOption);
    }
  };

  const formatTreeData = (list: TreeDataDTO[]) => {
    return list?.map((item) => {
      const newItem = { ...item };
      newItem.isLeaf = item.leaf;
      if (item.children) {
        newItem.children = formatTreeData(newItem.children || []);
      }
      return newItem;
    });
  };

  return {
    isAdd,
    visible,
    form,
    treeData,
    loadTreeData,
    showModal,
    handleOk,
    handleCancel,
    ...rest,
  };
};
