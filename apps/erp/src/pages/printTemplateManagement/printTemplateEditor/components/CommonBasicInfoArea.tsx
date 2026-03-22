import { useMemo } from 'react';
import { Button, Input, Space } from '@slt/base-ui';
import {
  alignOption,
  commonOptions,
  ControlType,
  posOptions,
  sizeOptions,
  styleOptions,
} from '../constants';
import type { ControlInfo, ControlStyle } from '../types';
import { BasicComponent } from './BasicComponent';
import { EditTableComponent } from '../customTemplate/components/basicInfoArea/components/editTableComponent/EditTableComponent';

type Props = {
  currentControlInfo?: ControlInfo;
  textAreaVal?: string;
  handleTextAreaChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  handleStyleChange: (obj: ControlStyle) => void;
  handleSave: () => void;
  handleDelete: () => void;
};

/**公共-右侧控件属性区域 */
export const CommonBasicInfoArea = (props: Props) => {
  const {
    currentControlInfo,
    textAreaVal,
    handleStyleChange,
    handleDelete,
    handleTextAreaChange,
    handleSave,
  } = props;

  const { type, style, header = [] } = currentControlInfo ?? {};

  const currentStyle = useMemo(() => {
    if (type === ControlType.Table) {
      const headerStyle = header[0]?.style || {};
      return { ...headerStyle, ...(style || {}) };
    }
    return style;
  }, [header, style, type]);

  /**自定义文本独有内容 */
  const renderCustomTextContent = () => {
    if (type === ControlType.CustomText) {
      return (
        <div className="mb-base">
          <div className="pb-[6px] text-text">自定义内容</div>
          <Input.TextArea
            maxLength={100}
            size="small"
            placeholder="请输入自定义内容"
            className="w-[300px]"
            value={textAreaVal}
            onChange={handleTextAreaChange}
          />
        </div>
      );
    }
  };

  const renderCommonOptions = () => {
    if (type !== ControlType.Picture) {
      return (
        <>
          <Space className="mb-sm">
            <Space>
              {styleOptions.map((item, idx) => (
                <BasicComponent
                  key={idx}
                  controlInfo={item}
                  currentStyle={currentStyle}
                  onStyleChange={handleStyleChange}
                />
              ))}
            </Space>
            <BasicComponent
              controlInfo={alignOption}
              currentStyle={currentStyle}
              onStyleChange={handleStyleChange}
            />
          </Space>
          <div className="mb-sm grid grid-cols-3 gap-xs">
            {commonOptions.map((item, idx) => (
              <BasicComponent
                key={idx}
                controlInfo={item}
                currentStyle={currentStyle}
                onStyleChange={handleStyleChange}
              />
            ))}
          </div>
        </>
      );
    }
  };

  return (
    <div className="w-[320px] overflow-auto border-l p-sm">
      {type === ControlType.Table ? (
        <div className="mb-xs">
          <EditTableComponent />
        </div>
      ) : null}
      {renderCommonOptions()}
      <Space className="mb-base">
        {sizeOptions.map((item, idx) => (
          <BasicComponent
            key={idx}
            controlInfo={item}
            currentStyle={currentStyle}
            onStyleChange={handleStyleChange}
          />
        ))}
      </Space>
      <Space className="mb-base">
        {posOptions.map((item, idx) => (
          <BasicComponent
            key={idx}
            controlInfo={item}
            currentStyle={currentStyle}
            onStyleChange={handleStyleChange}
          />
        ))}
      </Space>
      {renderCustomTextContent()}
      <Space className="w-full">
        <Button className="w-[144px]" type="primary" onClick={handleSave}>
          确定
        </Button>
        <Button className="w-[144px]" onClick={handleDelete}>
          删除
        </Button>
      </Space>
    </div>
  );
};
