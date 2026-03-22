import type { EditableTableProps } from '@slt/base-ui';
import { ColumnWidth } from '@slt/base-ui';
import { CodeType } from '../constants';
import type { CodeItemDTO } from '@slt/services';

export const getColumns = (props: {
  canEdit: boolean;
  codeType: CodeType;
  handleInputOnBlur: () => void;
  handleInputOnFocus: () => void;
}): EditableTableProps<CodeItemDTO>['columns'] => {
  const { canEdit, codeType, handleInputOnBlur, handleInputOnFocus } = props;

  /**平台发货代码 */
  const deliveryCodeColumns = [
    {
      width: ColumnWidth.Remark,
      title: '平台类型',
      dataIndex: 'platformName',
      key: 'platformName',
      editable: false,
    },
    {
      width: ColumnWidth.Remark,
      title: '发货代码',
      dataIndex: 'platformShippingCode',
      key: 'platformShippingCode',
      fieldProps: {
        disabled: !canEdit,
        onBlur: handleInputOnBlur,
        onFocus: handleInputOnFocus,
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '更新时间',
      dataIndex: 'gmtModified',
      key: 'gmtModified',
      editable: false,
    },
  ];

  /**电子面单代码 */
  const wayBillCodeColumns = [
    {
      width: ColumnWidth.Remark,
      title: '面单渠道',
      dataIndex: 'waybillChannelName',
      key: 'waybillChannelName',
      editable: false,
    },
    {
      width: ColumnWidth.Remark,
      title: '面单代码',
      dataIndex: 'waybillCode',
      key: 'waybillCode',
      fieldProps: {
        disabled: !canEdit,
        onBlur: handleInputOnBlur,
        onFocus: handleInputOnFocus,
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '更新时间',
      dataIndex: 'gmtModified',
      key: 'gmtModified',
      editable: false,
    },
  ];

  return codeType === CodeType.DeliveryCode
    ? deliveryCodeColumns
    : wayBillCodeColumns;
};
