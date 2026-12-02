import { createFileRoute } from "@tanstack/react-router";
import { AppUnderDevelopmentScreen } from "#/client/core/screens/app-under-development.screen";

export const Route = createFileRoute("/_private/billing/invoices/")({
	staticData: {
		underDevelopment: {
			title: "ประวัติบิลและใบเสร็จ",
			description:
				"ค้นหาบิลย้อนหลัง พิมพ์ซ้ำใบเสร็จรับเงิน/ใบกำกับภาษีอย่างย่อ และออกใบกำกับภาษีเต็มรูป",
			domainLabel: "Domain 05 · คิดเงินและชำระเงิน",
			highlights: [
				"ค้นหาและตรวจสอบรายการใบแจ้งหนี้ (INV) และประวัติการรับชำระแยกตามช่องทาง",
				"ดูรายละเอียดราคาที่บันทึก Snapshot ณ เวลาออกบิลโดยไม่กระทบหากมีการปรับราคาภายหลัง",
				"พิมพ์ซ้ำใบเสร็จรับเงิน ใบกำกับภาษีอย่างย่อ หรือออกใบกำกับภาษีเต็มรูปจากข้อมูล Billing",
			],
		},
	},
	component: AppUnderDevelopmentScreen,
});
