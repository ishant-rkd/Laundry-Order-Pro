import { PRICES } from '../config/prices.js';
import * as orderStore from '../models/orderStore.js';

export const createOrder = (req, res) => {
  try {
    const { customerName, phone, garments } = req.body;

    if (!customerName || !phone || !garments || !Array.isArray(garments)) {
      return res.status(400).json({ error: 'Missing required fields or invalid garments format' });
    }

    // Calculate total bill
    let totalBill = 0;
    const processedGarments = garments.map(g => {
      const price = PRICES[g.type] || 0;
      const subtotal = price * g.quantity;
      totalBill += subtotal;
      return { ...g, price, subtotal };
    });

    const orderId = `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const now = new Date();
    const deliveryDate = new Date();
    deliveryDate.setDate(now.getDate() + 2);

    const newOrder = {
      id: orderId,
      customerName,
      phone,
      garments: processedGarments,
      totalBill,
      status: 'RECEIVED',
      createdAt: now,
      updatedAt: now,
      estimatedDeliveryDate: deliveryDate
    };

    orderStore.addOrder(newOrder);
    res.status(201).json(newOrder);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const updateStatus = (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const validStatuses = ['RECEIVED', 'PROCESSING', 'READY', 'DELIVERED'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid status value' });
  }

  const updatedOrder = orderStore.updateOrderStatus(id, status);
  if (updatedOrder) {
    res.json(updatedOrder);
  } else {
    res.status(404).json({ error: 'Order not found' });
  }
};

export const getAllOrders = (req, res) => {
  let orders = orderStore.getOrders();
  const { status, customerName, phone, garmentType } = req.query;

  // Filtering
  if (status) {
    orders = orders.filter(o => o.status === status);
  }
  if (customerName) {
    orders = orders.filter(o => o.customerName.toLowerCase().includes(customerName.toLowerCase()));
  }
  if (phone) {
    orders = orders.filter(o => o.phone.includes(phone));
  }
  if (garmentType) {
    orders = orders.filter(o => o.garments.some(g => g.type === garmentType));
  }

  res.json(orders);
};
