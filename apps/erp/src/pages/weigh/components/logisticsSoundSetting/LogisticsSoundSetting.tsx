import { useCallback, useMemo, useRef, useState } from 'react';
import { createStyles } from 'antd-style';
import {
  Alert,
  ColumnWidth,
  EditableTable,
  Modal,
  Typography,
  type EditableTableRef,
} from '@slt/base-ui';
import { noSymbolRegexp, type CommonRecord } from '@slt/base-utils';

//暂时不做此功能
export const LogisticsSoundSetting = () => {
  const [visible, setVisible] = useState(false);
  const [dataSource, setDataSource] = useState([{}]);
  const editableTableRef = useRef<EditableTableRef>(null);

  const { styles } = useStyles();

  const showModal = useCallback(() => {
    setVisible(true);
  }, []);

  const handleCancel = useCallback(() => {
    setVisible(false);
  }, []);

  const handleOk = useCallback(async () => {
    const res = await editableTableRef.current?.validateFields();
    if (res) {
      //
    }
  }, []);

  const onRowDataChange = useCallback(
    (row: CommonRecord, list: CommonRecord[], changed: CommonRecord) => {
      setDataSource(list);
    },
    [],
  );

  const columns = useMemo(() => {
    return [
      {
        width: 60,
        title: '序号',
        dataIndex: 'rowIndex',
        key: 'rowIndex',
        editable: false,
        render: (_, idx: number) => idx + 1,
      },
      {
        width: ColumnWidth.Remark,
        title: '物流公司',
        dataIndex: 'goodsInfo',
        key: 'goodsInfo',
        editable: false,
      },
      {
        width: ColumnWidth.Checkbox,
        title: '开启提示音',
        dataIndex: 'a',
        key: 'a',
        valueType: 'switch',
      },
      {
        width: ColumnWidth.Remark,
        title: '提示内容',
        dataIndex: 'b',
        key: 'b',
        valueType: 'input',
        fieldProps: {
          maxLength: 10,
        },
        formItemProps: {
          rulesWithRecord: (record: CommonRecord) => {
            return [
              { required: record?.a, message: '请输入提示内容' },
              {
                pattern: noSymbolRegexp,
                message: '提示内容不能包含特殊字符',
              },
            ];
          },
        },
      },
    ];
  }, []);

  return (
    <>
      <Typography.Link onClick={showModal}>设置提示内容</Typography.Link>
      <Modal
        type="edit"
        size="l"
        title="物流提示音设置"
        open={visible}
        destroyOnClose
        onCancel={handleCancel}
        onOk={handleOk}
        wrapClassName={styles.split_order_modal}
      >
        <Alert
          showIcon
          className="mb-xs"
          message="只有开启提示音的物流公司称重通过时播报语音提示音，提示内容为空则播报物流公司名称，提示内容可以自定义。"
        />
        <EditableTable
          columnsSetting={false}
          resizableHeader={false}
          rowKey="id"
          id="id"
          ref={editableTableRef}
          // loading={isLoading}
          columns={columns}
          dataSource={dataSource}
          pagination={false}
          scroll={{ y: 300 }}
          handleSave={onRowDataChange}
        />
      </Modal>
    </>
  );
};

const useStyles = createStyles(({ token, css, prefixCls }) => {
  return {
    split_order_modal: css`
      .${prefixCls}-modal-body {
        padding-top: ${token.paddingSM}px;
      }
    `,
  };
});
