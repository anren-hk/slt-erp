import clsx from 'clsx';

type Props = {
  children: React.ReactNode;
  isActive?: boolean;
  extraClassName?: string;
  onSelect?: () => void;
};

export const CardItem = (props: Props) => {
  const { isActive, children, extraClassName, onSelect } = props;
  return (
    <div
      onClick={onSelect}
      className={clsx(
        'flex h-[64px] w-[64px] cursor-pointer flex-col items-center justify-center rounded-[4px] bg-[#f5f5f5] text-sm text-text hover:bg-[#e6f4ff] hover:text-blue-6',
        { 'border !border-blue-6 !bg-blue-1 !text-blue-6': isActive },
        extraClassName,
      )}
    >
      {children}
    </div>
  );
};
