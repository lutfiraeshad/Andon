<template>
    <CModal :visible="visible" @close="$emit('close')" size="lg">
        <CModalHeader>
            <CModalTitle>KY Machine Input</CModalTitle>
        </CModalHeader>

        <CModalBody>
            <!-- MACHINE DISPLAY -->
            <CRow class="mb-3">
                <CCol>
                    <CFormLabel>Machine</CFormLabel>
                    <CFormSelect :model-value="machine.machine_id" disabled>
                        <option :value="machine.machine_id">
                            {{ machine.machine_nm }}
                        </option>
                    </CFormSelect>
                </CCol>
            </CRow>

            <!-- ADD BUTTON -->
            <CButton color="primary" size="sm" class="me-2" v-if="!addMode" @click="addMode = true">
                Add +
            </CButton>

            <CButton v-else color="danger" size="sm" @click="addMode = false">
                Close X
            </CButton>

            <!-- ADD FORM -->
            <CCard v-if="addMode" class="mt-3 p-3">
                <CFormInput v-model="newKy.details" placeholder="Enter KY Description" label="Description KY" />

                <CFormLabel class="mt-3">Stop 6 Category</CFormLabel>
                <CFormSelect v-model="newKy.stop6_category">
                    <option v-for="cat in stop6" :key="cat.id" :value="cat.id">
                        {{ cat.label }}
                    </option>
                </CFormSelect>

                <CFormLabel class="mt-3">Illustration (optional)</CFormLabel>
                <CFormInput type="file" @change="onFileUpload" />

                <CButton class="mt-3" color="primary" block :disabled="!newKy.details || !newKy.stop6_category"
                    @click="submitCreate">
                    Submit
                </CButton>
            </CCard>

            <!-- EDIT MODE LABEL -->
            <CBadge color="primary" v-if="isEditLabel" class="mt-3">
                Edit Mode
            </CBadge>

            <!-- TABLE DETAIL -->
            <CTable bordered responsive class="mt-3">
                <CTableHead>
                    <CTableRow>
                        <CTableHeaderCell>No</CTableHeaderCell>
                        <CTableHeaderCell>Description</CTableHeaderCell>
                        <CTableHeaderCell>Stop 6 Category</CTableHeaderCell>
                        <CTableHeaderCell>Illustration</CTableHeaderCell>
                        <CTableHeaderCell>Actions</CTableHeaderCell>
                    </CTableRow>
                </CTableHead>

                <CTableBody>
                    <CTableRow v-for="(ky, i) in details" :key="ky.id">
                        <CTableDataCell>{{ i + 1 }}</CTableDataCell>

                        <!-- DESCRIPTION -->
                        <CTableDataCell v-if="!ky.is_edit">
                            {{ ky.details }}
                        </CTableDataCell>

                        <CTableDataCell v-else>
                            <CFormInput v-model="ky.details" />
                        </CTableDataCell>

                        <!-- STOP 6 -->
                        <CTableDataCell v-if="!ky.is_edit">
                            {{ ky.stop6_category }}
                        </CTableDataCell>

                        <CTableDataCell v-else>
                            <CFormSelect v-model="ky.stop6_category">
                                <option v-for="cat in stop6" :key="cat.id" :value="cat.id">
                                    {{ cat.label }}
                                </option>
                            </CFormSelect>
                        </CTableDataCell>

                        <!-- ILLUSTRATION -->
                        <CTableDataCell>
                            <!-- NORMAL MODE -->
                            <template v-if="!ky.is_edit">
                                <img v-if="ky.ilustration" :src="resolveUrl(ky.ilustration)" style="width: 100px" />
                                <span v-else class="text-danger fw-bold">No Image</span>
                            </template>

                            <!-- EDIT MODE -->
                            <template v-else>

                                <CRow v-if="ky.ilustration">
                                    <CCol xs="12">
                                        <img :src="resolveUrl(ky.ilustration)" style="width: 100px" />
                                    </CCol>

                                    <CCol xs="12" class="mt-2">
                                        <CFormLabel>File input (optional)</CFormLabel>
                                        <CFormInput type="file" @change="ky.ilustration = $event.target.files[0]" />
                                    </CCol>
                                </CRow>

                                <CRow v-else>
                                    <CCol xs="12">
                                        <CFormLabel>Upload Image</CFormLabel>
                                        <CFormInput type="file" @change="ky.ilustration = $event.target.files[0]" />
                                    </CCol>
                                </CRow>

                            </template>
                        </CTableDataCell>

                        <!-- ACTIONS -->
                        <CTableDataCell>
                            <CButton v-if="!ky.is_edit" color="primary" variant="outline" size="sm" class="me-2"
                                @click="ky.is_edit = true">
                                Edit
                            </CButton>

                            <CButton v-else color="success" variant="outline" size="sm" @click="submitUpdate(ky)">
                                Submit Edit
                            </CButton>

                            <CButton color="danger" variant="outline" size="sm" class="ms-2"
                                @click="submitDelete(ky.id)">
                                Delete
                            </CButton>
                        </CTableDataCell>
                    </CTableRow>
                </CTableBody>
            </CTable>
        </CModalBody>

        <CModalFooter>
            <CButton color="secondary" @click="$emit('close')">Close</CButton>
        </CModalFooter>
    </CModal>
</template>

<script setup>
import {
    CModal, CModalHeader, CModalBody, CModalFooter, CModalTitle,
    CFormInput, CFormLabel, CFormSelect,
    CButton, CCard, CRow, CCol,
    CTable, CTableHead, CTableBody,
    CTableRow, CTableHeaderCell, CTableDataCell
} from '@coreui/vue'

import { ref, watch, computed } from 'vue'

const props = defineProps({
    visible: Boolean,
    details: Array,
    stop6: Array,
    machine: Object
})

const addMode = ref(false)

const isEditLabel = computed(() => {
    const rowEditing = props.details?.some(d => d.is_edit === true)
    return addMode.value || rowEditing
})

const emit = defineEmits(['close', 'create', 'update', 'delete'])

const newKy = ref({
    details: '',
    stop6_category: props.stop6?.[0]?.id || '',
    ilustration: null
})

watch(addMode, (v) => {
    if (v) {
        newKy.value.stop6_category = props.stop6?.[0]?.id || ''
    }
})

const onFileUpload = (e) => {
    newKy.value.ilustration = e.target.files[0]
}

const submitCreate = () => {
    emit('create', newKy.value)
    newKy.value = { details: '', stop6_category: props.stop6?.[0]?.id || '', ilustration: null }
    addMode.value = false
}

const submitUpdate = (ky) => {
    emit('update', ky)
    ky.is_edit = false
}

const submitDelete = (id) => {
    emit('delete', id)
}

const resolveUrl = (path) => {
    if (!path) return ""

    if (path instanceof File) {
        return URL.createObjectURL(path)
    }

    const baseURL = process.env.VUE_APP_API_URL
        ? process.env.VUE_APP_API_URL.replace("/api", "")
        : "http://localhost:3000"

    if (typeof path === "string" && path.includes("uploads/ky")) {
        const cleanPath = path.replace(/\\/g, "/")
        return `${baseURL}/${cleanPath}`
    }

    return `${baseURL}/uploads/ky/${path}`
}
</script>