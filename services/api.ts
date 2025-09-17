import axios, { AxiosInstance } from "axios";

export class ApiService {
  private static host: string = import.meta.env.VITE_API_BASE_URL || "";
  private static apiPath: string = "";
  private static webPath: string | null = "";
  private static api: AxiosInstance | null = null;
  private static webClient: AxiosInstance | null = null;

  private static buildBaseURL(path: string | null): string {
    return [this.host, path].join("/");
  }

  public static apiBaseURL(): string {
    return `${this.host}/${this.apiPath}/`;
  }

  public static baseURL(): string {
    return [this.host, this.webPath].join("/");
  }

  /**
   * Set or update the API host
   */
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
   * Set or update the API path dynamically
   */
  static setApiClient(path: string, token: string): void {
    this.apiPath = path;
    this.api = axios.create({
      baseURL: this.buildBaseURL(this.apiPath),
      headers: {
        Authorization: `Bearer ${token}`,
        withDefaults: true,
      },
    });
  }

  static setWebClient(path: string | null): void {
    this.webPath = path;
    this.webClient = axios.create({
      baseURL: this.buildBaseURL(this.webPath),
    });
  }

  static getApiClient(): AxiosInstance {
    if (!this.api) {
      throw new Error("API client not initialized. Call setApiPath() first.");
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
