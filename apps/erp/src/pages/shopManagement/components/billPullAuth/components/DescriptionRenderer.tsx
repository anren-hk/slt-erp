import { TypographyV2 } from '@slt/base-ui';
import type { PlatformPullBillConfig } from '../constants';

interface DescriptionRendererProps {
  config: PlatformPullBillConfig;
}

export const DescriptionRenderer = ({ config }: DescriptionRendererProps) => {
  if (config.description.length === 0) {
    return null;
  }

  return (
    <TypographyV2.Text
      className="overflow-wrap-break-word block w-full whitespace-normal"
      type="danger"
    >
      注：
      <br />
      {config.description.map((text, index) => (
        <span key={index}>
          {index + 1}、{text}
          <br />
        </span>
      ))}
    </TypographyV2.Text>
  );
};
