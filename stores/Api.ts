import { ApiService } from "../services/api";

export default () => {
  return ApiService.getApiClient();
};

export const Web = () => {
  return ApiService.getWebClient();
};
