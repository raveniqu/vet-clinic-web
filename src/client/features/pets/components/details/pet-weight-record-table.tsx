import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/client/shared/shadcn/components/ui/table";
import type { PetWeightItemDto } from "#/shared/schemas/pets.schema";

const MOCK_WEIGHT_RECORD_DATA: readonly PetWeightItemDto[] = [
	{
		weightId: 6,
		weightKg: 29.4,
		measuredAt: "2026-11-30T10:30:00+07:00",
		createdAt: "2026-11-30T10:30:05+07:00",
	},
	{
		weightId: 5,
		weightKg: 28.7,
		measuredAt: "2026-11-16T09:15:00+07:00",
		createdAt: "2026-11-16T09:15:02+07:00",
	},
	{
		weightId: 4,
		weightKg: 29.2,
		measuredAt: "2026-11-02T14:20:00+07:00",
		createdAt: "2026-11-02T14:20:04+07:00",
	},
	{
		weightId: 3,
		weightKg: 27.6,
		measuredAt: "2026-10-19T11:00:00+07:00",
		createdAt: "2026-10-19T11:00:01+07:00",
	},
	{
		weightId: 2,
		weightKg: 28.2,
		measuredAt: "2026-10-05T16:40:00+07:00",
		createdAt: "2026-10-05T16:40:03+07:00",
	},
	{
		weightId: 1,
		weightKg: 28.8,
		measuredAt: "2026-09-21T08:50:00+07:00",
		createdAt: "2026-09-21T08:50:02+07:00",
	},
];

export function PetWeightRecordTable() {
	return (
		<div className="**:data-[slot=table-container]:max-h-60 **:data-[slot=table-container]:overflow-y-auto">
			<Table>
				<TableHeader className="**:data-[slot=table-head]:sticky **:data-[slot=table-head]:top-0 **:data-[slot=table-head]:z-10 **:data-[slot=table-head]:bg-background **:data-[slot=table-head]:shadow-[inset_0_-1px_0_var(--border)]">
					<TableRow>
						<TableHead>วันที่ชั่ง</TableHead>
						<TableHead>น้ำหนักตัว</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{MOCK_WEIGHT_RECORD_DATA.length !== 0
						? MOCK_WEIGHT_RECORD_DATA.map((item) => (
								<TableRow key={item.weightId}>
									<TableCell className="tabular-nums">
										{formatThaiShortDate(item.measuredAt, "—")}
									</TableCell>
									<TableCell className="tabular-nums">
										{item.weightKg} กก.
									</TableCell>
								</TableRow>
							))
						: null}
				</TableBody>
			</Table>
		</div>
	);
}
