import type { Metadata } from "next";
import { OrderFlow } from "@/features/order/components/order-flow";
export const metadata: Metadata = { title: "Fazer pedido", description: "Monte seu pedido na Chefia Pizzaria." };
export default function OrderPage() { return <OrderFlow />; }
