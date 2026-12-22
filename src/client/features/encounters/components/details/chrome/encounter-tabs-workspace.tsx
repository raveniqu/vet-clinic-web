import {
	CalendarClock,
	ExternalLink,
	FlaskConical,
	Lock,
	Pill,
	Scissors,
	ShieldAlert,
	Stethoscope,
} from "lucide-react";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardContent,
	AppCardDescription,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import {
	AppButtonLink,
	BUTTON_TRANSLUCENT_HOVER,
} from "#/client/shared/components/app-link";
import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from "#/client/shared/shadcn/components/ui/tabs";
import type { EncounterDetailTabDto } from "#/shared/schemas/encounters/encounter-enums.schema";
import { useEncounterDetailContext } from "../../../contexts/encounter-detail.context";
import { ENCOUNTER_DETAIL_TAB_DEFINITIONS } from "../../../helpers/encounter-detail-labels.helper";

export function EncounterTabsWorkspace() {
	const { merged, activeTab, setActiveTab, permissions } =
		useEncounterDetailContext();
	const { encounter, tabCounts, dischargeInstructions } = merged.detail;
	const isTerminal =
		encounter.encounterStatus === "CLOSED" ||
		encounter.encounterStatus === "CANCELLED";

	return (
		<Tabs
			value={activeTab}
			onValueChange={(nextValue) =>
				setActiveTab(nextValue as EncounterDetailTabDto)
			}
			className="col-span-full flex flex-col gap-4"
		>
			{isTerminal ? (
				<AppAlert
					alertType="info"
					title={
						encounter.encounterStatus === "CLOSED"
							? "เคสตรวจรักษานี้ลงนามปิดเคสแล้ว (โหมดอ่านอย่างเดียว)"
							: "เคสตรวจรักษานี้ถูกยกเลิกแล้ว"
					}
					description={
						encounter.encounterStatus === "CLOSED"
							? "บันทึกการตรวจรักษาเดิมถูกล็อกความถูกต้องตามมาตรฐานเวชระเบียน หากต้องการแก้ไขให้ใช้บันทึกแก้ไขเพิ่มเติม (Amendments) ในแท็บเอกสาร"
							: `เหตุผลที่ยกเลิก: ${encounter.cancellationReason ?? "ไม่ระบุ"}`
					}
				/>
			) : null}

			{!permissions.canCloseEncounter && permissions.canViewEncounterDetail ? (
				<AppAlert
					alertType="ghost"
					title="มุมมองผู้ช่วยสัตวแพทย์ (Scoped Clinical Workspace)"
					description="คุณสามารถช่วยบันทึกข้อมูลแรกรับ สัญญาณชีพ และติดตามผลตรวจได้ ส่วนการเปลี่ยนสถานะเคส ยืนยันความปลอดภัย และลงนามปิดเคสสงวนสิทธิ์เฉพาะสัตวแพทย์"
				/>
			) : null}

			<TabsList
				variant="line"
				className="w-full gap-2 overflow-x-auto **:after:bg-primary **:aria-selected:text-primary"
			>
				{ENCOUNTER_DETAIL_TAB_DEFINITIONS.map((tab) => {
					const safetyTotal =
						tabCounts.safetyRiskCount + tabCounts.dueVaccineCount;
					return (
						<TabsTrigger
							key={tab.id}
							value={tab.id}
							className="flex shrink-0 items-center gap-2"
						>
							<span>{tab.label}</span>
							{tab.id === "safety-vaccines" && safetyTotal > 0 ? (
								tabCounts.safetyRiskCount > 0 ? (
									<NegativeBadge className="pr-0.5 pl-1.5 tabular-nums">
										{safetyTotal}
									</NegativeBadge>
								) : (
									<WarningBadge className="pr-0.5 pl-1.5 tabular-nums">
										{safetyTotal}
									</WarningBadge>
								)
							) : null}
							{tab.id === "medications" &&
							tabCounts.activeMedicationCount > 0 ? (
								<InfoBadge className="pr-0.5 pl-1.5 tabular-nums">
									{tabCounts.activeMedicationCount}
								</InfoBadge>
							) : null}
							{tab.id === "diagnostics" &&
							tabCounts.pendingDiagnosticCount +
								tabCounts.criticalDiagnosticCount >
								0 ? (
								tabCounts.criticalDiagnosticCount > 0 ? (
									<NegativeBadge className="pr-0.5 pl-1.5 tabular-nums">
										{tabCounts.pendingDiagnosticCount}
									</NegativeBadge>
								) : (
									<WarningBadge className="pr-0.5 pl-1.5 tabular-nums">
										{tabCounts.pendingDiagnosticCount}
									</WarningBadge>
								)
							) : null}
							{tab.id === "surgery" && tabCounts.activeSurgeryCount > 0 ? (
								<WarningBadge className="pr-0.5 pl-1.5 tabular-nums">
									{tabCounts.activeSurgeryCount}
								</WarningBadge>
							) : null}
							{tab.id === "documents-amendments" &&
							tabCounts.documentCount + tabCounts.amendmentCount > 0 ? (
								<GhostBadge className="pr-0.5 pl-1.5 tabular-nums">
									{tabCounts.documentCount + tabCounts.amendmentCount}
								</GhostBadge>
							) : null}
						</TabsTrigger>
					);
				})}
			</TabsList>

			<TabsContent value="clinical">
				<AppCard>
					<AppCardHeader>
						<AppCardTitle className="flex items-center gap-2">
							<Stethoscope className="size-4 text-primary" aria-hidden="true" />
							<span>ตรวจรักษา Vitals &amp; SOAP Note</span>
						</AppCardTitle>
						<AppCardDescription className="text-sm leading-relaxed">
							โครงสร้าง Persistent Chrome พร้อมใช้งานแล้ว — ฟอร์มซักประวัติแรกรับ
							(Two-Stage Intake), ตาราง Vitals &amp; ปัญหา, บันทึก SOAP,
							และการลงรหัสวินิจฉัยโรคจะถูกประกอบลงในแท็บนี้ในเฟสถัดไป
						</AppCardDescription>
					</AppCardHeader>
					<AppCardContent className="flex flex-col gap-3 text-sm leading-relaxed">
						<p className="text-muted-foreground">
							อาการสำคัญปัจจุบัน:{" "}
							<span className="font-medium text-foreground">
								{encounter.chiefComplaint ?? "ยังไม่ระบุ"}
							</span>
						</p>
						{dischargeInstructions ? (
							<p className="text-muted-foreground">
								คำแนะนำกลับบ้านล่าสุด:{" "}
								<span className="font-medium text-foreground">
									{dischargeInstructions}
								</span>
							</p>
						) : null}
					</AppCardContent>
				</AppCard>
			</TabsContent>

			<TabsContent value="safety-vaccines">
				<AppCard>
					<AppCardHeader>
						<AppCardTitle className="flex items-center gap-2">
							<ShieldAlert className="size-4 text-primary" aria-hidden="true" />
							<span>ความปลอดภัย แพ้ยา โรคประจำตัว &amp; สมุดวัคซีน</span>
						</AppCardTitle>
						<AppCardDescription className="text-sm leading-relaxed">
							ซิงค์ข้อมูลสดกับคลังเวชระเบียนของ {encounter.petName} (
							{encounter.petCode}) เพื่อจัดการประวัติแพ้ยา โรคประจำตัว
							และฉีดวัคซีน/ถ่ายพยาธิขณะตรวจ
						</AppCardDescription>
					</AppCardHeader>
					<AppCardContent className="flex flex-wrap items-center gap-3 text-sm">
						<GhostBadge className="tabular-nums">
							รายการความเสี่ยง/โรคประจำตัว: {tabCounts.safetyRiskCount}
						</GhostBadge>
						<GhostBadge className="tabular-nums">
							แผนวัคซีนที่ครบกำหนด/เกินกำหนด: {tabCounts.dueVaccineCount}
						</GhostBadge>
						{merged.canNavigatePetProfile ? (
							<AppButtonLink
								to="/pets/$petId"
								params={{ petId: String(encounter.petId) }}
								size="sm"
								variant="outline"
							>
								<span>เปิดเวชระเบียนสัตว์เลี้ยง</span>
								<ExternalLink aria-hidden="true" />
							</AppButtonLink>
						) : null}
					</AppCardContent>
				</AppCard>
			</TabsContent>

			<TabsContent value="medications">
				<AppCard>
					<AppCardHeader>
						<AppCardTitle className="flex items-center gap-2">
							<Pill className="size-4 text-primary" aria-hidden="true" />
							<span>สั่งยา &amp; เวชภัณฑ์ (CPOE)</span>
						</AppCardTitle>
						<AppCardDescription className="text-sm leading-relaxed">
							แพทย์เป็นผู้สั่งรายการยาและคำนวณขนาดยาตามน้ำหนักตัวล่าสุด การจัดยาตาม Lot/FEFO
							จะแยกไปทำงานที่ห้องจ่ายยาเพื่อความปลอดภัยของบทบาทหน้าที่
						</AppCardDescription>
					</AppCardHeader>
					<AppCardContent className="flex flex-wrap items-center gap-3">
						<AppButtonLink
							to="/dispensing"
							size="sm"
							variant="ghost"
							className={BUTTON_TRANSLUCENT_HOVER}
						>
							<span>ไปยังคิวจ่ายยา (Dispensing)</span>
							<ExternalLink aria-hidden="true" />
						</AppButtonLink>
						<AppButtonLink
							to="/estimates"
							size="sm"
							variant="ghost"
							className={BUTTON_TRANSLUCENT_HOVER}
						>
							<span>ไปยังใบประเมินค่าใช้จ่าย</span>
							<ExternalLink aria-hidden="true" />
						</AppButtonLink>
					</AppCardContent>
				</AppCard>
			</TabsContent>

			<TabsContent value="diagnostics">
				<AppCard>
					<AppCardHeader>
						<AppCardTitle className="flex items-center gap-2">
							<FlaskConical
								className="size-4 text-primary"
								aria-hidden="true"
							/>
							<span>คำสั่งตรวจทางห้องปฏิบัติการ &amp; ภาพวินิจฉัย</span>
						</AppCardTitle>
						<AppCardDescription className="text-sm leading-relaxed">
							ติดตามผลแล็บและผลภาพเอกซเรย์/อัลตราซาวด์ที่แนบมากับเคสนี้ พร้อมแจ้งเตือนค่าวิกฤต
						</AppCardDescription>
					</AppCardHeader>
					<AppCardContent className="flex flex-wrap items-center gap-3">
						<AppButtonLink
							to="/diagnostics"
							size="sm"
							variant="ghost"
							className={BUTTON_TRANSLUCENT_HOVER}
						>
							<span>เปิดคิวตรวจแล็บ &amp; รังสีวินิจฉัย</span>
							<ExternalLink aria-hidden="true" />
						</AppButtonLink>
					</AppCardContent>
				</AppCard>
			</TabsContent>

			<TabsContent value="surgery">
				<AppCard>
					<AppCardHeader>
						<AppCardTitle className="flex items-center gap-2">
							<Scissors className="size-4 text-primary" aria-hidden="true" />
							<span>ผ่าตัด วิสัญญี &amp; หัตถการ</span>
						</AppCardTitle>
						<AppCardDescription className="text-sm leading-relaxed">
							เชื่อมโยงบันทึกการผ่าตัด สัญญาณชีพระหว่างวางยาสลบ
							และการประเมินก่อนผ่าตัดสำหรับเคสนี้
						</AppCardDescription>
					</AppCardHeader>
					<AppCardContent className="flex flex-wrap items-center gap-3">
						<AppButtonLink
							to="/surgeries"
							size="sm"
							variant="ghost"
							className={BUTTON_TRANSLUCENT_HOVER}
						>
							<span>เปิดตารางห้องผ่าตัด</span>
							<ExternalLink aria-hidden="true" />
						</AppButtonLink>
					</AppCardContent>
				</AppCard>
			</TabsContent>

			<TabsContent value="documents-amendments">
				<AppCard>
					<AppCardHeader>
						<AppCardTitle className="flex items-center gap-2">
							{isTerminal ? (
								<Lock className="size-4 text-primary" aria-hidden="true" />
							) : (
								<CalendarClock
									className="size-4 text-primary"
									aria-hidden="true"
								/>
							)}
							<span>
								เอกสารทางการแพทย์ นัดติดตามอาการ &amp; บันทึกแก้ไข (Amendments)
							</span>
						</AppCardTitle>
						<AppCardDescription className="text-sm leading-relaxed">
							จัดการใบรับรองแพทย์ คำแนะนำกลับบ้าน แผนติดตามอาการ
							และการแก้ไขเวชระเบียนแบบโปร่งใสหลังปิดเคส
						</AppCardDescription>
					</AppCardHeader>
					<AppCardContent className="flex flex-wrap items-center gap-3">
						<GhostBadge className="tabular-nums">
							เอกสารทั้งหมดในเคสนี้: {tabCounts.documentCount} ฉบับ
						</GhostBadge>
						<AppButtonLink
							to="/appointments"
							size="sm"
							variant="ghost"
							className={BUTTON_TRANSLUCENT_HOVER}
						>
							<span>เปิดตารางนัดหมาย &amp; คิว</span>
							<ExternalLink aria-hidden="true" />
						</AppButtonLink>
					</AppCardContent>
				</AppCard>
			</TabsContent>
		</Tabs>
	);
}
