import { createFileRoute } from "@tanstack/react-router";
import { QueuesScreen } from "#/client/features/queues/screen";
import { queuesSearchSchema } from "#/shared/schemas/queues/queue-inputs.schema";

export const Route = createFileRoute("/_private/queues/")({
	validateSearch: (search) => queuesSearchSchema.parse(search),
	head: () => ({
		meta: [{ title: "คิวตรวจวันนี้ | VetCare" }],
	}),
	component: QueuesScreen,
});
