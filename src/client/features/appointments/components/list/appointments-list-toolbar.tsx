import { ListFilter } from "lucide-react";
import { useAppointmentsListToolbar } from "#/client/features/appointments/hooks/use-appointments-list-toolbar";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardDescription,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import { AppointmentsListColumnPicker } from "./appointments-list-column-picker";
import { AppointmentsListDatePresets } from "./appointments-list-date-presets";
import { AppointmentsListQuickFilters } from "./appointments-list-quick-filters";
import { AppointmentsListSearchInput } from "./appointments-list-search-input";
import { AppointmentsListVetSelect } from "./appointments-list-vet-select";

export function AppointmentsListToolbar() {
	const { totalItems } = useAppointmentsListToolbar();

	return (
		<AppCard className="h-fit">
			<AppCardHeader className="p-4 lg:p-6">
				<AppCardTitle>
					<ListFilter className="size-4 text-primary" aria-hidden="true" />
					<span>ค้นหาและกรองรายการนัดหมาย</span>
				</AppCardTitle>
				<AppCardDescription className="hidden text-sm leading-relaxed md:block">
					ค้นหาจากเลขที่นัด ชื่อสัตว์เลี้ยง ชื่อเจ้าของ เบอร์โทร พร้อมกรองตามช่วงวันและสัตวแพทย์
				</AppCardDescription>
				<AppCardAction className="self-center">
					<Badge variant="secondary" className="tabular-nums">
						พบ {totalItems} รายการ
					</Badge>
				</AppCardAction>
			</AppCardHeader>

			<Separator />

			<AppCardContent className="flex flex-col gap-4 p-4 lg:p-6">
				<div className="flex flex-col gap-4 lg:flex-row lg:items-center">
					<AppointmentsListSearchInput />
					<div className="flex flex-wrap items-center gap-2">
						<AppointmentsListVetSelect />
						<AppointmentsListColumnPicker />
					</div>
				</div>

				<AppointmentsListDatePresets />

				<Separator />

				<AppointmentsListQuickFilters />
			</AppCardContent>
		</AppCard>
	);
}
