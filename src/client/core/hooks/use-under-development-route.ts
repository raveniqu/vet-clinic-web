import { useLocation, useMatches } from "@tanstack/react-router";
import { useMemo } from "react";
import type { UnderDevelopmentRouteMeta } from "../models/under-development-route.model";

const FALLBACK_ROUTE_META: UnderDevelopmentRouteMeta = {
	title: "โมดูลกำลังพัฒนา",
	description: "ฟีเจอร์และหน้าจอสำหรับส่วนงานนี้อยู่ระหว่างการออกแบบและพัฒนา",
	domainLabel: "กำลังพัฒนา",
	highlights: [
		"ออกแบบขั้นตอนการทำงานให้สอดคล้องกับหน้างานคลินิกสัตวแพทย์เดี่ยว 1 สาขา",
		"เชื่อมโยงข้อมูลข้ามโดเมนอย่างปลอดภัยภายใต้สถาปัตยกรรม Clean Architecture",
	],
};

export function useUnderDevelopmentRoute() {
	const matches = useMatches();
	const location = useLocation();

	const meta = useMemo(() => {
		for (let i = matches.length - 1; i >= 0; i--) {
			const candidate = matches[i]?.staticData.underDevelopment;
			if (candidate) return candidate;
		}
		return FALLBACK_ROUTE_META;
	}, [matches]);

	const isHomeRoute = location.pathname === "/";

	return {
		meta,
		isHomeRoute,
	};
}
