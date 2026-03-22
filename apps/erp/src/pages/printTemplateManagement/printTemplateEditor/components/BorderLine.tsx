import clsx from 'clsx';

type Props = {
  width: number;
  height: number;
};

/**左、上边框毫米虚线 */
export const BorderLine = (props: Props) => {
  const { width, height } = props;

  const w = width + 'mm';
  const h = height + 'mm';

  const renderLineTop = () => {
    const len = Math.ceil(width / 10);
    const list = new Array(len).fill(1);
    return list.map((_, idx) => {
      return (
        <div
          className="relative h-[14px] w-[37.8px] shrink-0 border-r border-[#aaa] first:border-l"
          key={idx}
        >
          <span className="absolute right-[2px] top-[-4px] scale-[.8] transform text-[12px] leading-[12px] text-[#000] opacity-50">
            {idx + 1}
          </span>
          {new Array(9).fill(1).map((_, idx2) => {
            return (
              <span
                key={idx2}
                className={clsx(
                  'float-left ml-[2.78px] mt-[8px] block h-[6px] w-[1px] bg-[#aaa]',
                  idx2 === 4 ? '!mt-[5px] !h-[9px]' : '',
                )}
              />
            );
          })}
        </div>
      );
    });
  };

  const renderLineLeft = () => {
    const len = Math.ceil(height / 10);
    const list = new Array(len).fill(1);
    return list.map((_, idx) => {
      return (
        <div
          key={idx}
          className="relative left-[10px] h-[37.8px] w-[14px] shrink-0 border-b border-[#aaa] first:border-t"
        >
          <span className="absolute bottom-[2px] left-[-7px] scale-[.8] transform text-[12px] leading-[12px] text-[#000] opacity-50">
            {idx + 1}
          </span>
          {new Array(9).fill(1).map((_, idx2) => {
            return (
              <span
                key={idx2}
                className={clsx(
                  'float-left ml-[8px] mt-[2.78px] block h-[1px] w-[6px] bg-[#aaa]',
                  idx2 === 4 ? '!ml-[5px] !w-[9px]' : '',
                )}
              />
            );
          })}
        </div>
      );
    });
  };

  return (
    <div className="absolute left-0 top-0" style={{ width: w, height: h }}>
      <div
        className="absolute left-0 top-[-18px] h-[20px] overflow-hidden"
        style={{ width: w }}
      >
        <div className="flex h-[20px] items-center">{renderLineTop()}</div>
      </div>
      <div
        className="absolute left-[-24px] top-0 w-[40px] overflow-hidden"
        style={{ height: h }}
      >
        {renderLineLeft()}
      </div>
    </div>
  );
};
