import { useAuthCheckMap } from '@/hooks/useAuthCheckMap';
import {
  Condition,
  Form,
  Image,
  Partition,
  Radio,
  Result,
  SysTooltip,
  Typography,
  type RadioChangeEvent,
} from '@slt/base-ui';
import { GridCheckboxGroup } from './gridCheckboxGroup/GridCheckboxGroup';

type Props = {
  partitionTitle: string;
  partitionDescription: string;
  selectTypeField: string;
  selectTypeText: string;
  checkboxGroupField: string;
  options: { label: string; value: string }[];
  disabled?: boolean;
  onRefreshClick?: () => void;
};

export const BindBizData = (props: Props) => {
  const {
    partitionTitle,
    partitionDescription,
    selectTypeField,
    selectTypeText,
    checkboxGroupField,
    options,
    disabled,
    onRefreshClick,
  } = props;
  const form = Form.useFormInstance();
  const selectType = Form.useWatch(selectTypeField, form);

  const { authCheckMap } = useAuthCheckMap();

  return (
    <Partition
      title={partitionTitle}
      titleJustify="start"
      extraNode={
        <Typography.Text type="secondary">
          {partitionDescription}
        </Typography.Text>
      }
    >
      {authCheckMap.staffInfo.bindDataPermission ? (
        <>
          <Form.Item name={selectTypeField} normalize={(value) => !!value}>
            <BooleanRadio disabled={disabled} selectTypeText={selectTypeText} />
          </Form.Item>
          <Condition visible={!selectType}>
            <Form.Item name={checkboxGroupField}>
              <GridCheckboxGroup
                disabled={disabled}
                options={options}
                alphabeticalSorting
                onRefreshClick={onRefreshClick}
              />
            </Form.Item>
          </Condition>
        </>
      ) : (
        <Result
          icon={
            <Image
              preview={false}
              width={232}
              height={158}
              src="https://yunti-slt.oss-cn-hangzhou.aliyuncs.com/app/upload/forever/prod/basic/default/41/1554251_696_478_265139daa9aa-46c9-8eb4-389e3c8286ee.png"
            />
          }
          title={
            <Typography.Text className="text-base">
              无绑定数据权限，请联系管理员开通后设置，否则该登录职员将默认无所有数据权限
            </Typography.Text>
          }
        />
      )}
    </Partition>
  );
};

function BooleanRadio(props: {
  selectTypeText: string;
  value?: boolean;
  onChange?: (value: boolean) => void;
  disabled?: boolean;
}) {
  const { selectTypeText, value, onChange, disabled } = props;

  const handleOnChange = (e: RadioChangeEvent) => {
    onChange?.(!!e.target.value);
  };

  return (
    <Radio.Group
      style={{
        display: 'flex',
        gap: 16,
      }}
      value={value ? 1 : 0}
      onChange={handleOnChange}
      options={[
        {
          label: (
            <span>
              全部{selectTypeText}
              <SysTooltip
                title={`当设置职员的数据权限范围为全部${selectTypeText}时，后续新增的${selectTypeText}该职员也默认拥有权限`}
              />
            </span>
          ),
          value: 1,
        },
        { label: `指定${selectTypeText}`, value: 0 },
      ]}
      disabled={disabled}
    />
  );
}
