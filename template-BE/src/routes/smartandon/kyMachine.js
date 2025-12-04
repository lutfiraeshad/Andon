const express = require('express');
const router = express.Router();
const kyMachineController = require('../../controllers/smartandon/kyMachine.controller');
const imageUpload = require('../../middlewares/imageUpload');

router.get('/ky-lines', kyMachineController.getLines);
router.get('/ky-machines', kyMachineController.getMachines);
router.get('/ky-data', kyMachineController.getKYMachineData);
router.get('/ky-colordash', kyMachineController.getColorDash);

router.post('/ky-add', imageUpload.single('ilustration'), kyMachineController.addKY);
router.put('/ky-edit', imageUpload.single('ilustration'), kyMachineController.editKY);
router.delete('/ky-delete/:id', kyMachineController.deleteKY);

module.exports = router;
