/**
 * In-memory store for orders
 * Since we're using a single instance, a simple array works.
 */
let orders = [];

export const getOrders = () => orders;

export const addOrder = (order) => {
  orders.push(order);
  return order;
};

export const updateOrderStatus = (id, status) => {
  const index = orders.findIndex(o => o.id === id);
  if (index !== -1) {
    orders[index].status = status;
    orders[index].updatedAt = new Date();
    return orders[index];
  }
  return null;
};

export const clearOrders = () => {
  orders = [];
};
