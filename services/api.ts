import axios, { AxiosInstance } from "axios";

export class ApiService {
  private static host: string = import.meta.env.VITE_API_BASE_URL || "";
  private static apiPath: string = "";
  private static webPath: string = "";
  private static api: AxiosInstance | null = null;
  private static webClient: AxiosInstance | null = null;

  private static buildBaseURL(path: string): string {
    return `${this.host}/${path}/`;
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

  static setWebClient(path: string): void {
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
