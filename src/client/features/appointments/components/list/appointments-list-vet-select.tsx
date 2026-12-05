import { useAppointmentsListToolbar } from "#/client/features/appointments/hooks/use-appointments-list-toolbar";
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

export function AppointmentsListVetSelect() {
	const { vetFilterOptions, listVetFilter, handleVetFilterChange } =
		useAppointmentsListToolbar();

	return (
		<Select
			items={vetFilterOptions}
			value={listVetFilter}
			onValueChange={handleVetFilterChange}
		>
			<AppSelectTrigger
				className="w-full sm:w-52"
				aria-label="กรองตามสัตวแพทย์ผู้รับตรวจ"
			>
				<SelectValue />
			</AppSelectTrigger>
			<AppSelectContent align="start">
				<SelectGroup>
					{vetFilterOptions.map((option) => (
						<SelectItem key={option.value} value={option.value}>
							{option.label}
						</SelectItem>
					))}
				</SelectGroup>
			</AppSelectContent>
		</Select>
	);
}
