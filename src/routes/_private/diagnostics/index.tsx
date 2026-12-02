import { createFileRoute } from "@tanstack/react-router";
import { AppUnderDevelopmentScreen } from "#/client/core/screens/app-under-development.screen";

export const Route = createFileRoute("/_private/diagnostics/")({
	staticData: {
		underDevelopment: {
			title: "แล็บและภาพวินิจฉัย",
			description:
				"จัดการคำสั่งตรวจเลือด ปัสสาวะ เอกซเรย์ อัลตราซาวนด์ และรับรองผลการตรวจ",
			domainLabel: "Domain 03 · ตรวจรักษาและเวชระเบียน",
			highlights: [
				"ติดตามคิวคำสั่งตรวจตั้งแต่เก็บสิ่งส่งตรวจ ตรวจในคลินิก หรือส่งห้องปฏิบัติการภายนอก",
				"บันทึกค่าผลตรวจพร้อมธงค่าผิดปกติ และแนบไฟล์ผลแล็บหรือภาพถ่าย X-ray/อัลตราซาวนด์",
				"ส่งต่อผลตรวจที่บันทึกครบให้สัตวแพทย์ตรวจสอบและกดรับรองผลเข้าสู่เคสรักษา",
			],
		},
	},
	component: AppUnderDevelopmentScreen,
});
