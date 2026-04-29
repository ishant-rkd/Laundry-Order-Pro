import * as orderStore from '../models/orderStore.js';

export const getDashboardStats = (req, res) => {
  const orders = orderStore.getOrders();
  
  const totalOrders = orders.length;
  const totalRevenue = orders.reduce((sum, o) => sum + o.totalBill, 0);
  
  const statusCounts = orders.reduce((acc, o) => {
    acc[o.status] = (acc[o.status] || 0) + 1;
    return acc;
  }, {
    RECEIVED: 0,
    PROCESSING: 0,
    READY: 0,
    DELIVERED: 0
  });

  res.json({
    totalOrders,
    totalRevenue,
    ordersPerStatus: statusCounts
  });
};
