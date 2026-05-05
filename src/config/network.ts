// Backend host тохиргоо. Production бол Render/Supabase хуудас, dev бол localhost.
const ENV_API = import.meta.env.VITE_API_BASE_URL as string | undefined;

export const ServerBaseUrl = ENV_API
  ? ENV_API.replace(/\/api\/v1\/?$/, "")
  : "https://fintrack-api-lgei.onrender.com";

export const ApiBaseUrl = ENV_API ?? `${ServerBaseUrl}/api/v1`;

export const buildAssetUrl = (path: string): string =>
  path.startsWith("http") ? path : `${ServerBaseUrl}${path}`;
