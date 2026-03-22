export type YuntiGitHostConfig = {
  host: string;
  accessToken: string;
};

export type YuntiConfig = {
  git: {
    hosts: Record<string, YuntiGitHostConfig>;
  };
};
