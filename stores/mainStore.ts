import { defineStore } from "pinia";
import { i18n } from "../services/i18n";
import Api, { Web } from "./Api";
import { User } from "@/interfaces/user.interface";
import { MainState } from "@/interfaces/main_state.interface";

export const useMainStore = defineStore("main", {
  state: (): MainState => ({
    count: 52022,
    user: null,
    locale: i18n.global.locale.value, // sync with i18n
    clarity_project_id: "t8x3fk2679",
  }),
  actions: {
    async fetch(model:string, query:string = '') {
      const rows = await api.getData(model + query, path)
      this.rows[model] = rows.data

      if (rows.meta) {
        this.pagination[model] = _.omit(rows, ['data']);
      }
      return Promise.resolve(rows)
    },
    async apiPost(model_name: string, params) {
      const { data } = Web().post(model_name, params);
      return data;
    },
    getAuthCode() {
      const urlParams = new URLSearchParams(window.location.search);
      const code = urlParams.get("code");
      return code;
    },
    async loginWithGoogle() {
      const urlParams = new URLSearchParams(window.location.search);
      const code = this.getAuthCode();
      const api = getApiClient();
      return await api.post("/auth/callback", { code });
    },
    async login() {
      const urlParams = new URLSearchParams(window.location.search);
      const code = urlParams.get("code");
      return code;
      const api = getApiClient();
      return await api.get("/auth/callback");
    },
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
  getters: {
    isLoggedIn: (state): any => state.count,
  },
});
