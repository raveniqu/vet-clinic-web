import { ExternalLink, FileSignature, Plus, ReceiptText } from "lucide-react";
import { EncounterCostEstimateCard } from "#/client/features/encounters/components/details/tab-surgery/encounter-cost-estimate-card";
import { EncounterTreatmentConsentCard } from "#/client/features/encounters/components/details/tab-surgery/encounter-treatment-consent-card";
import { EncounterCostEstimateItemProvider } from "#/client/features/encounters/contexts/encounter-cost-estimate-item.context";
import { EncounterTreatmentConsentItemProvider } from "#/client/features/encounters/contexts/encounter-treatment-consent-item.context";
import { useEncounterEstimateConsentSection } from "#/client/features/encounters/hooks/use-encounter-estimate-consent-section";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardDescription,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import {
	AppButtonLink,
	BUTTON_TRANSLUCENT_HOVER,
} from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyTitle,
} from "#/client/shared/shadcn/components/ui/empty";
import { ItemGroup } from "#/client/shared/shadcn/components/ui/item";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";

export function EncounterEstimateConsentSection() {
	const {
		estimates,
		treatmentConsents,
		canCreateEstimate,
		canCreateConsent,
		openEstimateSheet,
		openCreateConsent,
	} = useEncounterEstimateConsentSection();

	return (
		<AppCard>
			<AppCardHeader>
				<AppCardTitle className="flex items-center gap-2">
					<FileSignature className="size-4 text-primary" aria-hidden="true" />
					<span>ใบประเมินค่ารักษาและใบยินยอมการรักษา</span>
				</AppCardTitle>
				<AppCardDescription className="text-sm leading-relaxed">
					จัดทำใบประเมินค่ารักษาเบื้องต้นเพื่ออธิบายค่าใช้จ่ายกับเจ้าของสัตว์
					และบันทึกใบยินยอมลงนามก่อนเริ่มผ่าตัดหรือวางยาสลบ
				</AppCardDescription>
				<AppCardAction className="flex flex-wrap items-center gap-2">
					<AppButtonLink
						to="/estimates"
						size="sm"
						variant="ghost"
						className={BUTTON_TRANSLUCENT_HOVER}
					>
						<span>ดูรายการใบประเมินทั้งหมด</span>
						<ExternalLink data-icon="inline-end" aria-hidden="true" />
					</AppButtonLink>

					{canCreateEstimate ? (
						<Button
							type="button"
							size="sm"
							variant="outline"
							className={BUTTON_TRANSLUCENT_HOVER}
							onClick={openEstimateSheet}
						>
							<ReceiptText data-icon="inline-start" aria-hidden="true" />
							<span>สร้างใบประเมินค่ารักษา</span>
						</Button>
					) : null}

					{canCreateConsent ? (
						<Button type="button" size="sm" onClick={openCreateConsent}>
							<Plus data-icon="inline-start" aria-hidden="true" />
							<span>บันทึกใบยินยอมใหม่</span>
						</Button>
					) : null}
				</AppCardAction>
			</AppCardHeader>

			<AppCardContent className="flex flex-col gap-6">
				<div className="flex flex-col gap-3">
					<div className="flex items-center justify-between gap-2">
						<h3 className="text-sm font-semibold text-foreground">
							ใบประเมินค่ารักษาเบื้องต้น
						</h3>
						<span className="text-xs text-muted-foreground tabular-nums">
							{estimates.length} ฉบับ
						</span>
					</div>

					{estimates.length === 0 ? (
						<Empty className="py-4">
							<EmptyHeader>
								<EmptyTitle>ยังไม่มีใบประเมินค่ารักษาในเคสนี้</EmptyTitle>
								<EmptyDescription className="leading-relaxed">
									หากเป็นหัตถการที่มีค่าใช้จ่ายเฉพาะ
									สามารถสร้างใบประเมินช่วงราคาให้เจ้าของพิจารณาก่อนลงนามใบยินยอมได้
								</EmptyDescription>
							</EmptyHeader>
						</Empty>
					) : (
						<ItemGroup className="gap-3">
							{estimates.map((estimate) => (
								<EncounterCostEstimateItemProvider
									key={estimate.costEstimateId}
									estimate={estimate}
								>
									<EncounterCostEstimateCard />
								</EncounterCostEstimateItemProvider>
							))}
						</ItemGroup>
					)}
				</div>

				<Separator />

				<div className="flex flex-col gap-3">
					<div className="flex items-center justify-between gap-2">
						<h3 className="text-sm font-semibold text-foreground">
							ใบยินยอมการรักษาและวางยาสลบ
						</h3>
						<span className="text-xs text-muted-foreground tabular-nums">
							{treatmentConsents.length} ฉบับ
						</span>
					</div>

					{treatmentConsents.length === 0 ? (
						<Empty className="py-4">
							<EmptyHeader>
								<EmptyTitle>ยังไม่มีใบยินยอมการรักษาในเคสนี้</EmptyTitle>
								<EmptyDescription className="leading-relaxed">
									สำหรับการผ่าตัดศัลยกรรม หัตถการทันตกรรม การวางยาสลบทั่วไป
									หรือสัตว์เลี้ยงที่มีประวัติเสี่ยง จำเป็นต้องบันทึกใบยินยอมก่อนเริ่มทำหัตถการ
								</EmptyDescription>
							</EmptyHeader>
						</Empty>
					) : (
						<ItemGroup className="gap-3">
							{treatmentConsents.map((consent) => (
								<EncounterTreatmentConsentItemProvider
									key={consent.treatmentConsentId}
									consent={consent}
								>
									<EncounterTreatmentConsentCard />
								</EncounterTreatmentConsentItemProvider>
							))}
						</ItemGroup>
					)}
				</div>
			</AppCardContent>
		</AppCard>
	);
}
