import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateClinicBusinessHoursFn } from "#/server-functions/core/update-clinic-business-hours.fn";
import type { UpdateClinicBusinessHoursInput } from "#/shared/schemas/core/core-inputs.schema";
import { updateClinicBusinessHoursInputSchema } from "#/shared/schemas/core/core-inputs.schema";
import type { ClinicBusinessHourDto } from "#/shared/schemas/core/core-responses.schema";
import { coreKeys } from "../keys";

const WEEKDAY_THAI_NAMES: Readonly<Record<number, string>> = {
	1: "วันจันทร์",
	2: "วันอังคาร",
	3: "วันพุธ",
	4: "วันพฤหัสบดี",
	5: "วันศุกร์",
	6: "วันเสาร์",
	7: "วันอาทิตย์",
};

export function useUpdateClinicBusinessHoursMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: UpdateClinicBusinessHoursInput) =>
			updateClinicBusinessHoursFn({ data: input }),
		meta: {
			successToast: (_data, variables) => {
				const parsed =
					updateClinicBusinessHoursInputSchema.safeParse(variables);
				if (!parsed.success) {
					return "บันทึกเวลาทำการคลินิกเรียบร้อยแล้ว";
				}

				const items = parsed.data.businessHours;
				if (items.length > 1) {
					return `บันทึกเวลาทำการ ${items.length} วันเรียบร้อยแล้ว`;
				}

				const item = items[0];
				const cached = queryClient.getQueryData<
					readonly ClinicBusinessHourDto[]
				>(coreKeys.clinicBusinessHours());
				const matched = cached?.find(
					(row) => row.businessHourId === item.businessHourId,
				);
				const dayName = matched
					? (WEEKDAY_THAI_NAMES[matched.dayOfWeek] ??
						`วันที่ ${matched.dayOfWeek}`)
					: "ทำการ";

				return item.isOpen
					? `บันทึกเวลาทำการ${dayName} (${item.openTime}–${item.closeTime} น.) แล้ว`
					: `ตั้งค่า${dayName}เป็นวันปิดทำการเรียบร้อยแล้ว`;
			},
		},
		onSuccess: async () => {
			await queryClient.invalidateQueries({
				queryKey: coreKeys.clinicBusinessHours(),
			});
		},
	});
}
