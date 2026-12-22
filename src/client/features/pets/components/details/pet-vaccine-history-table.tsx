import {
	CheckCircle2,
	ChevronRight,
	FileCheck2,
	HelpCircle,
	PackageCheck,
	Paperclip,
	TriangleAlert,
} from "lucide-react";
import { usePetVaccineBookContext } from "#/client/features/pets/contexts/pet-vaccine-book.context";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	formatCategoryLabel,
	formatDispensedInventorySummary,
	formatShortThaiDate,
} from "#/client/shared/helpers/clinical-vaccine-display.helper";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/client/shared/shadcn/components/ui/table";

export function PetVaccineHistoryTable() {
	const { paginatedHistory, openRecordDetail } = usePetVaccineBookContext();

	return (
		<Table>
			<TableHeader>
				<TableRow>
					<TableHead>วันที่ได้รับ</TableHead>
					<TableHead>รายการ &amp; โรคที่ป้องกัน</TableHead>
					<TableHead>แหล่งที่มา &amp; การยืนยัน</TableHead>
					<TableHead>ผู้ดำเนินการ / สถานพยาบาล</TableHead>
					<TableHead>กำหนดถัดไป / หมายเหตุ</TableHead>
					<TableHead className="w-10">
						<span className="sr-only">ดูรายละเอียด</span>
					</TableHead>
				</TableRow>
			</TableHeader>
			<TableBody>
				{paginatedHistory.map((record) => (
					<TableRow
						key={record.recordId}
						className="cursor-pointer"
						onClick={() => openRecordDetail(record.recordId)}
					>
						<TableCell className="align-top">
							<time
								dateTime={record.administeredDate}
								className="font-medium text-foreground tabular-nums"
							>
								{formatShortThaiDate(record.administeredDate)}
							</time>
						</TableCell>

						<TableCell className="max-w-sm align-top whitespace-normal">
							<div className="flex flex-col gap-2">
								<div className="flex flex-wrap items-center gap-2">
									<button
										type="button"
										onClick={(event) => {
											event.stopPropagation();
											openRecordDetail(record.recordId);
										}}
										className="rounded-xs text-left font-medium text-foreground underline-offset-4 hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
									>
										{record.itemName}
									</button>
									<GhostBadge>
										{formatCategoryLabel(record.category)}
									</GhostBadge>
									{record.vaccineCategory === "CORE" ? (
										<InfoBadge>วัคซีนหลัก</InfoBadge>
									) : null}
								</div>
								<p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
									{record.targetDiseases}
								</p>
							</div>
						</TableCell>

						<TableCell className="align-top">
							<div className="flex flex-col items-start gap-2">
								{record.verificationStatus === "VERIFIED_IN_CLINIC" ? (
									<SuccessBadge>
										<CheckCircle2 aria-hidden="true" />
										<span>ฉีด/ให้ในคลินิก</span>
									</SuccessBadge>
								) : record.verificationStatus === "DOCUMENT_VERIFIED" ? (
									<InfoBadge>
										<FileCheck2 aria-hidden="true" />
										<span>ยืนยันจากสมุดคลินิกอื่น</span>
									</InfoBadge>
								) : (
									<WarningBadge>
										<HelpCircle aria-hidden="true" />
										<span>เจ้าของแจ้ง (รอยืนยัน)</span>
									</WarningBadge>
								)}
								{record.lotNumber ? (
									<span className="font-mono text-sm text-muted-foreground tabular-nums">
										Lot: {record.lotNumber}
									</span>
								) : null}
								{record.dispensingNumber ? (
									<GhostBadge className="font-mono tabular-nums">
										<PackageCheck aria-hidden="true" />
										<span>{formatDispensedInventorySummary(record)}</span>
									</GhostBadge>
								) : null}
							</div>
						</TableCell>

						<TableCell className="max-w-52 align-top whitespace-normal">
							<div className="flex flex-col gap-2 text-sm">
								<span className="text-foreground">
									{record.responsibleVetName ??
										record.externalClinicName ??
										"เจ้าของแจ้งด้วยตนเอง"}
								</span>
								<span className="flex items-center gap-2 text-sm text-muted-foreground">
									<span>
										{record.source === "IN_CLINIC"
											? "คลินิกของเรา"
											: (record.externalVetName ?? "ไม่มีเอกสารอ้างอิง")}
									</span>
									{record.attachments.length > 0 ? (
										<span className="inline-flex items-center gap-2 text-primary">
											<Paperclip className="size-4" aria-hidden="true" />
											<span className="tabular-nums">
												{record.attachments.length}
											</span>
										</span>
									) : null}
								</span>
							</div>
						</TableCell>

						<TableCell className="align-top">
							<div className="flex flex-col items-start gap-2">
								{record.nextDueDate ? (
									<span className="text-sm text-muted-foreground">
										ครั้งถัดไป:{" "}
										<time
											dateTime={record.nextDueDate}
											className="font-medium text-foreground tabular-nums"
										>
											{formatShortThaiDate(record.nextDueDate)}
										</time>
									</span>
								) : (
									<span className="text-sm text-muted-foreground">—</span>
								)}
								{record.adverseReactionObserved ? (
									<NegativeBadge>
										<TriangleAlert aria-hidden="true" />
										<span>พบอาการข้างเคียง</span>
									</NegativeBadge>
								) : null}
							</div>
						</TableCell>

						<TableCell className="text-right align-top">
							<ChevronRight
								className="ml-auto size-4 text-muted-foreground"
								aria-hidden="true"
							/>
						</TableCell>
					</TableRow>
				))}
			</TableBody>
		</Table>
	);
}
