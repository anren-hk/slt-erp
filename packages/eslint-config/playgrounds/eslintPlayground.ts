/* eslint-disable @typescript-eslint/no-unused-vars */

// 调整ESLint规则之后可以在这里尝试效果

// /* eslint-disable */

// no-nested-ternary
{
  const a = 1;
  const b = 2;
  const c = a ? (b ? 3 : 4) : 5;
}

// @typescript-eslint/prefer-enum-initializers
{
  enum Theme {
    Light = 1,
    Dark,
    Dynamic,
  }
}

// @typescript-eslint/prefer-optional-chain
{
  type AwesomeDTO = {
    data1?: { data2?: { data3?: { data4?: { data5?: string | undefined } } } };
  };
  const dto: AwesomeDTO | undefined | null = { data1: { data2: {} } };

  if (
    dto &&
    dto.data1 &&
    dto.data1.data2 &&
    dto.data1.data2.data3 &&
    dto.data1.data2.data3.data4 &&
    dto.data1.data2.data3.data4.data5
  ) {
    //
  }

  if (dto?.data1?.data2?.data3?.data4?.data5) {
    //
  }
}

// @typescript-eslint/naming-convention
{
  // enum && enumMember
  enum animal {
    dog,
    Cat,
  }

  enum Pet {
    Dog = 2,
    Cat = 1,
  }

  // typeLike
  type myType1 = { text?: string };
  type MyType2 = { text?: string };
}

// @typescript-eslint/no-magic-numbers
{
  setTimeout(() => {
    console.log('setTimeout');
  }, 1000);

  const timeout = 1000;
  setTimeout(() => {
    console.log('setTimeout');
  }, timeout);

  enum Pet {
    Cat = 1,
  }

  const myObject = { a: 3, b: 4 };
}

// @typescript-eslint/no-unsafe-return
{
  const method1 = () => {
    return 1 as any;
  };
}
