import constant from "~/constants";
interface IState {
  // Name	Url	List	Time In List (s)	Due Date	Start Date	Board	Members	Labels	Prioridade	Demanda	Quantidade	Pontos
  data: {
    name: string;
    url: string;
    list: string;
    timeInList: number;
    dueDate: number;
    startDate: number;
    board: string;
    members: string;
    labels: string;
    priority: string;
    demanda: string;
    quantidade: number;
    pontos: number;
  }[];
}

export const useDataStore = defineStore(constant.DATA_STORE, {
  state: (): IState => ({
    data: [],
  }),
  getters: {},
  actions: {},
});

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useDataStore, import.meta.hot));
}
