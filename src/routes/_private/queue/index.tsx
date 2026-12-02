import { createFileRoute } from "@tanstack/react-router";
import { AppUnderDevelopmentScreen } from "#/client/core/screens/app-under-development.screen";

export const Route = createFileRoute("/_private/queue/")({
	staticData: {
		underDevelopment: {
			title: "คิวตรวจวันนี้",
			description:
				"รับลงทะเบียนลูกค้ามาโดยไม่นัด (Walk-in) เช็คอินผู้มาตามนัด และจัดลำดับคิวตรวจรายวัน",
			domainLabel: "Domain 02 · นัดหมายและคิว",
			highlights: [
				"ออกเลขคิวรายวัน (Q-NNN) ทั้งกรณีมีนัดหมายและมาโดยไม่นัด (Walk-in)",
				"ตั้งระดับความเร่งด่วน ปกติ / เร่งด่วน / ฉุกเฉิน เพื่อให้เคสวิกฤตเข้าตรวจทันที",
				"เรียกคิว พักคิว ข้ามคิว และส่งต่อเข้าเปิดเวชระเบียนในห้องตรวจ OPD",
			],
		},
	},
	component: AppUnderDevelopmentScreen,
});
