import {
  ApiSelect,
  Button,
  EllipsisOutlined,
  Flex,
  Form,
  Input,
  Modal,
  Space,
  Spin,
  Typography,
} from '@slt/base-ui';
import {
  stockPlatformBillCategoryQuery,
  type StockPlatformBillCategoryDTO,
} from '@slt/services';
import { useBillsProjectSelect } from './useBillsProjectSelect';
import type { BillsProjectSelectProps } from './types';
import { CollapsibleCheckboxGroup, type GroupListDTO } from '@slt/biz-ui';
import { useMemo } from 'react';

export const BillsProjectSelect = (props: BillsProjectSelectProps) => {
  const {
    platformParams,
    disabled,
    modalRef,
    form,
    projectList,
    highLightValue,
    queryLoading,
    selectedProjectList,
    handleClickMoreIcon,
    handleSearch,
    handleModalOk,
    onChange,
    handleGroupChange,
    ...restProps
  } = useBillsProjectSelect(props);

  const groupList = useMemo(() => {
    const projects = projectList
      .filter((r) => String(r.id) !== '-1')
      .map((r) => ({
        label: r.categoryName,
        value: r.id,
      }));
    const unhandled = projectList
      .filter((r) => String(r.id) === '-1')
      .map((r) => ({
        label: r.categoryName,
        value: r.id,
      }));

    const list: GroupListDTO[] = [];
    if (unhandled.length) {
      list.push({ key: 'unhandled', title: '未处理', options: unhandled });
    }
    if (projects.length) {
      list.push({ key: 'project', title: '项目', options: projects });
    }

    return list;
  }, [projectList]);

  return (
    <Space.Compact style={{ width: '100%' }}>
      <ApiSelect
        {...restProps}
        style={{ width: 'calc(100% - 32px)' }}
        searchKey="categoryName"
        mode="multiple"
        labelInValue
        disabled={disabled}
        fieldNames={{ label: 'categoryName', value: 'id' }}
        params={{ ...platformParams, queryForSelect: true }}
        request={stockPlatformBillCategoryQuery}
        onChange={(value, options) => {
          onChange?.(value, options as StockPlatformBillCategoryDTO[]);
        }}
      />
      <Button
        color="default"
        variant="outlined"
        disabled={disabled}
        style={{ backgroundColor: 'rgba(0, 0, 0, 0.02)' }}
        icon={<EllipsisOutlined />}
        onClick={handleClickMoreIcon}
      />
      <Modal
        type="edit"
        title="账单项目"
        size="l"
        ref={modalRef}
        footer={(onCancel) => (
          <Flex align="center" justify="space-between" className="w-full">
            <Typography.Text>
              已选&nbsp;
              <Typography.Text className="text-primary">
                {selectedProjectList.length}
              </Typography.Text>
              &nbsp;项
            </Typography.Text>
            <Flex gap={8}>
              <Button onClick={onCancel}>取消</Button>
              <Button type="primary" onClick={handleModalOk}>
                确定
              </Button>
            </Flex>
          </Flex>
        )}
      >
        <Form enableUnsavedWarning={false} form={form}>
          <Flex gap={8}>
            <Form.Item name="searchKey" className="!mb-0 flex-1">
              <Input placeholder="搜索" />
            </Form.Item>
            <Button type="primary" onClick={() => handleSearch(false)}>
              搜索
            </Button>
            <Button type="default" onClick={() => handleSearch(true)}>
              重置
            </Button>
          </Flex>
          <Spin spinning={queryLoading}>
            <CollapsibleCheckboxGroup
              highLightValue={highLightValue}
              wrapperClassName="mt-md max-h-[480px] overflow-y-auto"
              optionConfig={{ colNumber: 3 }}
              groupList={groupList}
              value={selectedProjectList}
              onChange={handleGroupChange}
            />
          </Spin>
        </Form>
      </Modal>
    </Space.Compact>
  );
};
