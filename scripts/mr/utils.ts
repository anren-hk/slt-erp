import type { Gitlab as GitlabApi } from '@gitbeaker/core';
import { Gitlab } from '@gitbeaker/rest';
import { input } from '@inquirer/prompts';
import { parseJSON, type CommonRecord } from '@slt/base-utils';
import { __os_appdata_path } from '@spongex/os-appdata-path';
import { execSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import gitJs from 'simple-git';
import { echo } from 'zx';
import { defaultGitHost, defaultGitName, reviewers } from './constants';
import type { YuntiConfig, YuntiGitHostConfig } from './types';

type TextOutputType = 'success' | 'error' | 'warn';

const configDirName = '.yunti';
const resetColor = '\x1b[0m';
const textColorMap: Record<TextOutputType, string> = {
  success: '\x1b[32m',
  error: '\x1b[31m',
  warn: '\x1b[33m',
};

/** 读取JSON文件 */
export const readJSON = (path: string): CommonRecord | null => {
  if (!existsSync(path)) {
    return null;
  }

  try {
    const file = readFileSync(path, 'utf-8').toString();
    return parseJSON<CommonRecord>(file, 'object');
  } catch {
    return null;
  }
};

/** 写入并排序JSON文件 */
export const writeAndSortJSON = (path: string, data: CommonRecord) => {
  const configData = readJSON(path) ?? {};
  const mergedData = { ...configData, ...data };
  /* 对所有key进行排序和去重 */
  const uniqueKeys = Array.from(new Set(Object.keys(mergedData))).sort(
    (l, r) => {
      /* 忽略大小写，按A-Z排序 */
      return l.localeCompare(r, undefined, { sensitivity: 'base' });
    },
  );
  const sortedData: CommonRecord = {};
  for (const key of uniqueKeys) {
    sortedData[key] = mergedData[key];
  }

  /* 按两个空格缩进写入文件 */
  const space = 2;
  writeFileSync(path, JSON.stringify(sortedData, null, space), 'utf-8');
};

/** 修改输出文字的颜色 */
export const colorfulTextOutput = (
  text: string,
  type: TextOutputType,
): string => {
  return `${textColorMap[type]}${text}${resetColor}`;
};

/** 创建获取云梯配置目录 */
export const getYuntiConfigDir = () => {
  let configDir: string;

  if (__os_appdata_path) {
    configDir = path.join(__os_appdata_path, configDirName);
  } else {
    if (os.platform() === 'win32') {
      // Windows
      configDir = path.join(`${process.env.APPDATA}`, configDirName);
    } else {
      // 其余一律视为Unix
      configDir = path.join(os.homedir(), configDirName);
    }
  }

  if (!existsSync(configDir)) {
    mkdirSync(configDir, { recursive: true });

    // macOS 上标记文件夹为隐藏
    if (os.platform() === 'darwin') {
      execSync(`chflags hidden "${configDir}"`);
    }
  }

  return configDir;
};

/** 解析项目名称 */
// eslint-disable-next-line no-useless-escape
const projectNameRegex = /(.+:\/\/.+?\/|.+:)(.+\/[^\.]+)+(\.git)?/;
const configFileName = 'config.yunti.json';
const gitApi = gitJs();

/** 检查并读取Git相关配置文件 */
export const getGitConfig = async (p?: {
  addHost?: boolean;
}): Promise<YuntiConfig> => {
  const { addHost = false } = p || {};
  const configDir = getYuntiConfigDir();
  const configPath = path.join(configDir, configFileName);
  const configData = readJSON(configPath) as YuntiConfig | null;
  const hasHosts =
    configData?.git && Object.keys(configData.git.hosts).length > 0;

  if (hasHosts && !addHost) {
    return configData;
  } else {
    // 创建配置文件
    return await promptForConfig(configPath);
  }
};

/** 生成一次性使用的api对象 */
export const getGitLabApi = async () => {
  const config = await getGitConfig();
  const hostsEntries = Object.entries(config.git.hosts);

  if (hostsEntries.length === 0) {
    throw new Error(
      colorfulTextOutput(
        'git信息有误，请执行`pnpm yunti config`以检查配置文件',
        'error',
      ),
    );
  }

  let selectedHostConfig: YuntiGitHostConfig;

  if (hostsEntries.length === 1) {
    selectedHostConfig = hostsEntries[0][1];
  } else {
    // const hostNames = hostsEntries.map(([name]) => name);
    // const selectedHostName = await select({
    //   message: '请选择要使用的Git仓库',
    //   choices: hostNames.map((name) => ({ value: name, name })),
    // });
    selectedHostConfig = config.git.hosts['slt'];
  }

  const api = new Gitlab({
    token: selectedHostConfig.accessToken,
    host: selectedHostConfig.host,
  });

  return api;
};

// 提示用户输入 Git 配置并保存到配置文件
const promptForConfig = async (configPath: string): Promise<YuntiConfig> => {
  const gitName = await input({
    message: '请输入Git仓库的昵称',
    required: true,
    default: defaultGitName,
  });
  const gitHost = await input({
    message: '请输入Git仓库的Host地址',
    required: true,
    default: defaultGitHost,
  });
  const gitToken = await input({
    message: '请输入Git仓库的访问Token',
    required: true,
  });

  const existingConfig = readJSON(configPath) as YuntiConfig | null;
  if (existingConfig?.git.hosts[gitName]) {
    throw new Error('该仓库已存在');
  }

  const gitHostConfig: YuntiGitHostConfig = {
    host: gitHost,
    accessToken: gitToken,
  };

  const newConfig: YuntiConfig = existingConfig || { git: { hosts: {} } };
  newConfig.git.hosts[gitName] = gitHostConfig;

  writeAndSortJSON(configPath, newConfig);
  return newConfig;
};

/** 获取项目ID */
export const getGitLabProject = async (gitlabApi: GitlabApi) => {
  const remoteUrl = (await gitApi.getConfig('remote.origin.url')).value?.trim();
  const nameIndex = 2;
  /** 项目完整名称，包含分组名和仓库名，如`frontend/shared` */
  const projectNameWithNameSpace =
    remoteUrl?.match(projectNameRegex)?.[nameIndex];
  /** 单独的仓库名，如`shared` */
  const projectName = projectNameWithNameSpace?.split('/')[1];
  if (projectName) {
    const project = (await gitlabApi.Projects.search(projectName)).find(
      (r) => r.path_with_namespace === projectNameWithNameSpace,
    );
    if (project) {
      return project;
    }
  }

  throw new Error(
    colorfulTextOutput(
      '获取远端仓库信息失败，请执行`pnpm yunti config`并检查配置文件中的信息是否填写正确',
      'error',
    ),
  );
};

/** 获取当前分支本地最新commit的SHA */
const getLocalCommitSha = async () => {
  return (await gitApi.revparse(['HEAD'])).trim();
};

/** 获取当前分支本地最新commit的message */
export const getLocalCommitMessage = async () => {
  return (await gitApi.log(['--pretty=%B', '-1']))?.latest?.hash ?? '';
};

/** 获取当前分支远端最新commit的SHA */
const getRemoteCommitSha = async (
  gitlabApi: GitlabApi,
  projectId: number,
  branch: string,
) => {
  try {
    const remoteBranch = await gitlabApi.Branches.show(projectId, branch);
    return remoteBranch.commit.id;
  } catch (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    err: any
  ) {
    const description = `${err?.cause?.description}`;
    if (description.includes('404')) {
      return null;
    } else {
      throw err;
    }
  }
};

/** 推送分支到远端 */
const pushToRemote = async (sourceBranch: string) => {
  /** 当前分支是否有远端分支 */
  let hasUpstream = false;
  try {
    await gitApi.raw(['rev-parse', '--symbolic-full-name', '@{u}']);
    hasUpstream = true;
  } catch {
    /* 没有找到上游分支 */
    hasUpstream = false;
  }

  if (hasUpstream) {
    echo(colorfulTextOutput('正在推送到已关联的远端分支', 'warn'));
    await gitApi.push();
  } else {
    /* 如果没有上游分支，执行push操作并追踪远端分支 */
    echo(
      colorfulTextOutput('没有跟踪的远端分支，正在推送到远端并跟踪', 'warn'),
    );
    await gitApi.push(['-u', 'origin', sourceBranch]);
  }
};

/** 检查当前分支是否与远端分支同步 */
const isBranchUpToDate = async (
  gitlabApi: GitlabApi,
  projectId: number,
  branch: string,
) => {
  const localSha = await getLocalCommitSha();
  const remoteSha = await getRemoteCommitSha(gitlabApi, projectId, branch);
  if (remoteSha === null) {
    await pushToRemote(branch);
    return true;
  } else {
    return localSha === remoteSha;
  }
};

/** 获取merge request评审人gitlab及飞书id */
const getReviewerIds = async () => {
  // 排除提merge本人
  const currentUser = await (await getGitLabApi()).Users.showCurrentUser();
  const filteredReviewers = reviewers.filter(
    (user) => user.gitlabId !== currentUser.id,
  );

  // 随机取一个reviewer的id
  const randomReviewer =
    filteredReviewers[Math.floor(Math.random() * filteredReviewers.length)];
  return [randomReviewer];
};

/** 创建MR */
export const createMergeRequest = async (
  targetBranch: string,
  removeSourceBranch: boolean,
) => {
  const gitlabApi = await getGitLabApi();
  const project = await getGitLabProject(gitlabApi);
  const gitStatus = await gitApi.status();
  const sourceBranch = gitStatus.current?.trim();
  if (!sourceBranch) {
    throw new Error(colorfulTextOutput('无法识别当前分支', 'error'));
  }

  if (sourceBranch === targetBranch) {
    throw new Error(
      colorfulTextOutput(
        '源分支和目标分支不能相同，请检查当前分支或目标分支',
        'error',
      ),
    );
  }

  const isUpToDate = await isBranchUpToDate(
    gitlabApi,
    project.id,
    sourceBranch,
  );

  if (isUpToDate) {
    try {
      const message = await getLocalCommitMessage();
      const reviewers = await getReviewerIds();
      const reviewerIds = reviewers.map((r) => r.gitlabId);
      const feishuAtString = reviewers
        .map((u) => `<at user_id="${u.feishuId}"></at>`)
        .join(' ');
      const response = await gitlabApi.MergeRequests.create(
        project.id,
        sourceBranch,
        targetBranch,
        sourceBranch,
        {
          removeSourceBranch,
          // assigneeId: 0, // 指定代码负责人，0表示不指定
          reviewerIds, // 指定代码评审人
          ...(message ? { title: message } : {}),
        },
      );
      echo(
        colorfulTextOutput(`提交成功：${response.web_url || 'N/A'}`, 'success'),
      );
      // 创建merge成功，发送飞书通知
      fetch(
        `https://open.feishu.cn/open-apis/bot/v2/hook/e99942e3-fc32-4e67-9401-dd50121c79d3`,
        {
          method: 'POST',
          body: JSON.stringify({
            msg_type: 'text',
            content: {
              text: `${feishuAtString}，有一个merge request，请及时处理`,
            },
          }),
        },
      ).catch(() => {
        //
      });
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : '未知错误';
      throw new Error(
        colorfulTextOutput(`创建合并请求失败：${errMsg}`, 'error'),
      );
    }
  } else {
    echo(
      colorfulTextOutput(
        '本地分支与远端分支不同步，请尝试推送本地分支至远端分支',
        'error',
      ),
    );
  }
};
