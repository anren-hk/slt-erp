#! /usr/bin/env node

import { execSync } from 'child_process';
import path from 'path';

/** 移除node_modules并重新安装依赖 */
const run = () => {
  const nodeModules = path.join('.', '**', 'node_modules');
  try {
    /* `rimraf`高版本不支持wildcard */
    execSync(`pnpm dlx rimraf@3.0.2 ${nodeModules}`, {
      encoding: 'utf-8',
    });
  } catch {
    echo('node_modules已删除或未找到');
  }

  execSync(`pnpm i`, { encoding: 'utf-8', stdio: 'inherit' });
};

run();
