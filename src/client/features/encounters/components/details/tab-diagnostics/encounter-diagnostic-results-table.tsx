import { DIAGNOSTIC_TONE_BADGE_MAP } from "#/client/features/encounters/helpers/encounter-tab-diagnostics.helper";
import { useEncounterDiagnosticResultsTable } from "#/client/features/encounters/hooks/use-encounter-diagnostic-results-table";
import { GhostBadge } from "#/client/shared/components/app-badge";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/client/shared/shadcn/components/ui/table";

export function EncounterDiagnosticResultsTable() {
	const { rows, hasRows } = useEncounterDiagnosticResultsTable();

	if (!hasRows) {
		return null;
	}

	return (
		<Table>
			<TableHeader>
				<TableRow>
					<TableHead className="text-xs font-medium text-muted-foreground">
						พารามิเตอร์
					</TableHead>
					<TableHead className="text-xs font-medium text-muted-foreground">
						ผลตรวจ
					</TableHead>
					<TableHead className="text-xs font-medium text-muted-foreground">
						หน่วย
					</TableHead>
					<TableHead className="text-xs font-medium text-muted-foreground">
						ค่าอ้างอิง
					</TableHead>
					<TableHead className="text-xs font-medium text-muted-foreground">
						สถานะค่าตรวจ
					</TableHead>
					<TableHead className="text-xs font-medium text-muted-foreground">
						หมายเหตุแปลผล
					</TableHead>
				</TableRow>
			</TableHeader>
			<TableBody>
				{rows.map((row) => {
					const FlagBadge = DIAGNOSTIC_TONE_BADGE_MAP[row.flagMeta.tone];
					return (
						<TableRow key={row.diagnosticResultId}>
							<TableCell className="text-sm font-medium text-foreground">
								<div className="flex flex-wrap items-center gap-2">
									<span>{row.parameterName}</span>
									{row.isCustomParameter ? (
										<GhostBadge>เพิ่มเอง</GhostBadge>
									) : null}
								</div>
							</TableCell>
							<TableCell className="text-sm font-semibold text-foreground tabular-nums">
								{row.resultValue}
							</TableCell>
							<TableCell className="text-xs text-muted-foreground">
								{row.unit ?? "—"}
							</TableCell>
							<TableCell className="text-xs text-muted-foreground tabular-nums">
								{row.referenceRange ?? "—"}
							</TableCell>
							<TableCell>
								<FlagBadge>{row.flagMeta.label}</FlagBadge>
							</TableCell>
							<TableCell className="max-w-xs text-xs leading-relaxed whitespace-normal text-muted-foreground">
								{row.interpretationNotes ?? "—"}
							</TableCell>
						</TableRow>
					);
				})}
			</TableBody>
		</Table>
	);
}
