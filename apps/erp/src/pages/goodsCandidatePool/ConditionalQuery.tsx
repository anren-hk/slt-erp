import { Form, Partition, type NewFormInstance } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { QueryForm } from '@slt/biz-ui';
import { twMerge } from 'tailwind-merge';
import { queryFormList } from './columns';
import { BIZ_TABLE_FORM_ID, handleSearchFormKeyDown } from '@slt/utils';

type Props = {
  form: NewFormInstance<CommonRecord>;
  onQuery: (values: CommonRecord) => void;
  onReset: () => void;
};

/**
 * @description 我的待选品库 - 条件筛选
 * @author anye
 * @date 2024-12-03
 */
export const ConditionalQuery = (props: Props) => {
  const { form, onQuery, onReset } = props;

  return (
    <Partition className={twMerge('rounded-lg')} title="我的待选品库">
      <Form
        form={form}
        enableUnsavedWarning={false}
        labelWidth={70}
        onFinish={onQuery}
        id={BIZ_TABLE_FORM_ID}
        onKeyDown={(e) => {
          handleSearchFormKeyDown(
            e,
            form,
            () =>
              form
                ?.validateFields()
                .then((res: unknown) => onQuery(res as CommonRecord)),
            BIZ_TABLE_FORM_ID,
          );
        }}
      >
        <QueryForm
          list={queryFormList}
          isTableFullScreen={false}
          onReset={onReset}
        />
      </Form>
    </Partition>
  );
};
