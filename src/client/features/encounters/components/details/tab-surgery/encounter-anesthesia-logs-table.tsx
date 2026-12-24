import { EncounterAnesthesiaLogRow } from "#/client/features/encounters/components/details/tab-surgery/encounter-anesthesia-log-row";
import { EncounterAnesthesiaLogItemProvider } from "#/client/features/encounters/contexts/encounter-anesthesia-log-item.context";
import { useEncounterSurgeryRecordItemContext } from "#/client/features/encounters/contexts/encounter-surgery-record-item.context";
import {
	Table,
	TableBody,
	TableHead,
	TableHeader,
	TableRow,
} from "#/client/shared/shadcn/components/ui/table";

export function EncounterAnesthesiaLogsTable() {
	const { surgery } = useEncounterSurgeryRecordItemContext();

	if (surgery.monitoringLogs.length === 0) {
		return (
			<p className="text-xs leading-relaxed text-muted-foreground">
				ยังไม่มีการบันทึกค่าเฝ้าระวังสัญญาณชีพระหว่างวางยาสลบสำหรับหัตถการนี้
			</p>
		);
	}

	return (
		<Table>
			<TableHeader>
				<TableRow>
					<TableHead className="text-xs font-medium text-muted-foreground">
						เวลา
					</TableHead>
					<TableHead className="text-xs font-medium text-muted-foreground">
						ช่วงเวลา
					</TableHead>
					<TableHead className="text-xs font-medium text-muted-foreground">
						ชีพจร (ครั้ง/นาที)
					</TableHead>
					<TableHead className="text-xs font-medium text-muted-foreground">
						อัตราหายใจ (ครั้ง/นาที)
					</TableHead>
					<TableHead className="text-xs font-medium text-muted-foreground">
						ออกซิเจน (%)
					</TableHead>
					<TableHead className="text-xs font-medium text-muted-foreground">
						อุณหภูมิ (°C)
					</TableHead>
					<TableHead className="text-xs font-medium text-muted-foreground">
						ผู้บันทึกและหมายเหตุ
					</TableHead>
					<TableHead className="text-right text-xs font-medium text-muted-foreground">
						จัดการ
					</TableHead>
				</TableRow>
			</TableHeader>
			<TableBody>
				{surgery.monitoringLogs.map((log) => (
					<EncounterAnesthesiaLogItemProvider
						key={log.monitoringLogId}
						log={log}
						surgery={surgery}
					>
						<EncounterAnesthesiaLogRow />
					</EncounterAnesthesiaLogItemProvider>
				))}
			</TableBody>
		</Table>
	);
}
