import { createFileRoute } from "@tanstack/react-router";
import VMSScreen from "@/components/VMSScreen";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SmartVision VMS — EMIVE-IA" },
      { name: "description", content: "Sistema de monitoramento visual inteligente com analíticos em tempo real." },
      { property: "og:title", content: "SmartVision VMS — EMIVE-IA" },
      { property: "og:description", content: "Monitoramento visual inteligente com visão computacional." },
    ],
  }),
  component: IndexPage,
});

function IndexPage() {
  return <VMSScreen onExitVMS={() => {}} />;
}
