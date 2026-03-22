import { ControlElement } from './components/controlElement/ControlElement';
import { useLogisticsTemplateContext } from '../../context/PageContext';
import { BorderLine } from '../../../components/BorderLine';
import { defaultTemplateBgUrl } from '../../../constants';

/**中间预览区域 */
export const PreviewArea = () => {
  const { templateInfo, controlList } = useLogisticsTemplateContext();
  const {
    standardWidth = 0,
    standardHeight = 0,
    customWidth = 0,
    customHeight = 0,
    standardTemplateImageUrl = defaultTemplateBgUrl,
  } = templateInfo ?? {};

  const showPreviewArea =
    standardWidth && standardHeight && customWidth && customHeight;

  return (
    <div className="m-sm flex flex-1 select-none justify-center overflow-auto rounded-sm bg-[#ebebeb] pb-sm pt-xl">
      {showPreviewArea ? (
        <div
          style={{ width: `${standardWidth}mm`, height: `${standardHeight}mm` }}
          className="relative"
        >
          <BorderLine width={standardWidth} height={standardHeight} />
          <div
            style={{
              width: `${standardWidth}mm`,
              height: `${standardHeight}mm`,
              background: `url(${standardTemplateImageUrl})`,
            }}
            className="relative !bg-cover !bg-no-repeat"
          />
          <div
            className="absolute bottom-0 left-0 right-0 top-0 z-10 flex h-full w-full items-center justify-center"
            style={{ background: 'rgba(0,0,0,.5)' }}
          >
            <div
              className="h-[45px] w-[200px] rounded-[32px] text-center text-[16px] leading-[45px]"
              style={{
                background: 'rgba(0,0,0,.7)',
                color: 'rgba(255,255,255,.4)',
              }}
            >
              面单示意区域不可编辑
            </div>
          </div>
          <div
            style={{
              width: `${customWidth}mm`,
              height: `${customHeight}mm`,
              left: 0,
              bottom: 0,
              background: '#fff',
            }}
            className="absolute z-20"
          >
            {controlList?.length > 0
              ? controlList.map((item) => {
                  return <ControlElement key={item.id} controlInfo={item} />;
                })
              : null}
          </div>
        </div>
      ) : null}
    </div>
  );
};
