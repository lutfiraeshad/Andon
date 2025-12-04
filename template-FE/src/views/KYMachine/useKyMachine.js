import { ref, reactive, computed, watch } from 'vue'
import api from '@/apis/CommonAPI'
import { getKYData, addKY, editKY, deleteKY } from '@/apis/smartandon'

export function useKyMachine() {
  const isLoading = ref(false)

  const filter = reactive({
    fline: '-1',
    fid: '-1',
  })

  watch(
    () => filter.fline,
    () => {
      fetchKy()
    },
  )

  const lineOptions = ref([])
  const machineOptions = ref([])

  const kyData = ref([])
  const detailsKyData = ref([])

  const dialogVisible = ref(false)
  const modalMachine = ref({})

  // INITIAL FETCH
  const fetchInit = async () => {
    await fetchFilterOptions()
    await fetchKy()
  }

  // FETCH FILTER OPTIONS
  const fetchFilterOptions = async () => {
    isLoading.value = true
    try {
      const [machines, lines] = await Promise.all([
        api.get('/smartandon/machine'),
        api.get('/smartandon/line'),
      ])

      lineOptions.value = lines.data.map((l) => ({
        value: l.fline,
        text: l.fline,
      }))

      machineOptions.value = machines.data
        .map((m) => ({
          value: m.fid,
          text: m.fmc_name,
        }))
        .sort((a, b) => a.text.localeCompare(b.text))
    } finally {
      isLoading.value = false
    }
  }

  // FETCH KY
  const fetchKy = async () => {
    isLoading.value = true
    try {
      const params = {}

      if (filter.fline !== '-1') {
        params.fline = filter.fline
      }

      const res = await api.get('/smartandon/ky-data', { params })
      let rawData = []

      if (Array.isArray(res.data?.data) && res.data.data.length > 0) {
        rawData = res.data.data[0]
      }

      kyData.value = Array.isArray(rawData) ? rawData : []
    } finally {
      isLoading.value = false
    }
  }

  // FILTERED DATA
  const filteredKyData = computed(() => {
    return kyData.value.filter((mc) => {
      const isMachineMatch = filter.fid === '-1' || mc.machine_id == filter.fid
      const machineLineValue = mc.line_nm
      const isLineMatch =
        filter.fline === '-1' || machineLineValue == filter.fline
      return isMachineMatch && isLineMatch
    })
  })

  // OPEN DETAIL
  const openDetail = (machine) => {
    modalMachine.value = {
      machine_id: machine.machine_id,
      machine_nm: machine.machine_nm,
    }

    detailsKyData.value = machine.ky_data.map((ky) => ({
      ...ky,
      is_edit: false,
    }))

    dialogVisible.value = true
  }

  // CLOSE DIALOG
  const closeDialog = () => {
    dialogVisible.value = false
    detailsKyData.value = []
  }

  // CREATE
  const createKy = async (newKy) => {
    const fd = new FormData()
    fd.append('machine_id', modalMachine.value.machine_id)
    fd.append('details', newKy.details)
    fd.append('created_by', localStorage.getItem('name'))
    fd.append('stop6_category', newKy.stop6_category)
    fd.append('ilustration', newKy.ilustration)

    await addKY(fd)
    await fetchKy()
    closeDialog()
  }

  // UPDATE
  const updateKy = async (ky) => {
    const fd = new FormData()
    fd.append('id', ky.id)
    fd.append('details', ky.details)
    fd.append('created_by', ky.created_by)
    fd.append('stop6_category', ky.stop6_category)
    fd.append('ilustration', ky.ilustration)

    await editKY(fd)
    await fetchKy()
    closeDialog()
  }

  // DELETE
  const deleteKyItem = async (id) => {
    await deleteKY(id)
    await fetchKy()
    closeDialog()
  }

  return {
    // STATE
    filter,
    isLoading,
    lineOptions,
    machineOptions,
    filteredKyData,
    detailsKyData,
    dialogVisible,
    modalMachine,

    // METHODS
    fetchInit,
    openDetail,
    closeDialog,
    createKy,
    updateKy,
    deleteKyItem,
  }
}
