import {
  createOrder as createOrderService,
  getOrders as getOrdersService,
  updateOrderStatus as updateOrderStatusService,
} from "../services/order.service.js";

export async function getOrders(req, res) {
  const orders = await getOrdersService();
  res.status(200).json({ success: true, orders });
}

export async function createOrder(req, res) {
  const order = await createOrderService(req.body);
  res.status(201).json({
    success: true,
    message: "Production order created successfully.",
    order,
  });
}

export async function updateOrderStatus(req, res) {
  const order = await updateOrderStatusService(req.params.id, req.body.status);
  res.status(200).json({
    success: true,
    message: "Production order status updated successfully.",
    order,
  });
}
