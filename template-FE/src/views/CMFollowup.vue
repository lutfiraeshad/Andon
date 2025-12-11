<template>
  <CRow>
    <CCol>
      <h3>CM Follow-up</h3>
      <p>Post-problem countermeasure tracking</p>
    </CCol>
  </CRow>

  <SearchFilters :filterStartDate="filters.start_date" :filterFinishDate="filters.end_date" :selectedLine="filters.line"
    :selectedMachineName="filters.machine" :searchKeyword="filters.keyword" :selectedCategory="filters.category"
    :selectedShift="filters.shift" :lineOptions="lineOptions" :machineOptions="machineOptions" :loading="loading"
    @update:filterStartDate="val => filters.start_date = val" @update:filterFinishDate="val => filters.end_date = val"
    @update:selectedLine="val => filters.line = val" @update:selectedMachineName="val => filters.machine = val"
    @update:searchKeyword="val => filters.keyword = val" @update:selectedCategory="val => filters.category = val"
    @update:selectedShift="val => filters.shift = val" @search="fetchCMFollowup" @reset="resetFilters" />

  <Container>
    <CRow>
      <CCol>
        <LoadingState v-if="loading" :progress="progress" :trigger="triggerKey" />
        <template v-else>
          <CMIndicator :data="filteredData" />
          <ProblemsTable :data="filteredData" :loading="loading" />
        </template>
      </CCol>
    </CRow>
  </Container>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import dayjs from 'dayjs'
import api from '@/apis/CommonAPI'
import SearchFilters from '@/views/CMFollowup/components/SearchFilters.vue'
import ProblemsTable from '@/views/CMFollowup/components/ProblemsTable.vue'
import CMIndicator from '@/views/CMFollowup/components/CMIndicator.vue'
import LoadingState from '@/views/CMFollowup/components/LoadingState.vue'

const filters = ref({
  line: null,
  machine: null,
  start_date: dayjs().subtract(7, 'day').format('YYYY-MM-DD'),
  end_date: dayjs().format('YYYY-MM-DD'),
  keyword: '',
  category: '',
  shift: ''
})

const loading = ref(false)
const progress = ref(0)
const triggerKey = ref(0)
const tableData = ref([])

const lineOptions = ref([])
const machineOptions = ref([])

const getLineLabel = (id) => lineOptions.value.find(l => l.id === id)?.label
const getMachineLabel = (id) => machineOptions.value.find(m => m.id === id)?.label

async function fetchCMFollowup() {
  loading.value = true
  triggerKey.value++
  progress.value = 0

  let internalProgress = 0
  const step = () => {
    if (internalProgress < 100) {
      internalProgress += 1
      progress.value = internalProgress
      setTimeout(step, 15)
    }
  }
  step()

  try {
    const res = await api.get('/smartandon/cmFollowup', {
      params: {
        startDate: dayjs(filters.value.start_date).format('YYYY-MM-DD'),
        endDate: dayjs(filters.value.end_date).format('YYYY-MM-DD'),
      }
    })

    const raw = res.data?.data || []
    console.log("RAW BACKEND DATA:", raw);
    const mapped = raw.map((item, idx) => {
      let cms = []
      try {
        cms = JSON.parse(item.fpermanet_cm || '[]')
      } catch {
        cms = []
      }

      const first = cms[0] || {}
      const status = cms.some(cm => cm.judg === true) ? 'OK' : 'NOT YET'

      const schedule = cms
        .map(cm => {
          if (!cm.datePlan) return null
          const m = dayjs(cm.datePlan).month() + 1
          return m >= 1 && m <= 12 ? m : null
        })
        .filter(Boolean)

      return {
        no: idx + 1,
        line: item.fline || '-',
        machine: item.fmc_name || '-',
        date: item.fstart_time ? dayjs(item.fstart_time).format('YYYY-MM-DD') : '-',
        problem: item.ferror_name || '-',
        duration: item.fdur || '-',
        rootcause: first.cmCategory || '-',
        countermeasure: first.cmDesc || '-',
        dueDate: first.datePlan || '-',
        pic: first.pic || '-',
        status,
        kategori: first.cmCategory || '-',
        reason_occurred: status === 'OK',
        reason_delayed: false,
        schedule
      }
    })

    console.log("MAPPED:", mapped);

    tableData.value = mapped
    console.log("FINAL TABLE DATA:", tableData.value);

  } catch (err) {
    console.error("Failed to fetch CM Followup:", err)
    tableData.value = []
  } finally {
    await new Promise(resolve => {
      const wait = () => {
        if (progress.value >= 100) resolve()
        else setTimeout(wait, 30)
      }
      wait()
    })

    loading.value = false
  }
}

const filteredData = computed(() => {
  const keyword = filters.value.keyword?.toLowerCase() || ''

  return tableData.value.filter(item => {

    let lineMatch = true
    if (filters.value.line) {
      const expected = getLineLabel(filters.value.line)?.toLowerCase()
      lineMatch = expected ? item.line.toLowerCase() === expected : true
    }

    let machineMatch = true
    if (filters.value.machine) {
      const expected = getMachineLabel(filters.value.machine)?.toLowerCase()
      machineMatch = expected ? item.machine.toLowerCase() === expected : true
    }

    const searchMatch =
      item.machine?.toLowerCase().includes(keyword) ||
      item.problem?.toLowerCase().includes(keyword) ||
      item.countermeasure?.toLowerCase().includes(keyword) ||
      item.pic?.toLowerCase().includes(keyword)

    let categoryMatch = true
    if (filters.value.category === "Taskforce") {
      categoryMatch = item.problem?.toLowerCase().includes("taskforce")
    }

    return lineMatch && machineMatch && searchMatch && categoryMatch
  })
})

async function loadInitialData() {
  loading.value = true
  try {
    const [machineResponse, lineResponse] = await Promise.all([
      api.get('/smartandon/machine'),
      api.get('/smartandon/line')
    ])

    machineOptions.value = (machineResponse.data || []).map(m => ({
      id: m.fid,
      label: m.fmc_name
    }))

    lineOptions.value = (lineResponse.data || []).map(l => ({
      id: l.fid,
      label: l.fline
    }))
  } catch (err) {
    console.error("Failed load machine/line:", err)
  } finally {
    loading.value = false
  }
}

function resetFilters() {
  filters.value = {
    line: null,
    machine: null,
    start_date: dayjs().subtract(7, 'day').format('YYYY-MM-DD'),
    end_date: dayjs().format('YYYY-MM-DD'),
    keyword: '',
    category: '',
    shift: ''
  }
  fetchCMFollowup()
}

onMounted(async () => {
  await loadInitialData()
  await fetchCMFollowup()
})
</script>