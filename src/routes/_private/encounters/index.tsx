import { createFileRoute } from "@tanstack/react-router";
import { AppUnderDevelopmentScreen } from "#/client/core/screens/app-under-development.screen";

export const Route = createFileRoute("/_private/encounters/")({
	staticData: {
		underDevelopment: {
			title: "ห้องตรวจ OPD",
			description:
				"เปิดเคสตรวจรักษา บันทึกสัญญาณชีพ SOAP วินิจฉัย สั่งยา และจัดการสมุดวัคซีน/แพ้ยา (SSOT)",
			domainLabel: "Domain 03 · ตรวจรักษาและเวชระเบียน",
			highlights: [
				"เปิดเคสตรวจจากคิวหรือเคสฉุกเฉิน พร้อมบันทึกน้ำหนักและสัญญาณชีพแรกรับ",
				"บันทึกเวชระเบียน S-O-A-P คำวินิจฉัย ยืนยันประวัติแพ้ยา โรคเรื้อรัง และสมุดวัคซีน",
				"สั่งตรวจแล็บ สั่งจ่ายยา (Rx) ออกเอกสารแพทย์ และลงนามปิดเคสพร้อม Amendment",
			],
		},
	},
	component: AppUnderDevelopmentScreen,
});
