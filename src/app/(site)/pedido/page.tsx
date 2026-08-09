import { OrderFlow } from "@/features/order/components/order-flow";
import { publicPageMetadata } from "@/lib/metadata";
export const metadata = publicPageMetadata({
  title: "Montar pedido",
  description: "Consulte o cardápio confirmado e monte uma solicitação para enviar à Chefia pelo WhatsApp.",
  path: "/pedido",
});
export default function OrderPage() { return <OrderFlow />; }
