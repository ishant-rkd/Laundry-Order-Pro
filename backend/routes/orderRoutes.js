import express from 'express';
import { createOrder, updateStatus, getAllOrders } from '../controllers/orderController.js';

const router = express.Router();

router.post('/', createOrder);
router.get('/', getAllOrders);
router.patch('/:id/status', updateStatus);

export default router;
