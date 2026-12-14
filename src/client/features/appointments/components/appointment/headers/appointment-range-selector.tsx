import { Check } from "lucide-react";
import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Item,
	ItemContent,
	ItemGroup,
} from "#/client/shared/shadcn/components/ui/item";
import {
	Select,
	SelectItem,
	SelectSeparator,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";
import type { AppointmentsRange } from "#/shared/schemas/appointments/appointment-enums.schema";

export function AppointmentRangeSelector() {
	const { selectItems, selectedRange, setSelectedRange } =
		useAppointmentsHeaderContext();

	return (
		<Select
			items={selectItems}
			defaultValue={selectItems[1].value}
			value={selectedRange}
			onValueChange={(value) => setSelectedRange(value as AppointmentsRange)}
		>
			<AppSelectTrigger className="h-8! min-w-20! text-xs font-semibold md:h-9! md:min-w-24 md:text-sm">
				<SelectValue />
			</AppSelectTrigger>
			<AppSelectContent>
				{selectItems.map((item) => (
					<SelectItem
						className="rounded-full!"
						key={item.value}
						value={item.value}
					>
						{item.label}
					</SelectItem>
				))}
				<SelectSeparator />
				<ItemGroup className="gap-0!">
					<Item size="xs" className="border-0 p-0">
						<ItemContent>
							<Button
								className="h-9.5 w-full justify-start font-light"
								size="sm"
								variant="ghost"
							>
								<Check className="size-4" />
								<span>แสดงวันหยุดประจำสัปดาห์</span>
							</Button>
						</ItemContent>
					</Item>
					<Item size="xs" className="border-0 p-0">
						<ItemContent>
							<Button
								className="h-9.5 w-full justify-start font-light"
								size="sm"
								variant="ghost"
							>
								<Check className="size-4" />
								<span>แสดงเวร / บล็อกเวลาหมอ</span>
							</Button>
						</ItemContent>
					</Item>
					<Item size="xs" className="border-0 p-0">
						<ItemContent>
							<Button
								className="h-9.5 w-full justify-start font-light"
								size="sm"
								variant="ghost"
							>
								<Check className="size-4" />
								<span>แสดงรายการยกเลิก / เลื่อน</span>
							</Button>
						</ItemContent>
					</Item>
				</ItemGroup>
			</AppSelectContent>
		</Select>
	);
}
