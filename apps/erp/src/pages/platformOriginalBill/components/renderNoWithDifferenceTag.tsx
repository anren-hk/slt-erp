import { Tag, Tooltip } from '@slt/base-ui';

type Props = {
  /** 差异 */
  exceptionStatus?: number;
  value: string;
};

export const renderNoWithDifferenceTag = (props: Props) => {
  const { exceptionStatus, value } = props;

  if (!value) {
    return '-';
  }

  return (
    <>
      {exceptionStatus === 1 ? (
        <Tooltip title="当账单已生成费用单或收款单后，如果账单有更新，则系统会自动打上差异标识，如果生成的费用单或收款单需要按账单最新内容更新，可以去手工删除，后续系统会定时自动重新按最新的账单生成">
          <Tag color="red">差异</Tag>
        </Tooltip>
      ) : null}
      {value}
    </>
  );
};
