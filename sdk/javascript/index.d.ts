export interface HottolClientOptions {
  baseUrl?: string;
  gwBaseUrl?: string;
  key?: string;
  secret?: string;
  token?: string;
  tenantId?: string | number;
  timeoutMs?: number;
  throwOnError?: boolean;
  fetch?: typeof fetch;
}

export interface HottolEnvelope<T = any> {
  ok?: boolean;
  success?: boolean;
  code: number;
  data: T;
  msg?: string;
  timestamp?: number;
}

export interface HottolErrorOptions {
  status?: number;
  code?: number | null;
  body?: any;
}

export class HottolError extends Error {
  status: number;
  code: number | null;
  body: any;
  constructor(message?: string, options?: HottolErrorOptions);
}

export function sortObjectKeys<T>(obj: T): T;
export function toSignValue(value: any): string;
export function getSignature(data: Record<string, any>, secret: string): Promise<string>;
export function verifySignature(data: Record<string, any>, signature: string, secret: string): Promise<boolean>;

export class HottolClient {
  baseUrl: string;
  gwBaseUrl: string;
  key: string;
  secret: string;
  token: string;
  tenantId: string | number;
  timeoutMs: number;
  throwOnError: boolean;
  constructor(options?: HottolClientOptions);
  setToken(token: string): this;
  setTenantId(tenantId: string | number): this;
  setCredentials(key: string, secret: string): this;
  sign(data: Record<string, any>): Promise<string>;
  adminPost<T = any>(path: string, params: Record<string, any>, opts?: { timeoutMs?: number; throwOnError?: boolean }): Promise<HottolEnvelope<T>>;
  openPost<T = any>(path: string, params?: Record<string, any>, opts?: { timeoutMs?: number; throwOnError?: boolean }): Promise<HottolEnvelope<T>>;
  post<T = any>(path: string, params?: Record<string, any>, opts?: { timeoutMs?: number; throwOnError?: boolean }): Promise<HottolEnvelope<T>>;
  getLanguages<T = any>(opts?: any): Promise<HottolEnvelope<T>>;
  getCountries<T = any>(opts?: any): Promise<HottolEnvelope<T>>;
  getCurrencies<T = any>(opts?: any): Promise<HottolEnvelope<T>>;
  getCurrentUser<T = any>(opts?: any): Promise<HottolEnvelope<T>>;
  getUserMenu<T = any>(opts?: any): Promise<HottolEnvelope<T>>;
  sendSms<T = any>(params: Record<string, any>, opts?: any): Promise<HottolEnvelope<T>>;
  sendEmail<T = any>(params: Record<string, any>, opts?: any): Promise<HottolEnvelope<T>>;
}

export default HottolClient;
