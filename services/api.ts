import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from "axios";

type Interceptor<T = any> = (value: T) => T | Promise<T>;
type ErrorInterceptor = (error: any) => any;

export class ApiService {
  private static host: string = import.meta.env.VITE_API_BASE_URL || "";
  private static apiPath: string = "";
  private static webPath: string | null = "";
  private static api: AxiosInstance | null = null;
  private static webClient: AxiosInstance | null = null;

  private static buildBaseURL(path: string | null): string {
    return [this.host, path].filter(Boolean).join("/");
  }

  public static apiBaseURL(): string {
    return `${this.host}/${this.apiPath}/`;
  }

  public static baseURL(): string {
    return [this.host, this.webPath].filter(Boolean).join("/");
  }

  /** Update API host */
  static setHost(host: string): ApiService {
    this.host = host;
    return this;
  }

  static setApiPath(path: string): ApiService {
    this.apiPath = path;
    return this;
  }

  static setWebPath(path: string): ApiService {
    this.webPath = path;
    return this;
  }

  /**
   * Initialize API client with optional interceptors
   */
  static setApiClient(
    path: string,
    token: string,
    interceptors?: {
      request?: [Interceptor<AxiosRequestConfig>, ErrorInterceptor?][];
      response?: [Interceptor<AxiosResponse>, ErrorInterceptor?][];
    }
  ): void {
    this.apiPath = path;
    this.api = axios.create({
      baseURL: this.buildBaseURL(this.apiPath),
      headers: {
        Authorization: `Bearer ${token}`,
        withDefaults: true,
      },
    });

    if (interceptors?.request) {
      interceptors.request.forEach(([onFulfilled, onRejected]) => {
        this.api!.interceptors.request.use(onFulfilled, onRejected);
      });
    }

    if (interceptors?.response) {
      interceptors.response.forEach(([onFulfilled, onRejected]) => {
        this.api!.interceptors.response.use(onFulfilled, onRejected);
      });
    }
  }

  /**
   * Initialize Web client with optional interceptors
   */
  static setWebClient(
    path: string | null,
    interceptors?: {
      request?: [Interceptor<AxiosRequestConfig>, ErrorInterceptor?][];
      response?: [Interceptor<AxiosResponse>, ErrorInterceptor?][];
    }
  ): void {
    this.webPath = path;
    this.webClient = axios.create({
      baseURL: this.buildBaseURL(this.webPath),
    });

    if (interceptors?.request) {
      interceptors.request.forEach(([onFulfilled, onRejected]) => {
        this.webClient!.interceptors.request.use(onFulfilled, onRejected);
      });
    }

    if (interceptors?.response) {
      interceptors.response.forEach(([onFulfilled, onRejected]) => {
        this.webClient!.interceptors.response.use(onFulfilled, onRejected);
      });
    }
  }

  static getApiClient(): AxiosInstance {
    if (!this.api) {
      throw new Error("API client not initialized. Call setApiClient() first.");
    }
    return this.api;
  }

  static getWebClient(): AxiosInstance {
    if (!this.webClient) {
      throw new Error("Web client not initialized. Call setWebClient() first.");
    }
    return this.webClient;
  }
}
