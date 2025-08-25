<template>
  <div class="flex flex-col w-full h-screen p-4 relative">
    <div
      ref="dropZoneRef"
      class="w-full h-full border-4 border-dashed border-gray-500 rounded-lg flex flex-col items-center justify-center text-2xl gap-8 text-gray-700 relative"
    >
      <Transition name="from-opacity">
        <div
          class="absolute z-10 inset-0 flex items-center justify-center p-4 bg-white/50"
          style="backdrop-filter: blur(4px)"
          v-if="isOverDropZone"
        >
          <span class="text-gray-800 font-semibold">Solte o arquivo aqui</span>
        </div>
      </Transition>
      <div
        class="flex items-center gap-4"
        @click="handleOpen()"
        ref="messageBox"
      >
        <i
          class="fi fi-sr-cloud-upload-alt flex items-center justify-center"
        ></i>
        <span class="font-semibold">
          Arraste e solte arquivos aqui ou clique para selecionar.
        </span>
      </div>

      <div
        class="flex items-center justify-between gap-4 relative bg-white rounded-lg p-4 w-full max-w-[400px] cursor-default hover:shadow-md"
        v-if="fileToProceed"
        ref="filePreview"
        id="file-preview-box"
      >
        <div class="flex items-center gap-4">
          <i
            class="fi fi-sr-file flex items-center justify-center text-2xl"
          ></i>
          <div class="flex flex-col gap-0.5">
            <span class="text-lg font-semibold text-gray-700">
              {{ fileToProceed.name }}
            </span>
            <span class="text-gray-500 text-sm">
              {{ fileToProceed.size }} bytes
            </span>
          </div>
        </div>
        <button
          class="flex items-center justify-center p-4 text-lg cursor-pointer"
          id="remove-file-button"
          @click.prevent="removeFile"
        >
          <i class="fi fi-br-cross flex items-center justify-center"></i>
        </button>
      </div>
    </div>
    <Transition name="slide-anchor-bottom">
      <button
        v-if="fileToProceed"
        id="submitButton"
        class="bg-blue-500 text-white rounded px-4 py-2 h-[40px] absolute bottom-12 left-[50%] translate-x-[-50%] hover:shadow-md"
        @click="handleSubmit"
      >
        Processar
      </button>
    </Transition>
  </div>
</template>

<script lang="ts" setup>
import * as XLSX from "xlsx";
const onDrop = (files: File[] | null) => {
  if (!files || files.length === 0) return;

  const file = files[0];
  if (
    file.type !== "application/vnd.ms-excel" &&
    file.type !==
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  ) {
    alert("Por favor, selecione um arquivo Excel válido (.xlsx, .xls, .csv).");
    return;
  }

  reset(); // Reset the file dialog if it was open

  // Process the file as needed
  console.log("Arquivo selecionado:", file);
};

const dropZoneRef = ref<HTMLDivElement>();
const filePreview = ref<HTMLDivElement | null>(null);
const messageBox = ref<HTMLDivElement | null>(null);
const { isOverDropZone, files: dropZoneFiles } = useDropZone(dropZoneRef, {
  onDrop,
  dataTypes: [
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ],
  multiple: false,
});
const {
  files: dialogFiles,
  open,
  reset,
  onCancel,
  onChange,
} = useFileDialog({
  accept: ".xlsx, .xls, .csv", // accept only excel files
  multiple: false, // allow only one file
});

onChange((files) => {
  if (!files || files.length === 0) return;

  const file = files[0];
  if (
    file.type !== "application/vnd.ms-excel" &&
    file.type !==
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  ) {
    alert("Por favor, selecione um arquivo Excel válido (.xlsx, .xls, .csv).");
    return;
  }

  dropZoneFiles.value = [];

  // Process the file as needed
  console.log("Arquivo selecionado:", file);
});

const fileToProceed = computed(() => {
  return dialogFiles?.value?.[0] || dropZoneFiles?.value?.[0] || null;
});

const removeFile = () => {
  dropZoneFiles.value = [];
  reset();
};

const handleOpen = () => {
  open();
};

onClickOutside(
  messageBox,
  () => {
    handleOpen();
  },
  { ignore: ["#remove-file-button", "#file-preview-box", "#submitButton"] }
);

const handleSubmit = async () => {
  if (!fileToProceed.value) {
    alert("Por favor, selecione um arquivo antes de processar.");
    return;
  }
  let data;
  const fileReader = new FileReader();
  await new Promise((resolve, reject) => {
    fileReader.onload = (event) => {
      const arrayBuffer = event.target?.result as ArrayBuffer;
      const workbook = XLSX.read(arrayBuffer, { type: "array" });
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);
      data = jsonData.map((row: any) => mapData(row));
      resolve(data);
    };

    fileReader.readAsArrayBuffer(fileToProceed.value as File);
  });
  if (!data) {
    alert("Erro ao ler o arquivo.");
    return;
  }
  console.log({ data });
  const dataStore = useDataStore();
  dataStore.data = data;
  navigateTo("/dashboard");
};

const mapData = (data: any) => {
  return {
    name: data.Name,
    url: data.Url,
    list: data.List,
    timeInList: data["Time In List (s)"],
    dueDate: excelSerialToDate(data["Due Date"]),
    startDate: data.StartDate ?? 0,
    board: data.Board,
    members: data.Members,
    labels: data.Labels,
    priority: data.Prioridade,
    demanda: data.Demanda,
    quantidade: data.Quantidade,
    pontos: data.Pontos,
  };
};

function excelSerialToDate(serial: string): Number {
  const dateParts = serial.split(" ");
  const day = parseInt(dateParts[0]);
  const month = new Date(Date.parse(dateParts[1] + " 1, 2020")).getMonth();
  const year = parseInt(dateParts[2]);
  return new Date(year, month, day).getTime();
}
</script>
