import { Flex, Form, Typography } from '@slt/base-ui';
import type { CustomFormulaForm } from './type';
import type { FormulaItem } from './type';
import { v4 as uuidv4 } from 'uuid';

export const FormulaSymbol = () => {
  const form = Form.useFormInstance<CustomFormulaForm>();

  const handleAddSymbol = (label: string) => {
    const calculationFormula = form.getFieldValue(
      'calculationFormula',
    ) as FormulaItem[];
    form.setFieldValue('calculationFormula', [
      ...calculationFormula,
      { uid: uuidv4(), label },
    ]);
  };

  return (
    <Flex vertical gap={8} className="w-full">
      <Typography.Text>计算符号</Typography.Text>
      <Flex vertical gap={16}>
        {[
          [
            { icon: svgMap.divide, label: '/' },
            { icon: svgMap.multiply, label: '*' },
          ],
          [
            { icon: svgMap.add, label: '+' },
            { icon: svgMap.subtract, label: '-' },
          ],
          [
            { icon: svgMap.bracket1, label: '(' },
            { icon: svgMap.bracket2, label: ')' },
          ],
        ].map((item, index) => (
          <Flex key={index} gap={16}>
            {item.map((item, index) => (
              <Flex
                key={index}
                justify="center"
                flex={1}
                className="cursor-pointer rounded-xs bg-fill-secondary py-base text-[24px] hover:bg-primary-bg hover:text-primary"
                onClick={() => handleAddSymbol(item.label)}
              >
                {item.icon}
              </Flex>
            ))}
          </Flex>
        ))}
      </Flex>
    </Flex>
  );
};

const svgMap = {
  add: (
    <svg viewBox="0 0 1024 1024" fill="currentColor" width="1em" height="1em">
      <path d="M469.333333 469.333333V213.333333h85.333334v256h256v85.333334h-256v256h-85.333334v-256H213.333333v-85.333334h256z" />
    </svg>
  ),
  subtract: (
    <svg viewBox="0 0 1024 1024" fill="currentColor" width="1em" height="1em">
      <path d="M170.666667 469.333333v92.842667h689.493333V469.333333H170.666667z" />
    </svg>
  ),
  divide: (
    <svg viewBox="0 0 1024 1024" fill="currentColor" width="1em" height="1em">
      <path d="M213.333333 469.333333h597.333334v85.333334H213.333333v-85.333334z m298.666667-128a64 64 0 1 1 0-128 64 64 0 0 1 0 128z m0 469.333334a64 64 0 1 1 0-128 64 64 0 0 1 0 128z" />
    </svg>
  ),
  multiply: (
    <svg viewBox="0 0 1024 1024" fill="currentColor" width="1em" height="1em">
      <path d="M512 451.669333l211.2-211.2 60.330667 60.330667-211.2 211.2 211.2 211.2-60.330667 60.330667-211.2-211.2-211.2 211.2-60.330667-60.330667 211.2-211.2-211.2-211.2L300.8 240.469333l211.2 211.2z" />
    </svg>
  ),
  bracket1: (
    <svg viewBox="0 0 1024 1024" fill="currentColor" width="1em" height="1em">
      <path d="M532.736 170.666667a548.778667 548.778667 0 0 0-74.794667 140.458666A517.76 517.76 0 0 0 426.666667 491.349333c0 61.653333 10.197333 121.984 31.274666 179.541334A580.821333 580.821333 0 0 0 532.736 810.666667H597.333333c-28.586667-47.957333-50.346667-95.232-65.28-141.824a547.413333 547.413333 0 0 1-29.909333-178.176c0-59.605333 9.514667-119.210667 29.909333-178.176 14.933333-47.274667 36.693333-94.549333 65.28-141.824h-64.597333z" />
    </svg>
  ),
  bracket2: (
    <svg viewBox="0 0 1024 1024" fill="currentColor" width="1em" height="1em">
      <path d="M426.666667 170.666667a732.714667 732.714667 0 0 1 65.28 141.824c19.712 58.965333 29.909333 118.570667 29.909333 178.176 0 58.922667-10.197333 118.528-29.909333 178.176A772.010667 772.010667 0 0 1 426.666667 810.666667h64.597333c31.957333-45.226667 57.130667-91.818667 74.794667-139.776 20.394667-57.6 31.274667-117.888 31.274666-179.541334 0-63.018667-10.88-122.666667-31.274666-180.224A570.88 570.88 0 0 0 491.264 170.666667H426.666667z" />
    </svg>
  ),
};
