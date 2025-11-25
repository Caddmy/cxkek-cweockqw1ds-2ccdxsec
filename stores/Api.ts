import { ApiService } from "../services/api";
import _ from "lodash";
export default () => {
  return ApiService.getApiClient();
};

const Web = () => {
  return ApiService.getWebClient();
};

const baseURL = () => {
  return ApiService.baseURL();
};

const createFormData = (model: string, params: object) => {
  return ApiService.getApiClient()
    .postForm(`${model}`, params)
    .then((r) => r.data);
};

const createData = (model: string, params: object) => {
  return ApiService.getApiClient()
    .post(`${model}`, params)
    .then((r) => r.data);
};

const updateData = (model: string, data: object) => {
  const params = _.omit(data, ["id"]);
  return ApiService.getApiClient()
    .patch(`${model}/${data.id}`, params)
    .then((r) => r.data);
};

const deleteData = (model: string, ids: string) => {
  return ApiService.getApiClient()
    .delete(`${model}/${ids}`)
    .then((r) => r.data);
};

const getData = (model: string) => {
  return ApiService.getApiClient()
    .get(`/${model}`)
    .then((r) => r.data);
};

const getItem = (model: string, id: string) => {
  return ApiService.getApiClient()
    .get(`/${model}/${id}`)
    .then((r) => r.data);
};

const dynaSelect = (params:any) => {
  return createData("dynaSelect", params);
};

const lazySelect = (name:string) => {
  return getData(`lazySelect/${name}`);
};

export {
  Web,
  baseURL,
  createFormData,
  createData,
  getData,
  getItem,
  updateData,
  deleteData,  
  dynaSelect,
  lazySelect
};
