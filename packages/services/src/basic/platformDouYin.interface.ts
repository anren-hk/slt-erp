export interface DdRolloutInvokeProductCatPropertyDTO {
  propertyId: string;
  propertyName: string;
  diyType: string;
  required: string;
  type: 'text' | 'select' | 'multi_select' | 'timestamp' | 'timerange';
  options: Array<{ name: string; value: string }>;
}
