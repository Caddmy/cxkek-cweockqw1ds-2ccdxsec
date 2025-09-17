import type { App } from "vue";
import { createPinia, defineStore, setActivePinia } from "pinia";
import piniaPluginPersistedstate from "pinia-plugin-persistedstate";

import { useMainStore } from "./stores/mainStore";
// plugin installer
export default function createMyStore(
  router: any = null,
  persist: boolean = true
) {
  const pinia = createPinia();
  pinia.use(piniaPluginPersistedstate);

  return {
    install(app: App) {
      app.use(pinia);

      if (router) {
        const store = useMainStore();
        store.setRouter(router);
      }
    },
  };
}
