<template>
  <div class="flex items-center px-4 py-4 bg-white justify-between">
    <img src="/logo4p2.svg" alt="" class="h-10" />
    <span v-if="fromToLabel" class="text-gray-500">
      {{ fromToLabel }}
    </span>
  </div>
  <div
    class="container flex flex-col py-6 px-8 mx-auto h-screen overflow-scroll gap-6"
    v-if="!loading"
  >
    <div class="flex items-center gap-6 w-full justify-between">
      <NumberCard label="Total de Tickets" :value="totalTickets" />
      <NumberCard label="Total de Pontos" :value="totalPoints" />
      <NumberCard label="Total de Usuários" :value="users.length" />
      <NumberCard
        label="Média de Tickets por Usuário"
        :value="averageTicketsPerUser"
      />
      <NumberCard
        label="Média de Pontos por Usuário"
        :value="averagePointsPerUser"
      />
    </div>
    <div class="flex items-stretch w-full gap-6">
      <ChartsTicketsPerUser :data="users" />
      <ChartsPointsPerUser :data="users" />
      <ChartsDiffPerUser :data="users" />
    </div>
    <ChartsDemandPerUser :data="users" />
    <IssuesPerUser :data="users" />
  </div>
</template>

<script lang="ts" setup>
import { formatDate } from "date-fns";
import type { IData } from "~/models";
import lodash from "lodash";
const { cloneDeep } = lodash;
const loading = ref(true);

const dataStore = useDataStore();
const { data } = storeToRefs(dataStore);

const totalTickets = ref(0);
const totalPoints = ref(0);
const averagePointsPerUser = ref("0");
const averageTicketsPerUser = ref("0");
const firstDate = ref<number | null>(null);
const lastDate = ref<number | null>(null);

const users = ref<
  (IData & {
    tickets: number;
    points: number;
    tasks: (IData & { createdDate: number; diffTime: number })[];
    color: string;
  })[]
>([]);
const demands = ref([]);

const fromToLabel = computed(() => {
  const from = firstDate.value;
  const to = lastDate.value;
  return from && to
    ? `De ${formatDate(from, "dd/MM/yyyy")} a ${formatDate(to, "dd/MM/yyyy")}`
    : "";
});

onBeforeMount(() => {
  if (!data.value || data.value.length === 0) {
    navigateTo("/");
  }
});

const generateRandomHexColor = () => {
  const letters = "0123456789ABCDEF";
  let color = "#";
  for (let i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)];
  }
  return color;
};

onMounted(async () => {
  loading.value = true;
  users.value = [];

  cloneDeep(data.value).map((row) => {
    const currentUser = users.value.findIndex((u) => u.members === row.members);

    const createdDate = handleStartDate(row.name);
    const diffTime =
      row.dueDate && createdDate ? row.dueDate - createdDate : -1;
    if (currentUser === -1) {
      const mappedUser = {
        ...row,
        tickets: 1,
        points: row.pontos ? (isNaN(row.pontos) ? 0 : row.pontos) : 0,
        tasks: [
          {
            ...row,
            createdDate: createdDate,
            diffTime: diffTime,
          },
        ],
        color: generateRandomHexColor(),
      };
      users.value.push(mappedUser);
    } else {
      users.value[currentUser].tickets++;
      users.value[currentUser].points += row.pontos
        ? isNaN(row.pontos)
          ? 0
          : row.pontos
        : 0;
      users.value[currentUser].tasks.push({
        ...row,
        createdDate: createdDate,
        diffTime: diffTime,
      });
    }
  });

  // cloneDeep(data.value).reduce((acc, item) => {
  //   if (!acc.find((v: any) => v.members === item.members)) {
  //     const userTasks = cloneDeep(data.value).filter(
  //       (d) => d.members === item.members
  //     );
  //     const user = {
  //       ...item,
  //       tickets: userTasks.length,
  //       points: userTasks.reduce((acc, d) => {
  //         return acc + d.pontos ? (isNaN(d.pontos) ? 0 : d.pontos) : 0;
  //       }, 0),
  //       tasks: userTasks,
  //       color: generateRandomHexColor(),
  //     };
  //     acc.push(user);
  //   }
  //   return acc;
  // }, [] as any)

  totalTickets.value = data.value.length;
  totalPoints.value = data.value.reduce((acc, item) => {
    return acc + (item.pontos ? (isNaN(item.pontos) ? 0 : item.pontos) : 0);
  }, 0);

  averageTicketsPerUser.value = (
    totalTickets.value / (cloneDeep(users.value).length || 1)
  ).toFixed(2);
  averagePointsPerUser.value = (
    totalPoints.value / (cloneDeep(users.value).length || 1)
  ).toFixed(2);

  firstDate.value = data.value.sort(
    (a, b) => a.dueDate - b.dueDate
  )[0]?.dueDate;
  lastDate.value = data.value.sort((a, b) => b.dueDate - a.dueDate)[0]?.dueDate;

  loading.value = false;
  console.log({ users: cloneDeep(users.value) });
});

const handleStartDate = (taskName: string) => {
  // task name always start with [15.07] or [15/07]
  const regex = /^\[(\d{1,2})[./](\d{1,2})\]/;
  const match = taskName.match(regex);
  if (match) {
    const day = parseInt(match[1]);
    const month = parseInt(match[2]);
    const year = new Date().getFullYear();
    return new Date(year, month - 1, day).getTime(); // month is 0-indexed in JavaScript
  }
  return 0;
};
</script>
