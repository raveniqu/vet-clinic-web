import { useQueueFilterByVeterinarian } from "#/client/features/appointments/hooks/queue/use-queue-filter-by-veterinarian";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { AppSelectContent } from "#/client/shared/components/app-select";
import {
	Select,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";

export function QueueFilterByVeterinarian() {
	const { vetFilterValue, vetOptions, handleVetFilterChange } =
		useQueueFilterByVeterinarian();

	return (
		<Select
			items={[...vetOptions]}
			value={vetFilterValue}
			onValueChange={(value) => {
				if (typeof value === "string") {
					handleVetFilterChange(value);
				}
			}}
		>
			<SelectTrigger
				aria-label="กรองตามสัตวแพทย์"
				className={`w-full md:w-fit md:min-w-44 ${BUTTON_TRANSLUCENT_HOVER}`}
			>
				<SelectValue />
			</SelectTrigger>
			<AppSelectContent align="start">
				{vetOptions.map((option) => (
					<SelectItem key={option.value} value={option.value}>
						{option.label}
					</SelectItem>
				))}
			</AppSelectContent>
		</Select>
	);
}
