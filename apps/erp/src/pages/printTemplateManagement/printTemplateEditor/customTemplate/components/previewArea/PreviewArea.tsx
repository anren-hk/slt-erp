import { ControlElement } from './components/controlElement/ControlElement';
import { useCustomTemplateContext } from '../../context/PageContext';
import { BorderLine } from '../../../components/BorderLine';

/**中间预览区域 */
export const PreviewArea = () => {
  const { templateInfo, controlList } = useCustomTemplateContext();
  const { customWidth = 0, customHeight = 0 } = templateInfo ?? {};

  const showPreviewArea = customWidth && customHeight;

  return (
    <div className="m-sm box-border grid flex-1 select-none overflow-auto rounded-sm bg-[#ebebeb] p-xl">
      <div className="flex justify-center">
        {showPreviewArea ? (
          <div
            style={{
              width: `${customWidth}mm`,
              height: `${customHeight}mm`,
            }}
            className="relative"
          >
            <BorderLine width={customWidth} height={customHeight} />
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
    </div>
  );
};
