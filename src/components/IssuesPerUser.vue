<template>
  <div class="flex flex-col w-full">
    <div class="flex items-center">
      <button
        v-for="value in mappedData"
        class="flex items-center gap-2 px-4 border border-b-0 border-gray-700 rounded-t-md py-2 transition-all duration-200"
        :class="{
          'bg-blue-600 text-white': currentName === value.members,
        }"
        @click="currentName = value.members"
      >
        <i class="fi fi-ss-user" :style="`color: ${value.color}`"></i>
        <span class="text-sm">{{ value.members }}</span>
      </button>
    </div>
    <div
      class="flex flex-col w-full max-h-[300px] overflow-y-auto bg-white rounded-b-md shadow-md rounded-tr-md"
    >
      <div
        class="flex items-center justify-between py-2 px-4 border-b border-gray-300"
        v-for="item in currentTasks"
      >
        <span>
          {{ item.name }}
        </span>
        <span>
          {{
            item.createdDate
              ? formatDate(new Date(item.createdDate), "dd/MM/yyyy")
              : "--"
          }}
        </span>
        <span>
          {{
            item.dueDate
              ? formatDate(new Date(item.dueDate), "dd/MM/yyyy")
              : "--"
          }}
        </span>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import type { IData } from "~/models";
import { formatDate } from "date-fns";

const props = defineProps<{
  data: (IData & {
    tickets: number;
    points: number;
    tasks: (IData & { createdDate: number; diffTime: number })[];
    color: string;
  })[];
}>();

const mappedData = ref<
  (IData & {
    tickets: number;
    points: number;
    tasks: (IData & { createdDate: number; diffTime: number })[];
    color: string;
  })[]
>([]);

const currentName = ref("");

const currentTasks = computed(() => {
  return (
    props.data.find((item) => item.members === currentName.value)?.tasks ?? []
  );
});

onMounted(() => {
  mappedData.value = props.data.map((item) => {
    item.name = item.name.length > 0 ? item.name : "Não atribuído";
    return item;
  }) as any;

  currentName.value =
    mappedData.value.length > 0 ? mappedData.value[0].members : "";
});
</script>
