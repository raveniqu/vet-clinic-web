import {
	ArrowUpRight,
	BookOpenText,
	Info,
	LayoutGrid,
	Pill,
	ShieldCheck,
	Stethoscope,
	Syringe,
} from "lucide-react";
import { usePetVaccineBookContext } from "#/client/features/pets/contexts/pet-vaccine-book.context";
import { usePetVaccineActions } from "#/client/features/pets/hooks/use-pet-vaccine-actions";
import { AppAlert } from "#/client/shared/components/app-alert";
import { AppCard, AppCardContent } from "#/client/shared/components/app-card";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { AppToggleGroupItem } from "#/client/shared/components/app-toggle-group";
import type { PreventiveCategoryFilter } from "#/client/shared/helpers/clinical-vaccine-display.helper";
import { formatLongThaiDate } from "#/client/shared/helpers/clinical-vaccine-display.helper";
import {
	Alert,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/client/shared/shadcn/components/ui/empty";
import { ToggleGroup } from "#/client/shared/shadcn/components/ui/toggle-group";
import { PetVaccineDetailSheet } from "./pet-vaccine-detail-sheet";
import { PetVaccineHistoryCard } from "./pet-vaccine-history-card";
import { PetVaccinePlansCard } from "./pet-vaccine-plans-card";

const CATEGORY_ICONS = {
	ALL: LayoutGrid,
	VACCINE: Syringe,
	DEWORMING: Pill,
	PARASITE_CONTROL: ShieldCheck,
} as const;

export function PetVaccineBook() {
	const {
		isDeceased,
		isCompletelyEmpty,
		safetyAlerts,
		activeCategory,
		categoryOptions,
		setActiveCategory,
	} = usePetVaccineBookContext();
	const { onOpenMedicalRecord } = usePetVaccineActions();

	return (
		<div className="flex flex-col gap-6 pt-4">
			{isDeceased ? (
				<Alert className="gap-2 has-[>svg]:gap-x-4">
					<Info aria-hidden="true" />
					<AlertTitle>สัตว์เลี้ยงอยู่ในสถานะเสียชีวิต</AlertTitle>
					<AlertDescription className="leading-relaxed">
						ระบบระงับการสร้างนัดหมายฉีดวัคซีนและโปรแกรมป้องกันโรคใหม่โดยอัตโนมัติ
						แต่ยังคงเก็บรักษาประวัติการรับบริการทั้งหมดไว้สำหรับการตรวจสอบย้อนหลัง
					</AlertDescription>
				</Alert>
			) : null}

			{safetyAlerts.map((alert) => (
				<AppAlert
					key={alert.alertId}
					alertType="negative"
					title={
						alert.type === "VACCINE_ALLERGY"
							? "ประวัติแพ้วัคซีน"
							: "ข้อควรระวัง: เคยพบอาการไม่พึงประสงค์หลังรับวัคซีน"
					}
					description={
						<div className="flex flex-col items-start gap-1">
							<span className="font-medium text-destructive">
								{alert.vaccineName}
							</span>
							<span>{alert.reactionSummary}</span>
							<span className="text-sm opacity-80">
								บันทึกเมื่อ{" "}
								<time dateTime={alert.recordedDate} className="tabular-nums">
									{formatLongThaiDate(alert.recordedDate)}
								</time>
								{" · "}
								{alert.verificationStatus === "CONFIRMED"
									? "ยืนยันโดยสัตวแพทย์"
									: "ข้อมูลเบื้องต้น"}
							</span>
						</div>
					}
				/>
			))}

			{isCompletelyEmpty ? (
				<AppCard>
					<AppCardContent>
						<Empty className="py-12">
							<EmptyHeader>
								<EmptyMedia variant="icon">
									<BookOpenText aria-hidden="true" />
								</EmptyMedia>
								<EmptyTitle>ยังไม่มีข้อมูลสมุดวัคซีนและการป้องกันโรค</EmptyTitle>
								<EmptyDescription className="max-w-md leading-relaxed">
									ประวัติวัคซีน โปรแกรมถ่ายพยาธิ
									และการป้องกันเห็บหมัด/พยาธิหนอนหัวใจจะแสดงที่นี่แบบอัตโนมัติเมื่อมีการบันทึกในระบบเวชระเบียน
								</EmptyDescription>
							</EmptyHeader>
							<EmptyContent>
								<Button
									type="button"
									variant="outline"
									size="sm"
									className={BUTTON_TRANSLUCENT_HOVER}
									onClick={onOpenMedicalRecord}
								>
									<Stethoscope data-icon="inline-start" aria-hidden="true" />
									<span>ไปบันทึกข้อมูลในเวชระเบียน</span>
									<ArrowUpRight data-icon="inline-end" aria-hidden="true" />
								</Button>
							</EmptyContent>
						</Empty>
					</AppCardContent>
				</AppCard>
			) : (
				<>
					<div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
						<ToggleGroup
							variant="outline"
							size="sm"
							spacing={2}
							value={[activeCategory]}
							onValueChange={(values) => {
								const next = values[0];
								if (next) {
									setActiveCategory(next as PreventiveCategoryFilter);
								}
							}}
							aria-label="กรองสมุดวัคซีนตามหมวดหมู่"
							className="flex w-full flex-wrap gap-2 md:w-fit"
						>
							{categoryOptions.map((option) => {
								const Icon = CATEGORY_ICONS[option.value];
								return (
									<AppToggleGroupItem key={option.value} value={option.value}>
										<Icon aria-hidden="true" />
										<span>{option.label}</span>
										<span className="tabular-nums opacity-75">
											({option.count})
										</span>
									</AppToggleGroupItem>
								);
							})}
						</ToggleGroup>

						<Button
							type="button"
							variant="link"
							size="sm"
							onClick={onOpenMedicalRecord}
						>
							<Stethoscope data-icon="inline-start" aria-hidden="true" />
							<span>ไปหน้าเวชระเบียน</span>
							<ArrowUpRight data-icon="inline-end" aria-hidden="true" />
						</Button>
					</div>

					<PetVaccinePlansCard />
					<PetVaccineHistoryCard />
					<PetVaccineDetailSheet />
				</>
			)}
		</div>
	);
}
