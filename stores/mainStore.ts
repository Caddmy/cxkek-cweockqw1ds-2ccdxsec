import { defineStore } from "pinia";
import _ from "lodash";
import { i18n } from "../services/i18n";
import Api, { Web, baseURL } from "./Api";
import { User } from "@/interfaces/user.interface";
import { MainState } from "@/interfaces/main_state.interface";

export const useMainStore = defineStore("main", {
  state: (): MainState => ({
    count: 52022,
    user: null,
    locale: i18n.global.locale.value, // sync with i18n
    clarity_project_id: "t8x3fk2679",
    Api: Api(),
    Web: Web(),
    baseURL,
    pagination: {},
    lang: {
      en: {},
    },
  }),
  getters: {
    getLang: (state: MainState) => {
      return state.lang;
    },
    isLoggedIn: (state: MainState): boolean => {
      const token = localStorage.getItem("htoken");
      return !_.isNull(token) && token.length > 20;
    },
    getModel: (state: MainState) => (model: string) => {
      return state[model];
    },
    getData: (state: MainState) => (model: string) => {
      return this.getModel(model) ?? [];
    },
    getItem: (state: MainState) => (model: string, id: any) => {
      let data = this.getData(model);
      let item = data;
      if (_.isArray(data)) {
        item = data.find((r) => r.id == id);
      }
      return item;
    },
  },
  actions: {
    routeTo(name: string) {
      return this.Router.push({ name });
    },
    setRouter(router: any): void {
      this.Router = router;
    },
    setToken(token: string, token_name: string = "htoken"): void {
      localStorage.setItem(token_name, token);
    },
    setLang(lang: string, messages: any) {
      this.lang[lang] = messages;
    },
    setModel(key: string, value: any) {
      this[key] = value;
    },
    async fetch(model: string, query: string = "") {
      const { data, meta } = await this.Api.get(model + query);
      //this.setModel(model, data);
      return Promise.resolve(data);
    },
    async apiPost(model_name: string, params) {
      const { data } = this.Api.post(model_name, params);
      return data;
    },
    getAuthCode() {
      const urlParams = new URLSearchParams(window.location.search);
      const code = urlParams.get("code");
      const state = urlParams.get("state");
      return { code, state };
    },
    initUser(response: any) {
      const {
        data: { user, token },
      } = response;
      this.setUser(user);
      this.setToken(token);
    },
    async loginWithGoogle() {
      const params = this.getAuthCode();
      const res = await this.Web.post("/auth/callback/google", params);
      this.initUser(res);
      return Promise.resolve(res);
    },
    async loginRedirectWith(provider: string) {
      const url = this.baseURL();
      window.location.href = `${url}auth/redirect/${provider}`;
    },
    async login() {},
    increment() {
      this.count++;
    },
    setUser(userData: User) {
      this.user = userData;
    },
    setLocale(newLocale) {
      this.locale = newLocale;
      i18n.global.locale.value = newLocale;
    },
    tr(key, params = {}) {
      return i18n.global.t(key, params);
    },
  },
  persist: true,
});
