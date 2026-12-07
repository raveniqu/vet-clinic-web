import { usePetWeightHistory } from "#/client/features/pets/hooks/use-pet-weight-history";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import { Skeleton } from "#/client/shared/shadcn/components/ui/skeleton";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/client/shared/shadcn/components/ui/table";

export function PetWeightRecordTable() {
	const { descendingWeights, isLoadingWeights } = usePetWeightHistory();

	if (isLoadingWeights) {
		return (
			<div className="flex flex-col gap-2 pt-2">
				<Skeleton className="h-9 w-full rounded-lg" />
				<Skeleton className="h-9 w-full rounded-lg" />
				<Skeleton className="h-9 w-full rounded-lg" />
			</div>
		);
	}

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
					{descendingWeights.length !== 0 ? (
						descendingWeights.map((item) => (
							<TableRow key={item.weightId}>
								<TableCell className="tabular-nums">
									{formatThaiShortDate(item.measuredAt, "—")}
								</TableCell>
								<TableCell className="tabular-nums">
									{item.weightKg} กก.
								</TableCell>
							</TableRow>
						))
					) : (
						<TableRow className="hover:bg-transparent">
							<TableCell
								colSpan={2}
								className="py-6 text-center text-sm text-muted-foreground"
							>
								ยังไม่มีประวัติการบันทึกน้ำหนัก
							</TableCell>
						</TableRow>
					)}
				</TableBody>
			</Table>
		</div>
	);
}
