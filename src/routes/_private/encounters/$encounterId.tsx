import { createFileRoute } from "@tanstack/react-router";
import { AppUnderDevelopmentScreen } from "#/client/core/screens/app-under-development.screen";

export const Route = createFileRoute("/_private/encounters/$encounterId")({
	head: () => ({
		meta: [{ title: "ห้องตรวจ OPD (รายเคส) — Vet Care Clinic" }],
	}),
	staticData: {
		underDevelopment: {
			title: "หน้าตรวจรักษารายเคส (/encounters/$encounterId)",
			description:
				"เปิดเคสตรวจรักษา บันทึกสัญญาณชีพ S-O-A-P คำวินิจฉัย สั่งแล็บ สั่งจ่ายยา และลงนามปิดเคส (อยู่ระหว่างการพัฒนาในเฟสถัดไป)",
			domainLabel: "Domain 03 · ตรวจรักษาและเวชระเบียน",
			highlights: [
				"บันทึกสัญญาณชีพ (Vital Signs) น้ำหนักตัว และการประเมินประวัติแพ้ยา/โรคเรื้อรัง",
				"บันทึกเวชระเบียน S-O-A-P คำวินิจฉัยโรค (ICD-Vet) และสมุดวัคซีน/ป้องกันโรค",
				"สั่งตรวจทางห้องปฏิบัติการ (Lab) สั่งจ่ายยา (Rx) ออกเอกสารแพทย์ และลงนามปิดเคส",
			],
		},
	},
	component: AppUnderDevelopmentScreen,
});
