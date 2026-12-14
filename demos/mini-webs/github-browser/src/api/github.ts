import type {
  GitHubUser,
  GitHubRepo,
  SearchReposResponse,
  GitHubIssue,
  RateLimitInfo
} from "@/types/github"

const API_BASE = "https://api.github.com";

export class GitHubApiError extends Error {
  status: number;
  rateLimit: RateLimitInfo | null;

  constructor(message: string, status: number, rateLimit: RateLimitInfo | null) {
    super(message);
    this.status = status;
    this.rateLimit = rateLimit;
  }
}

type RateLimitListener = (info: RateLimitInfo) => void;

const listeners = new Set<RateLimitListener>();
let latestRateLimit: RateLimitInfo | null = null;

export function subscribeRateLimit(listener: RateLimitListener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  }
}

export function getRateLimit() {
  return latestRateLimit;
}

function readToken() {
  const stored = localStorage.getItem("github-token");
  if (stored) { return stored; }
  const env = import.meta.env as ImportMetaEnv & { VITE_GITHUB_TOKEN?: string };
  return env.VITE_GITHUB_TOKEN ?? "";
}

function readRateLimit(headers: Headers): RateLimitInfo | null {
  const limit = headers.get("x-ratelimit-limit")
  const remaining = headers.get("x-ratelimit-remaining")
  const reset = headers.get("x-ratelimit-reset")
  if (limit == null || remaining == null || reset == null) return null
  return {
    limit: Number(limit),
    remaining: Number(remaining),
    reset: Number(reset),
  }
}

function notifyRateLimit(info: RateLimitInfo) {
  latestRateLimit = info
  listeners.forEach((listener) => listener(info))
}

export async function githubFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has("Accept")) {
    headers.set("Accept", "application/vnd.github+json");
  }
  const token = readToken();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const url = `${API_BASE}${path}`;
  const response = await fetch(url, { ...options, headers });
  const rateLimit = readRateLimit(response.headers);
  if (rateLimit) { notifyRateLimit(rateLimit); }

  if (response.ok) {
    const contentType = response.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) {
      return response.json() as Promise<T>;
    }
    return response.text() as Promise<T>;
  }

  let message = response.statusText;
  try {
    const body = (await response.json()) as { message?: string };
    if (body.message) { message = body.message; }
  } catch {
    // The error response may not be JSON.
  }

  if (response.status === 404) {
    throw new GitHubApiError("资源不存在", 404, rateLimit);
  }
  if (response.status === 403 || response.status === 429) {
    if (rateLimit) {
      const minutes = Math.max(
        1,
        Math.ceil((rateLimit.reset * 1000 - Date.now()) / 60_000),
      )
      const resetAt = new Date(rateLimit.reset * 1000).toLocaleTimeString()
      throw new GitHubApiError(
        `触发限流，约 ${minutes} 分钟后（${resetAt}）重置`,
        response.status,
        rateLimit,
      )
    }
    throw new GitHubApiError("触发限流，请稍后再试", response.status, rateLimit)
  }
  throw new GitHubApiError(message, response.status, rateLimit);
}

export function searchRepos(params: {
  q: string;
  sort?: "stars" | "updated";
  page?: number;
  perPage?: number;
}) {
  const search = new URLSearchParams({
    q: params.q,
    page: String(params.page ?? 1),
    per_page: String(params.perPage ?? 10),
  })
  if (params.sort) search.set("sort", params.sort)
  return githubFetch<SearchReposResponse>(`/search/repositories?${search}`)
}

export function getUser(username: string) {
  return githubFetch<GitHubUser>(`/users/${encodeURIComponent(username)}`)
}

export function getUserRepos(
  username: string,
  params: { page?: number; perPage?: number; sort?: "updated" | "created" | "full_name" } = {},
) {
  const search = new URLSearchParams({
    page: String(params.page ?? 1),
    per_page: String(params.perPage ?? 15),
    sort: params.sort ?? "updated",
  })
  return githubFetch<GitHubRepo[]>(
    `/users/${encodeURIComponent(username)}/repos?${search}`,
  )
}

export function getRepo(owner: string, repo: string) {
  return githubFetch<GitHubRepo>(
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`,
  )
}


export function getRepoReadme(owner: string, repo: string) {
  return githubFetch<string>(
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/readme`,
    { headers: { Accept: "application/vnd.github.raw+json" } },
  )
}

export async function getRepoIssues(
  owner: string,
  repo: string,
  params: { page?: number; perPage?: number; state?: "open" | "closed" } = {},
) {
  const search = new URLSearchParams({
    page: String(params.page ?? 1),
    per_page: String(params.perPage ?? 10),
    state: params.state ?? "open",
  })
  const items = await githubFetch<GitHubIssue[]>(
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/issues?${search}`,
  )
  return items.filter((item) => item.pull_request == null)
}
