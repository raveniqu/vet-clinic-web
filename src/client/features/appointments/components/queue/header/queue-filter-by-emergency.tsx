import { useQueueFilterByEmergency } from "#/client/features/appointments/hooks/queue/use-queue-filter-by-emergency";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
import {
	Select,
	SelectItem,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";

export function QueueFilterByEmergency() {
	const { priorityFilter, priorityOptions, handlePriorityChange } =
		useQueueFilterByEmergency();

	return (
		<Select
			items={[...priorityOptions]}
			value={priorityFilter}
			onValueChange={(value) => {
				if (typeof value === "string") {
					handlePriorityChange(value);
				}
			}}
		>
			<AppSelectTrigger
				aria-label="กรองระดับความเร่งด่วน"
				className="w-full md:w-fit md:min-w-44"
			>
				<SelectValue />
			</AppSelectTrigger>
			<AppSelectContent align="start">
				{priorityOptions.map((option) => (
					<SelectItem key={option.value} value={option.value}>
						{option.label}
					</SelectItem>
				))}
			</AppSelectContent>
		</Select>
	);
}
