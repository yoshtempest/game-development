import { request } from "./request";
import type { SaveResponse } from "./types";

/** Cloud save: leitura e escrita. */
export const saveApi = {
  getSave: () => request<SaveResponse>("GET", "/save"),

  putSave: (data: unknown) =>
    request<{ success: boolean }>("PUT", "/save", { data }),
};
