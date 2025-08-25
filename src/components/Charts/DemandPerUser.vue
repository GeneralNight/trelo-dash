<template>
  <div class="w-full bg-white flex flex-col items-center rounded-lg shadow-md">
    <div class="w-full max-w-[1280px]" v-if="loaded">
      <Bar :data="chartData" :options="chartOptions" />
    </div>
  </div>
</template>

<script lang="ts" setup>
import type { IData } from "~/models";
import { Bar } from "vue-chartjs";

import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale,
  scales,
} from "chart.js";
import { cloneDeep } from "lodash";

const props = defineProps<{
  data: (IData & {
    tickets: number;
    points: number;
    tasks: (IData & { createdDate: number; diffTime: number })[];
    color: string;
  })[];
}>();
const loaded = ref(false);
const generateRandomHexColor = () => {
  const letters = "0123456789ABCDEF";
  let color = "#";
  for (let i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)];
  }
  return color;
};

const demandas = ref<{ demanda: string; color: string; members: string }[]>([]);

let chartData = ref<{
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor: string[];
    stack: string;
  }[];
}>({
  labels: [],
  datasets: [],
});

const chartOptions = ref({
  responsive: true,
  plugins: {
    legend: {
      position: "top" as const,
    },
    title: {
      display: true,
      text: "Demand per User (Stacked)",
    },
  },
  scales: {
    x: {
      stacked: true,
    },
    y: {
      stacked: true,
      beginAtZero: true,
      ticks: {
        stepSize: 2,
      },
    },
  },
});

onMounted(async () => {
  ChartJS.register(
    Title,
    Tooltip,
    Legend,
    BarElement,
    CategoryScale,
    LinearScale
  );

  cloneDeep(props.data)
    .flatMap((user) => user.tasks)
    .map((task) => {
      const existing = demandas.value.findIndex(
        (d) => d.demanda === task.demanda
      );
      if (existing === -1 && task.demanda && task.demanda.length > 0) {
        demandas.value.push({
          demanda: task.demanda,
          color: generateRandomHexColor(),
          members: task.members,
        });
      }
    });

  console.log({ demandas: demandas.value });

  chartData.value = {
    labels: await Promise.all(props.data.map((user) => user.members ?? "User")),
    datasets: await Promise.all(
      demandas.value.map((demanda, index) => {
        return {
          label: demanda.demanda,
          data: props.data.reduce((acc, user) => {
            const taskCount = user.tasks.filter(
              (task) => task.demanda === demanda.demanda
            ).length;
            acc.push(taskCount);

            return acc;
          }, [] as number[]),
          backgroundColor: [demanda.color],
          borderWidth: 1,
          stack: demanda.members,
        } as any;
      })
    ),
  };

  console.log({ dt: chartData.value });

  setTimeout(() => {
    loaded.value = true;
  }, 1000);
});
</script>
