import { z } from "zod";

export const encounterStatusSchema = z.enum([
	"IN_PROGRESS",
	"WAITING_RESULTS",
	"READY_FOR_DISCHARGE",
	"CLOSED",
	"CANCELLED",
]);
export type EncounterStatusDto = z.infer<typeof encounterStatusSchema>;
