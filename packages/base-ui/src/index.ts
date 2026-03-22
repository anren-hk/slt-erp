/* antd的组件需在文件最先导出，保证自定义的同名组件不被覆盖 */
export * from '@ant-design/icons';
export * from 'antd';
export * from 'antd/es/button';
export {
  Modal as AntdModal,
  Table as AntdTable,
  Tree as AntdTree,
  message as antdMessage,
} from 'antd';
export type { DefaultOptionType } from 'antd/es/cascader';
export type { CheckboxChangeEvent, CheckboxGroupProps } from 'antd/es/checkbox';
export type { TextAreaProps } from 'antd/es/input';
export { default as zhCN } from 'antd/es/locale/zh_CN';
export { type ItemType as MenuItemType } from 'antd/es/menu/interface';
export { type LabeledValue, type SelectValue } from 'antd/es/select';
export type { ColumnsType } from 'antd/es/table';
export { type GetRowKey, type RowSelectionType } from 'antd/es/table/interface';
export type {
  ColumnType as AntdTableColumnType,
  SorterResult,
  FilterValue,
  SortOrder,
  TableCurrentDataSource,
} from 'antd/es/table/interface';
/* antd end */

export { Select } from './select/Select';

export { Image } from './image/Image';

export { Input } from './input/trimInput';

export * from './context/PageContext';

export * from './types/rcTypes';

export { Tree } from './tree/Tree';
export type { TreeDataNodeWithParents, TreeProps } from './tree/types';

export { Condition } from './condition/Condition';
export type { ConditionProps } from './condition/types';

export { Dropdown as AntdDropdown } from 'antd';
export { Dropdown } from './dropdown/Dropdown';

export type { DropdownMenuProps, DropdownProps } from './dropdown/Dropdown';

export { Typography } from './typography/Typography';
export type {
  LinkProps,
  TextProps,
  TitleProps,
  TypographyProps,
} from './typography/Typography';
export { RequiredLabel } from './requiredLabel/RequiredLabel';

export * from './form/configForm/ConfigForm';
export * from './form/configForm/ConfigForm.types';
export { checkInputRules, getDateTimeRanges } from './form/configForm/utils';
export { unsavedChangesDiscardConfirm } from './form/unsavedChangesDiscardConfirm';

export { Form } from './form/baseForm/BaseForm';
export type {
  FormProps,
  NewFormInstance,
} from './form/baseForm/BaseForm.types';
export {
  inputNumberProps,
  RANGE_FORM_ITEM_TYPE,
  NO_NEED_FORM_ITEM_WRAP_TYPE,
} from './form/configForm/constants';
export { useFormManagementActions } from './form/store/actions';
export { formManagementStore } from './form/store/store';

export { Button, type ButtonProps } from './button/Button';

export { modalWidthBySizeType } from './modal/antdModal/constants';
export { Modal } from './modal/antdModal/Modal';
export type {
  ModalFuncProps,
  ModalProps,
  ModalRef,
  ModalSize,
  OnCancel,
  OnOk,
} from './modal/antdModal/types';

export {
  basicImageType,
  defaultAcceptImageSuffix,
  UploadTypeEnum,
  FROM_ITEM_ERROR_PLACEHOLDER,
  MAX_AUTO_CORRECT_IMAGE_SIZE,
} from './upload/constants';

export {
  imageValidatorAllMaxSizeRules,
  imageValidatorRules,
} from './upload/utils';

export { YTUpload } from './upload/ytUpload/YTUpload';

export { FileUpload } from './upload/fileUpload/FileUpload';
export type { FileUploadProps } from './upload/fileUpload/FileUpload.types';
export type { IUploadFile } from './upload/fileUpload/uploadFileItem/UploadFileItem.types';

