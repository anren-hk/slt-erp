import { TypographyV2 } from '@slt/base-ui';
import type { PlatformPullBillConfig } from '../constants';

interface DocumentLinkRendererProps {
  config: PlatformPullBillConfig;
}

export const DocumentLinkRenderer = ({ config }: DocumentLinkRendererProps) => {
  if (!config.documentLinkUrl || !config.documentLinkText) {
    return null;
  }

  return (
    <TypographyV2.Link href={config.documentLinkUrl} target="_blank">
      {config.documentLinkText}
    </TypographyV2.Link>
  );
};
