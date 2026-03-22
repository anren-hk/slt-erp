/**
 * @description
 * @author RoyRao
 * @date 2023/2/7
 */
export const JsxNoLeakedRender = () => {
  const num = 0;
  const bool = true;

  // NOTICE: 试着删除下一行注释代码
  // eslint-disable-next-line react/jsx-no-leaked-render
  return <div>{bool && num && <div />}</div>;
};