export { HeaderUpload } from './upload/headerUpload/HeaderUpload';
export { MediaUpload } from './upload/mediaUpload/MediaUpload';
export type { MediaUploadProps } from './upload/mediaUpload/MediaUpload.types';
export { SingleImageUpload } from './upload/mediaUpload/SingleImageUpload';
export { SmallImageUpload } from './upload/mediaUpload/SmallImageUpload';
export { AttachmentUpload } from './upload/attachmentUpload/AttachmentUpload';
export { AttachmentInfoView } from './upload/attachmentUpload/AttachmentInfoView';
export type {
  AttachmentUploadProps,
  AttachmentInfoViewProps,
  FileUploadItemProps,
} from './upload/attachmentUpload/types';

export { IconFont } from './iconFont/IconFont';
export type { IconFontType } from './iconFont/IconFont';

export * from './message/Message';
export { messageComponent as message } from './message/messageComponent/MessageComponent';
export { EditableTableRow } from './editableTable/EditableTableRow';
export { EditableTableCell } from './editableTable/EditableTableCell';
export { EditableTable } from './editableTable/EditableTable';
export * from './editableTable/types';

export { VideoPlayer } from './videoPlayer/VideoPlayer';
export { VideoPlayerModal } from './videoPlayerModal/VideoPlayerModal';

export { GoodsImage } from './goodsImage/GoodsImage';
export type { GoodsImageProps } from './goodsImage/types';

export { SortTable } from './sortTable/SortTable';
export type { SortTableProps } from './sortTable/types';
export {
  Table,
  TableExpandColumn,
  useLayoutChange,
  getLayoutConfigById,
  setLayoutConfigById,
  type LayoutConfigItem,
  type NestedStructure,
  type OrderStructure,
} from './table';
export type { AnyObject, TableColumnType, TableProps } from './table/types';
export { ColumnWidth } from './table/utils/columnWidth';
export { formatColumnsSetting } from './table/utils/formatColumnsSetting';
export type FixedType = 'left' | 'right' | boolean;

export { ConfirmButton } from './confirmButton/ConfirmButton';
export * from './confirmButton/ConfirmButton.type';

export { TableOperationGroup } from './tableOperationGroup/TableOperationGroup';
export * from './tableOperationGroup/types';

export { LocalSearchSelect } from './select/localSearchSelect/LocalSearchSelect';
export type { LocalSearchProps } from './select/localSearchSelect/LocalSearchSelect.types';

export { ApiTableSelect } from './select/apiTableSelect/ApiTableSelect';
export * from './select/apiTableSelect/ApiTableSelect.type';

export { ApiSelect } from './select/apiSelect/ApiSelect';
export type {
  ApiSelectProps,
  IOption,
  StrOption,
} from './select/apiSelect/ApiSelect.types';

export { NotFoundComponent } from './notFound/NotFoundComponent';

export { Partition } from './partition/Partition';
export type { PartitionProps } from './partition/Partition.type';

export { InputEditModal } from './inputEditModal/InputEditModal';

export { InputNumber } from './input/inputNumber/InputNumber';
export { RangeInputNumber } from './input/rangeInputNumber/RangeInputNumber';
export type { RangeInputNumberProps } from './input/rangeInputNumber/RangeInputNumber.type';

export { ApiCascader } from './cascader/ApiCascader';
export { Cascader } from './cascader/Cascader';
export * from './cascader/types';
export { findTreePathByValue } from './cascader/utils';

export { ModalContentWrapped } from './modalContentWrapped/ModalContentWrapped';
export {
  defaultModalContentHeight,
  useModalContentScrollY,
} from './modalContentWrapped/useModalContentScrollY';

export { TagGroup } from './tagGroup/TagGroup';
export type { TagGroupData, TagGroupProps } from './tagGroup/types';

export * from './provider/BizAppProvider';
export * from './provider/theme';

export { FullSpin } from './fullSpin/FullSpin';
export * from './fullSpin/types';

export * from './sysTooltip/SysTooltip';

export * from './ImageCropper';

export * from './verticalSplitPane';
export { IconCollapse } from './verticalSplitPane/IconCollapse';

