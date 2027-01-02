import { useClinicServicesServicePricingTab } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-service-pricing-tab";
import { AppAlert } from "#/client/shared/components/app-alert";
import { ClinicServicesServicePricingTabCurrent } from "./clinic-services-service-pricing-tab-current";
import { ClinicServicesServicePricingTabForm } from "./clinic-services-service-pricing-tab-form";
import { ClinicServicesServicePricingTabHistory } from "./clinic-services-service-pricing-tab-history";

export function ClinicServicesServicePricingTab() {
	const { serviceStatus, activePrice, isRevisionFormOpen } =
		useClinicServicesServicePricingTab();

	return (
		<div className="flex flex-col gap-6">
			{serviceStatus === "DRAFT" && (
				<AppAlert
					alertType={activePrice ? "info" : "warning"}
					title={
						activePrice
							? "บริการนี้ยังอยู่ในสถานะฉบับร่าง"
							: "บริการฉบับร่าง — ยังไม่มีราคาที่ใช้งานอยู่"
					}
					description={
						activePrice
							? 'กำหนดราคาใช้งานอยู่เรียบร้อยแล้ว สามารถกดปุ่ม "เปิดใช้งานบริการ" ที่แถบด้านล่างเพื่อเผยแพร่ใช้งานในระบบนัดหมายได้ทันที'
							: "กำหนดราคาและบันทึกใช้งาน (หรือเปิดใช้งานราคาฉบับร่างในประวัติ) ให้เรียบร้อยก่อน จึงจะเปิดใช้งานบริการได้"
					}
				/>
			)}

			{serviceStatus === "SUSPENDED" && !activePrice && (
				<AppAlert
					alertType="warning"
					title="บริการระงับชั่วคราว — ยังไม่มีราคาที่ใช้งานอยู่"
					description="กำหนดราคาใช้งานอยู่ (หรือเปิดใช้งานราคาในประวัติ) ให้เรียบร้อยก่อน จึงจะกลับมาเปิดใช้งานบริการได้"
				/>
			)}

			<ClinicServicesServicePricingTabCurrent />

			{isRevisionFormOpen && <ClinicServicesServicePricingTabForm />}

			<ClinicServicesServicePricingTabHistory />
		</div>
	);
}
