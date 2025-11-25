import { getCurrentInstance } from "vue";
import { defineStore } from "pinia";
import _ from "lodash";
import { i18n } from "../services/i18n";
import * as Api from "./Api";
import { User } from "@/interfaces/user.interface";
import { MainState } from "@/interfaces/main_state.interface";
import { notify } from "notiwind";
import { parseISO, format, isValid } from "date-fns";
export const useMainStore = defineStore("main", {
  state: (): MainState => ({
    count: 52022,
    user: null,
    rows: {},
    rightDrawer: false,
    toolbarTitle: "",
    modelHeaders: {
      show: "Details",
      create: "Create",
      tenant: "Tenants",
      testimony: "Testimonials",
      user: "Users",
      admin: "Admins",
    },
    navDrawer: false,
    tenantId: 1,
    locale: i18n.global.locale.value, // sync with i18n
    clarity_project_id: "t8x3fk2679",
    config: {},
    Web: Api.Web(),
    baseURL: Api.baseURL,
    pagination: {},
    lang: {
      en: {},
    },
  }),
  getters: {
    getModelHeaders: (state: MainState) => {
      return state.config?.headers ?? state.modelHeaders;
    },
    getNavDrawer: (state: MainState) => {
      return state.navDrawer;
    },
    getRightDrawer: (state: MainState) => {
      return state.rightDrawer;
    },
    getLang: (state: MainState) => {
      return state.lang;
    },
    getTables: (state: MainState) => {
      return state.config.tables ?? [];
    },
    getForms: (state: MainState) => {
      return state.config.forms ?? [];
    },
    isLoggedIn(state: MainState): boolean {
      const token = this.getToken;
      return !_.isNull(token) && token.length > 20;
    },
    getToken(state: MainState): string | null {
      return localStorage.getItem("htoken");
    },
    getModel: (state) => (route) => {
      return route.name.split(".")[0];
    },
    getData(state: MainState) {
      return (model: string) => {
        return state.rows[model] ?? [];
      };
    },
    getItem(state: MainState) {
      return (model: string, id: any) => {
        let data = this.getData(model);
        let item = data;
        if (_.isArray(data)) {
          item = data.find((r) => r.id == id);
        }
        return item;
      };
    },
    getTable(state: MainState) {
      return (model: string): any => {
        return this.getTables?.[model];
      };
    },
    getForm(state: MainState) {
      return (model: string): any => {
        return this.getForms?.[model];
      };
    },
  },
  actions: {
    async dynaSelect(params: any) {
      const form = await Api.dynaSelect(params);
      return Promise.resolve(form);
    },
    async lazySelect(params: any) {
      const res = await Api.lazySelect(params);
      return Promise.resolve(res);
    },
    async deleteData(model: string, selected: any[]) {
      let ids = [];
      selected.forEach((s) => {
        if (_.isObject(s)) {
          ids.push(s.id);
        } else {
          ids.push(s);
        }
      });
      let ids_str = ids.join("-");
      const res = await Api.deleteData(model, ids_str);
      this.deleteFromModel(model, ids);
      return Promise.resolve(res);
    },
    updateModel(model: string, updatedItems: any[]) {
      if (!Array.isArray(updatedItems)) return;
      const currentData = this.rows[model] ?? [];
      // Create a map of updates for quick lookup
      const updatesMap = Object.fromEntries(
        updatedItems.map((item) => [item.id, item])
      );
      // Replace matching items, keep others unchanged
      this.rows[model] = currentData.map((item) =>
        updatesMap[item.id] ? { ...item, ...updatesMap[item.id] } : item
      );
      // Add any new items not already present
      const existingIds = new Set(currentData.map((item) => item.id));
      const newItems = updatedItems.filter((item) => !existingIds.has(item.id));
      this.rows[model].push(...newItems);
    },
    deleteFromModel(model: string, idsToDelete: any[]) {
      if (!Array.isArray(idsToDelete)) return;
      const currentData = this.rows[model] ?? [];
      this.rows[model] = currentData.filter(
        (item) => !idsToDelete.includes(item.id)
      );
    },
    removeItem(array: any[], index: any) {
      if (array.length < 2) {
        return;
      }
      _.remove(array, function (n, i) {
        return i == index;
      });
    },
    formatDate(in_date: any) {
      if (!in_date) {
        return " ";
      }
      const date = parseISO(in_date.replace(" ", "T"));
      const formatted = format(date, "MMM d, yyyy");
      return formatted;
    },
    setToolbarTitle(title: string) {
      this.toolbarTitle = title;
    },
    setRightDrawer(drawer_state = true) {
      this.rightDrawer = drawer_state;
    },
    setNavDrawer(drawer_state = true) {
      this.navDrawer = drawer_state;
    },
    getColumns(model: string) {
      const table = this.getTable(model);

      if (table.length == 0) {
        return table;
      }
      return table.map((column) => {
        const { label, field: accessorKey } = column;
        const headerLabel = this.tr("field." + label);

        return {
          ...column,
          accessorKey,
          header: label,
          headerLabel,
        };
      });
    },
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
    async fetch(model: string, path: string) {
      const { data, meta, links } = await Api.getData(path);
      this.rows[model] = data;
      this.pagination[model] = { meta, links };
      return Promise.resolve(data);
    },
    async fetchItem(model: string, id: any) {
      const { data } = await Api.getItem(model, id);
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
    async initConfig() {
      const { data: config } = await this.Web.get("p/mconfig");
      this.config = config;
      return Promise.resolve(config);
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
    normalizeErrors(errors: Array): Array {
      return _.mapValues(errors, (val) => {
        if (_.isArray(val)) {
          // Already a flat array of messages
          return val;
        }
        if (_.isObject(val)) {
          // Nested object, flatten its arrays into one
          return _.flatMap(val, (v) => (_.isArray(v) ? v : [v]));
        }
        // Fallback: wrap single value
        return [val];
      });
    },
    async login(params: object) {
      const res = await this.Web.post("/auth/m/login", params);
      this.initUser(res);
      return Promise.resolve(res);
    },
    async logout() {
      localStorage.removeItem("htoken");
      //return await this.Web.get("/laeth/logout");
    },
    increment() {
      this.count++;
    },
    async createData(model: string, params: Object) {
      const res = await Api.createData(model, params);
      if (_.has(res, "data")) {
        this.rows[model].push(res.data);
      }
      return Promise.resolve(res);
    },
    async updateData(model: string, params: Object) {
      const res = await Api.updateData(model, params);
      return Promise.resolve(res);
    },
    async createFormData(model, params) {
      const res = await Api.createFormData(model, params);
      return Promise.resolve(res);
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
    showErrorNotifications(errors: Array) {
      let e_errors = this.normalizeErrors(errors);
      _.forOwn(e_errors, (value, key) => {
        const title = _.upperFirst(key) + "!";
        const text = value.join("#");
        this.notify("error", { title, text });
      });
    },
    notify(group: string = "error", params = {}) {
      notify(
        {
          group,
          ...params,
        },
        3000
      ); // 4s
    },
    hasComponent(name: string): boolean {
      return ["country", "admin", "user", "option", 'mansa'].includes(name);
    },
    dottedToPascal(str: string): string {
      return str
        .split(".") // split into parts
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1)) // capitalize
        .join(""); // join together
    },
    transformDates(obj: Object, date_fields = []) {
      const clone = { ...obj };

      date_fields.forEach((field) => {
        const value = clone[field];
        if (!value) return;

        const dateObj = parseISO(value);
        if (!isValid(dateObj)) return;

        clone[field] = format(dateObj, "PPp");
        // Examples:
        // "Nov 15, 2025 at 8:21 AM"
      });

      return clone;
    },
    transformForUI(obj: Object, omitted = [],date_fields=[]) {
      const filtered =this.transformDates(_.omit(obj, omitted),['created_at','updated_at',...date_fields])
      return _.chain(filtered)
        .toPairs() // convert to [key, value]
        .filter(([key, value]) => !Array.isArray(value) && !_.isObject(value))
        .map(([key, value]) => ({
          title: _.startCase(key),        // id -> Id, created_at -> Created At
          value: value ?? "-"             // null -> "-"
        }))
        .value();
    },
    routeParams(route: any): Object {
      let ro = route.name.split("."); // split into parts
      return {
        name: ro[0],
        verb: ro[1],
      };
    },
  },
  persist: true,
});
