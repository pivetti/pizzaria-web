import type { Metadata } from "next";
import { ConfirmedOrder } from "@/features/order/components/confirmed-order";
export const metadata: Metadata = { title: "Pedido recebido" };
export default function ConfirmedPage() { return <ConfirmedOrder />; }
