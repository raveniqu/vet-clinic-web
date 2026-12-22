import { ArrowRight, ShieldAlert } from "lucide-react";
import { useEncounterInitialHistoryCard } from "#/client/features/encounters/hooks/use-encounter-initial-history-card";
import { WarningBadge } from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardDescription,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";

export function EncounterInitialHistoryCard() {
	const {
		shouldRender,
		petName,
		initialAllergyHistory,
		initialMedicalHistory,
		needsAllergyReview,
		needsConditionReview,
		goToSafetyTab,
	} = useEncounterInitialHistoryCard();

	if (!shouldRender) {
		return null;
	}

	return (
		<AppCard>
			<AppCardHeader>
				<AppCardTitle>
					<ShieldAlert className="size-4 text-warning" aria-hidden="true" />
					<span>ข้อมูลสุขภาพเบื้องต้นจากฟอร์มรับเข้า</span>
				</AppCardTitle>
				<AppCardDescription className="leading-relaxed">
					ข้อมูลที่เจ้าของแจ้งไว้ตอนลงทะเบียน {petName} สำหรับอ้างอิงระหว่างตรวจ
					(รอสัตวแพทย์คัดกรองและยืนยันเข้าเวชระเบียนถาวร)
				</AppCardDescription>
				<AppCardAction>
					<WarningBadge>รอการยืนยัน</WarningBadge>
				</AppCardAction>
			</AppCardHeader>

			<AppCardContent className="flex flex-col gap-3">
				<ItemGroup className="gap-2">
					{initialAllergyHistory ? (
						<Item variant="muted" size="xs" className="gap-2 p-3">
							<ItemContent className="gap-1">
								<ItemTitle className="flex flex-wrap items-center gap-2 p-px text-sm">
									<span>ประวัติแพ้ยาและอาหารที่เจ้าของแจ้ง</span>
									{needsAllergyReview ? (
										<WarningBadge>ยังไม่ประเมินการแพ้</WarningBadge>
									) : null}
								</ItemTitle>
								<ItemDescription className="text-sm leading-relaxed text-foreground">
									{initialAllergyHistory}
								</ItemDescription>
							</ItemContent>
						</Item>
					) : null}

					{initialMedicalHistory ? (
						<Item variant="muted" size="xs" className="gap-2 p-3">
							<ItemContent className="gap-1">
								<ItemTitle className="flex flex-wrap items-center gap-2 p-px text-sm">
									<span>โรคประจำตัวและอาการเรื้อรังที่เจ้าของแจ้ง</span>
									{needsConditionReview ? (
										<WarningBadge>ยังไม่ประเมินโรคประจำตัว</WarningBadge>
									) : null}
								</ItemTitle>
								<ItemDescription className="text-sm leading-relaxed text-foreground">
									{initialMedicalHistory}
								</ItemDescription>
							</ItemContent>
						</Item>
					) : null}
				</ItemGroup>

				<div className="flex justify-end">
					<Button
						type="button"
						variant="ghost"
						size="sm"
						className={BUTTON_TRANSLUCENT_HOVER}
						onClick={goToSafetyTab}
					>
						<span>ตรวจสอบและยืนยันในแท็บความปลอดภัย</span>
						<ArrowRight aria-hidden="true" />
					</Button>
				</div>
			</AppCardContent>
		</AppCard>
	);
}
