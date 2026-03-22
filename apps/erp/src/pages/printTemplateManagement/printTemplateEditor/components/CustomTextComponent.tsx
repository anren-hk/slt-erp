import { Input } from '@slt/base-ui';

type Props = {
  inputVal?: string;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onPressEnter: () => void;
};

/**自定义文本控件 */
export const CustomTextComponent = (props: Props) => {
  const { inputVal, onInputChange, onPressEnter } = props;
  return (
    <>
      <div className="mb-xs">自定义文本</div>
      <Input
        className="w-full"
        placeholder="自定义文本，回车添加"
        value={inputVal}
        maxLength={100}
        onChange={onInputChange}
        onPressEnter={onPressEnter}
        onBlur={onPressEnter}
      />
    </>
  );
};
