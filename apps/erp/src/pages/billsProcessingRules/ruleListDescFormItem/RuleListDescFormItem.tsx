import {
  Condition,
  Flex,
  Form,
  Input,
  MinusCircleFilled,
  PlusCircleFilled,
  Select,
} from '@slt/base-ui';
import { ConditionTypeEnum } from '../types';
import { enumToOptions } from '@slt/utils';
import { DELETE_ICON_CLASS, DISABLED_ICON_CLASS } from '../data';

type Props = {
  itemIndex: number;
  hasEditAuth: boolean;
  onRulesChange: () => void;
};

export const RuleListDescFormItem = (props: Props) => {
  const { itemIndex, hasEditAuth, onRulesChange } = props;

  return (
    <Form.List
      name={[itemIndex, 'platformBillFieldValue']}
      initialValue={[{ conditionType: ConditionTypeEnum['满足'] }]}
    >
      {(fields, { add, remove }) => (
        <Flex
          flex={1}
          className={fields.length > 1 ? 'ml-[20px]' : 'ml-[12px]'}
        >
          {fields.length > 1 ? (
            <div className="my-[16px] h-[64px] w-[20px] rounded-s-[3px] border border-r-0 border-solid border-fill" />
          ) : (
            <PlusCircleFilled
              className={`mr-[12px] h-[32px] text-lg ${hasEditAuth ? 'text-text-tertiary hover:text-primary' : DISABLED_ICON_CLASS}`}
              onClick={() => {
                add({ conditionType: ConditionTypeEnum['或者'] });
                onRulesChange();
              }}
            />
          )}
          <Flex vertical flex={1} gap={32}>
            {fields.map((item) => {
              const options = enumToOptions(
                ConditionTypeEnum,
                item.name ? [ConditionTypeEnum['满足']] : [],
              );

              return (
                <Flex key={item.name} gap={24}>
                  <Form.Item
                    name={[item.name, 'conditionType']}
                    className="w-[120px]"
                    hidden={!item.name}
                  >
                    <Select
                      placeholder="请选择"
                      disabled={!hasEditAuth}
                      options={options}
                    />
                  </Form.Item>
                  <Form.Item
                    name={[item.name, 'fieldValue']}
                    className="flex-1"
                    rules={[{ whitespace: true }]}
                  >
                    <Input
                      placeholder="请输入"
                      maxLength={100}
                      disabled={!hasEditAuth}
                    />
                  </Form.Item>
                  <Condition visible={item.name > 0}>
                    <MinusCircleFilled
                      className={`text-lg ${hasEditAuth ? DELETE_ICON_CLASS : DISABLED_ICON_CLASS}`}
                      onClick={() => {
                        remove(item.name);
                        onRulesChange();
                      }}
                    />
                  </Condition>
                </Flex>
              );
            })}
          </Flex>
        </Flex>
      )}
    </Form.List>
  );
};
