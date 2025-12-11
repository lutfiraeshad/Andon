<template>
    <CContainer fluid>
        <CRow>
            <CCol>
                <h3>KY Machines</h3>
                <p>Machine hazard monitoring & records</p>
            </CCol>
        </CRow>

        <!-- FILTER SECTION -->
        <CRow>
            <CCol :xs="12">
                <CCard class="mt-2 p-3">
                    <CRow>
                        <CCol :xs="6">
                            <CFormLabel>Line</CFormLabel>
                            <CFormSelect v-model="filter.fline">
                                <option value="-1">Select Line</option>
                                <option v-for="opt in lineOptions" :key="opt.text" :value="opt.text">
                                    {{ opt.text }}
                                </option>
                            </CFormSelect>
                        </CCol>

                        <CCol :xs="6">
                            <CFormLabel>Machine</CFormLabel>
                            <CFormSelect v-model="filter.fid">
                                <option value="-1">Select Machine</option>
                                <option v-for="opt in machineOptions" :key="opt.value" :value="opt.value">
                                    {{ opt.text }}
                                </option>
                            </CFormSelect>
                        </CCol>
                    </CRow>
                </CCard>
            </CCol>
        </CRow>

        <div class="mt-4"></div>

        <!-- LOADING -->
        <div v-if="isLoading" class="text-center py-4">
            <CSpinner color="primary" />
            <p>Loading KY Machine data...</p>
        </div>

        <!-- TABLE -->
        <CTable hover bordered v-else>
            <CTableHead>
                <CTableRow>
                    <CTableHeaderCell>No</CTableHeaderCell>
                    <CTableHeaderCell>Line</CTableHeaderCell>
                    <CTableHeaderCell>Machine</CTableHeaderCell>
                    <CTableHeaderCell>KY Details</CTableHeaderCell>
                </CTableRow>
            </CTableHead>

            <CTableBody>
                <CTableRow v-for="(item, i) in filteredKyData" :key="item.machine_id || i">
                    <CTableDataCell>{{ i + 1 }}</CTableDataCell>
                    <CTableDataCell>{{ item.line_nm }}</CTableDataCell>
                    <CTableDataCell>{{ item.machine_nm }}</CTableDataCell>
                    <CTableDataCell>
                        <CButton color="success" size="sm" variant="outline" @click="openDetail(item)">
                            <i class="fa fa-book"></i>
                            <CBadge color="danger" class="ms-2">{{ item.ky_total }}</CBadge>
                        </CButton>
                    </CTableDataCell>
                </CTableRow>
            </CTableBody>
        </CTable>

        <!-- MODAL -->
        <KYModal :visible="dialogVisible" :details="detailsKyData" :stop6="STOP6_CATEGORY" :machine="modalMachine"
            @close="closeDialog" @create="createKy" @update="updateKy" @delete="deleteKyItem" />
    </CContainer>
</template>

<script setup>
import {
    CContainer,
    CRow,
    CCol,
    CCard,
    CFormLabel,
    CFormSelect,
    CButton,
    CSpinner,
    CTable,
    CTableHead,
    CTableBody,
    CTableRow,
    CTableHeaderCell,
    CTableDataCell,
    CBadge
} from '@coreui/vue'

import KYModal from './components/KYModal.vue'
import STOP6_CATEGORY from '../../constants/stop6Category'
import { useKyMachine } from './useKyMachine.js'

// COMPOSABLE
const {
    filter,
    isLoading,
    lineOptions,
    machineOptions,
    filteredKyData,
    detailsKyData,
    dialogVisible,
    modalMachine,

    fetchInit,
    openDetail,
    closeDialog,
    createKy,
    updateKy,
    deleteKyItem
} = useKyMachine()

// LOAD DATA ON MOUNT
fetchInit()
</script>