export { IconList } from './iconList/IconList';
export * from './iconList/types';

export { ResponsiveGridLayout } from './responsiveGridLayout/ResponsiveGridLayout';
export * from './responsiveGridLayout/types';
export { useResponsiveItemWidth } from './responsiveGridLayout/useResponsiveItemWidth';

export { SortQuery } from './sortQuery/SortQuery';
export * from './sortQuery/types';

export { InfiniteScrollList } from './infiniteScrollList/InfiniteScrollList';
export * from './infiniteScrollList/types';

export { Empty } from './empty/Empty';

export { LinkButton } from './linkButton/LinkButton';
export { PartitionFormPage } from './partitionFormPage/PartitionFormPage';

/** hooks 导出 */
export { useAnchor } from './hooks/useAnchor';
export { useDesignToken } from './hooks/useDesignToken/useDesignToken';
export {
  useLoadGlobalSetting,
  useGlobalSetting,
} from './hooks/useGlobalSetting';
export { useLocalStorage } from './hooks/useStorage/useLocalStorage';
export type * from './hooks/useStorage/useLocalStorage.type';
export { useSessionStorage } from './hooks/useStorage/useSessionStorage';
export type * from './hooks/useStorage/useSessionStorage.type';
export { useTableScrollY } from './hooks/useTableScrollY';
export { useValueTypeMap } from './hooks/useValueTypeMap';
export { useBasicValueTypeMap } from './hooks/useBasicValueTypeMap';
export * from './hooks/useAuthProps';

export { PopoverFormItem } from './popoverFormItem/PopoverFormItem';

export { LifespanRangePicker } from './lifespanRangePicker/LifespanRangePicker';
export * from './lifespanRangePicker/LifespanRangePicker.types';

export * from './validTimeRangePicker/type';
export { ValidTimeRangePicker } from './validTimeRangePicker/ValidTimeRangePicker';

export * from './colorPicker/types';

export { Avatar } from './avatar/Avatar';
export type { AvatarProps } from './avatar/types';

export { useContrastColor } from './hooks/useContrastColor';

export { BatchModify } from './batchModify/BatchModify';
export { CustomCollapse } from './customCollapse/CustomCollapse';
export { CustomTabs } from './customTabs/CustomTabs';

export { SpecialCountsInput } from './input/specialCountsInput/SpecialCountsInput';
export {
  getSpecialCounts,
  interceptExceedFormatter,
  interceptByCharacterCount,
} from './input/specialCountsInput/utils';

export { NoImageSpace } from './noImageSpace/NoImageSpace';
export * from './upload/checkImage/type';

export { Switch, type SwitchProps } from './switch/Switch';
export { CustomAnchor } from './customAnchor/CustomAnchor';

export { CollapsibleSplitter } from './collapsibleSplitter';

export { WangEditor } from './wangEditor/WangEditor';
export { EditorCustomModalMenu } from './wangEditor/components/editorCustomModalMenu/EditorCustomModalMenu';

export { ExportSvg } from './exportSvg/ExportSvg';

export { Collection } from './collection/Collection';
export * from './collection/Collection.types';

export { QueryFilterWithConfig } from './queryFilterWithConfig/QueryFilterWithConfig';
export { BatchInputModal } from './queryFilterWithConfig/BatchInputModal';

export { CustomSegmented } from './customSegmented/CustomSegmented';

export { Pagination } from './pagination/Pagination';

export * from './typographyV2/TypographyV2';

export * from './bankIcon/bankIcon';
export * from './bankIcon/types';

export * from './picker/rangePicker/RangePicker';
export * from './picker/rangePicker/RangePicker.type';
export * from './picker/rangePickerWithExternalOptions/RangePickerWithExternalOptions';
export * from './picker/rangePickerWithExternalOptions/RangePickerWithExternalOptions.type';
export { DatePicker, type DatePickerProps } from './picker/DatePicker';
