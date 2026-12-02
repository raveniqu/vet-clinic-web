import { createFileRoute } from "@tanstack/react-router";
import { QueueScreen } from "#/client/features/queue/screens";

export const Route = createFileRoute("/_private/queue/")({
	head: () => ({
		meta: [{ title: "คิวตรวจวันนี้ | VetCare" }],
	}),
	component: QueueScreen,
});
