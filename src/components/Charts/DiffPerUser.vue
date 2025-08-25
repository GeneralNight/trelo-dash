<template>
  <div class="w-full bg-white flex flex-col items-center rounded-lg shadow-md">
    <div class="px-4 py-2 border-b border-gray-300 w-full">
      <span class="font-semibold text-sm"> Média de tempo por Usuário </span>
    </div>
    <div class="flex flex-col w-full">
      <div
        class="flex items-center justify-between py-2 px-4 border-b border-gray-300"
        v-for="item in sorted"
      >
        <div class="flex items-center gap-2">
          <i
            class="fi fi-ss-user flex items-center justify-center"
            :style="`color: ${item.color}`"
          ></i>
          <span class="text-sm">{{
            item?.members?.length > 0 ? item.members : "Não atribuído"
          }}</span>
        </div>
        <span class="text-sm">{{
          convertAvgDiffTime(item?.averageDiffTime)
        }}</span>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import type { IData } from "~/models";
import lodash from "lodash";
const { cloneDeep } = lodash;

const props = defineProps<{
  data: (IData & {
    tickets: number;
    points: number;
    tasks: (IData & { createdDate: number; diffTime: number })[];
    color: string;
  })[];
}>();

const sorted = computed(() => {
  return cloneDeep(props.data).map((item) => {
    const totalDiffTime = item.tasks.reduce((acc, task) => {
      return acc + (task.diffTime > 0 ? task.diffTime : 0);
    }, 0);
    const averageDiffTime =
      item.tasks.length > 0 ? totalDiffTime / item.tasks.length : 0;
    return {
      ...item,
      averageDiffTime,
    };
  });
});

const convertAvgDiffTime = (time: number) => {
  const minutes = Math.floor(time / 60000);
  const seconds = Math.floor((time % 60000) / 1000);
  const hours = Math.floor(minutes / 60);
  return `${hours}h ${minutes % 60}m ${seconds}s`;
};
</script>
