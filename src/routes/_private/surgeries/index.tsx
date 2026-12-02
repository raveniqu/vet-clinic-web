import { createFileRoute } from "@tanstack/react-router";
import { AppUnderDevelopmentScreen } from "#/client/core/screens/app-under-development.screen";

export const Route = createFileRoute("/_private/surgeries/")({
	staticData: {
		underDevelopment: {
			title: "ผ่าตัดและพักฟื้น",
			description:
				"จัดการใบยินยอมผ่าตัด บันทึกหัตถการและยาสลบ รวมถึงเฝ้าระวังพักฟื้นระหว่างวัน",
			domainLabel: "Domain 03 · ตรวจรักษาและเวชระเบียน",
			highlights: [
				"บันทึกใบยินยอมรักษาและวางยาสลบ (Treatment Consent) เชื่อมกับใบประเมินค่าใช้จ่าย",
				"บันทึกขั้นตอนผ่าตัด หัตถการทันตกรรม และชนิด/ขนาดยาสลบที่ใช้ในเคส",
				"ติดตามสัญญาณชีพช่วงก่อน ระหว่าง และหลังผ่าตัดระหว่างวันจนจำหน่ายกลับบ้านหรือส่งต่อ",
			],
		},
	},
	component: AppUnderDevelopmentScreen,
});
