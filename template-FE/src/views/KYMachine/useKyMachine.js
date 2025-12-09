import { ref, reactive, computed, watch } from 'vue'
import api from '@/apis/CommonAPI'
import { addKY, editKY, deleteKY } from '@/apis/smartandon'
import Swal from 'sweetalert2'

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

      let rawData = res.data?.data ?? []

      if (Array.isArray(rawData) && Array.isArray(rawData[0])) {
        rawData = rawData[0]
      }

      if (!Array.isArray(rawData)) {
        rawData = []
      }

      kyData.value = rawData
    } catch (err) {
      console.error(err)
      alert('Gagal memuat data KY Machine')
    } finally {
      isLoading.value = false
    }
  }

  // FILTERED DATA
  const filteredKyData = computed(() => {
    return kyData.value
      .filter((mc) => mc && typeof mc === 'object')
      .filter((mc) => {
        const isMachineMatch =
          filter.fid === '-1' || mc.machine_id == filter.fid
        const isLineMatch = filter.fline === '-1' || mc.line_nm == filter.fline
        return isMachineMatch && isLineMatch
      })
  })

  // OPEN DETAIL
  const openDetail = (machine) => {
    if (!machine) {
      console.error('openDetail: machine undefined!')
      return
    }

    modalMachine.value = {
      machine_id: machine.machine_id,
      machine_nm: machine.machine_nm,
    }

    let list = Array.isArray(machine.ky_data) ? machine.ky_data : []
    list = list.slice().reverse()

    detailsKyData.value = list.map((ky) => ({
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
    if (!newKy.details || !newKy.stop6_category) {
      alert('Form tidak boleh kosong')
      return
    }

    closeDialog()

    try {
      const fd = new FormData()
      fd.append('machine_id', modalMachine.value.machine_id)
      fd.append('details', newKy.details)
      fd.append('created_by', localStorage.getItem('name'))
      fd.append('stop6_category', newKy.stop6_category)

      if (newKy.ilustration) {
        fd.append('ilustration', newKy.ilustration)
      }

      await addKY(fd)
      alert('Success to add KY')

      await fetchKy()

      const updatedMachine = kyData.value.find(
        (m) => m.machine_id == modalMachine.value.machine_id,
      )

      if (!updatedMachine) {
        console.error('Machine not found after refresh')
        return
      }

      openDetail(updatedMachine)
    } catch (err) {
      console.error(err)
      alert('Gagal menambahkan KY Machine')
    }
  }

  // UPDATE
  const updateKy = (ky) => {
    if (!ky.details || !ky.stop6_category) {
      alert('Form tidak boleh kosong')
      return
    }

    closeDialog()

    const fd = new FormData()
    fd.append('id', ky.id)
    fd.append('details', ky.details)
    fd.append('stop6_category', ky.stop6_category)

    if (ky.ilustration instanceof File) {
      fd.append('ilustration', ky.ilustration)
    } else {
      fd.append('ilustration_old', ky.ilustration)
    }

    editKY(fd)
      .then((res) => {
        alert('Success to edit KY')

        if (res.data && res.data.ilustration) {
          ky.ilustration = res.data.ilustration
        }

        fetchKy().then(() => {
          const updatedMachine = kyData.value.find(
            (m) => m.machine_id == modalMachine.value.machine_id,
          )

          if (updatedMachine) {
            openDetail(updatedMachine)
          }
        })
      })
      .catch(() => {
        alert('Gagal mengedit KY Machine')
      })
  }

  // DELETE
  const deleteKyItem = async (id) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!',
    })

    if (!result.isConfirmed) return
    closeDialog()

    deleteKY(id)
      .then(() => {
        alert('Success to delete KY')
        fetchKy()
      })
      .catch((err) => {
        console.error(err)
        alert('Gagal menghapus KY Machine')
      })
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
