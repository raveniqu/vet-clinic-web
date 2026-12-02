import { createFileRoute } from "@tanstack/react-router";
import { AppUnderDevelopmentScreen } from "#/client/core/screens/app-under-development.screen";

export const Route = createFileRoute("/_private/reports/")({
	staticData: {
		underDevelopment: {
			title: "รายงานและสถิติ",
			description:
				"รวมรายงานรายได้และช่องทางชำระเงิน มูลค่าคลังเวชภัณฑ์ และสถิตินัดหมาย/คิวรับบริการ",
			domainLabel: "Domain 02, 04, 05 · รายงานภาพรวม",
			highlights: [
				"รายงานรายได้รายวัน/รายเดือน แยกตามค่าบริการ แล็บ ผ่าตัด ค่ายา สินค้า OTC และช่องทางรับเงิน",
				"รายงานมูลค่าสต็อกคงเหลือ รายการยาใกล้หมดอายุ ยาถึงจุดสั่งซื้อ และยอดจัดซื้อรายเดือน",
				"สถิติจำนวนนัดหมาย สัดส่วน Walk-in อัตราไม่มาตามนัด (No-Show) และระยะเวลารอคอยเฉลี่ย",
			],
		},
	},
	component: AppUnderDevelopmentScreen,
});
