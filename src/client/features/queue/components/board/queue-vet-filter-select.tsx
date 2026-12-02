import { useQueueToolbar } from "#/client/features/queue/hooks/use-queue-toolbar";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
import {
	Select,
	SelectGroup,
	SelectItem,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";

export function QueueVetFilterSelect() {
	const { vetFilter, vetFilterItems, handleVetFilterChange } =
		useQueueToolbar();

	return (
		<Select
			items={vetFilterItems}
			value={vetFilter}
			onValueChange={handleVetFilterChange}
		>
			<AppSelectTrigger
				className="w-full sm:w-52"
				aria-label="กรองตามสัตวแพทย์ผู้รับผิดชอบ"
			>
				<SelectValue />
			</AppSelectTrigger>
			<AppSelectContent>
				<SelectGroup>
					{vetFilterItems.map((item) => (
						<SelectItem key={item.value} value={item.value}>
							{item.label}
						</SelectItem>
					))}
				</SelectGroup>
			</AppSelectContent>
		</Select>
	);
}
