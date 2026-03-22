import { $, echo } from 'zx';

const red = '\x1b[31m';
const yellow = '\x1b[33m';
const green = '\x1b[32m';
const reset = '\x1b[0m';

const run = async () => {
  echo(`${yellow}🚧检查依赖版本统一性🚧${reset}`);
  try {
    await $`pnpm syncpack list-mismatches`.pipe(process.stdout);
    echo(`${green}✅依赖版本一致✅${reset}`);
  } catch {
    echo(
      `${red}⛔️部分依赖版本不一致，推荐执行\`pnpm syncpack:fix\`以修复⛔️${reset}`,
    );
  }
};

await run();
