<template>
  <div class="w-full bg-white flex flex-col items-center rounded-lg shadow-md">
    <div class="px-4 py-2 border-b border-gray-300 w-full">
      <span class="font-semibold text-sm"> Tickets por Usuário </span>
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
        <span class="text-sm">{{ item?.tickets ?? 0 }}</span>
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
  return cloneDeep(props.data).sort((a, b) =>
    b.tickets && a.tickets ? b.tickets - a.tickets : 0
  );
});
</script>
