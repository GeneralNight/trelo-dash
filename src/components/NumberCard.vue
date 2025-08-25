<template>
  <div
    class="flex flex-col w-full min-w-[200px] h-[100px] bg-white rounded-lg p-4 shadow-md"
  >
    <span class="text-gray-500 text-sm">{{ label }}</span>
    <span class="text-2xl font-bold text-gray-800 mt-2">{{ value }}</span>
  </div>
</template>

<script lang="ts" setup>
const props = defineProps<{
  label: string;
  value: number | string;
}>();
</script>
