import { z } from "zod";

export const appointmentsViewTabSchema = z.enum([
	"today",
	"calendar",
	"kanban",
]);
export type AppointmentsViewTabSearch = z.infer<
	typeof appointmentsViewTabSchema
>;

export const calendarModeSearchSchema = z.enum(["day", "week", "month"]);
export type CalendarModeSearch = z.infer<typeof calendarModeSearchSchema>;

export const appointmentsRouteSearchSchema = z.object({
	view: appointmentsViewTabSchema.optional(),
	calendarMode: calendarModeSearchSchema.optional(),
	date: z.iso.date().optional(),
	vetId: z
		.union([
			z.literal("UNASSIGNED"),
			z.coerce.number<number | string>().int().positive(),
		])
		.optional(),
	appointmentId: z.coerce.number<number | string>().int().positive().optional(),
	queueEntryId: z.coerce.number<number | string>().int().positive().optional(),
	openCreate: z.boolean().optional(),
	openIntake: z.boolean().optional(),
	petId: z.coerce.number<number | string>().int().positive().optional(),
	followUpId: z.coerce.number<number | string>().int().positive().optional(),
	vaccinePlanId: z.coerce.number<number | string>().int().positive().optional(),
});

export type AppointmentsRouteSearch = z.infer<
	typeof appointmentsRouteSearchSchema
>;
