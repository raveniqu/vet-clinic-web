import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { UpdateClinicBusinessHourInput } from "#/shared/schemas/core/core-inputs.schema";
import type {
	ClinicBusinessHourDto,
	ClinicScheduleConfigDto,
} from "#/shared/schemas/core/core-responses.schema";
import { coreKeys } from "../keys";
import { updateCoreClinicBusinessHour } from "../mocks/core.mock-store";

const WEEKDAY_THAI_NAMES: Readonly<Record<number, string>> = {
	1: "วันจันทร์",
	2: "วันอังคาร",
	3: "วันพุธ",
	4: "วันพฤหัสบดี",
	5: "วันศุกร์",
	6: "วันเสาร์",
	7: "วันอาทิตย์",
};

export function useUpdateClinicBusinessHourMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: UpdateClinicBusinessHourInput) =>
			updateCoreClinicBusinessHour(input),
		meta: {
			successToast: (data) => {
				const updated = data as ClinicBusinessHourDto;
				const dayName =
					WEEKDAY_THAI_NAMES[updated.dayOfWeek] ?? `วันที่ ${updated.dayOfWeek}`;
				return updated.isOpen
					? `บันทึกเวลาทำการ${dayName} (${updated.openTime}–${updated.closeTime} น.) แล้ว`
					: `ตั้งค่า${dayName}เป็นวันปิดทำการเรียบร้อยแล้ว`;
			},
		},
		onSuccess: async (updated) => {
			queryClient.setQueryData<ClinicScheduleConfigDto>(
				coreKeys.clinicScheduleConfig(),
				(prev) =>
					prev
						? {
								...prev,
								businessHours: prev.businessHours.map((item) =>
									item.businessHourId === updated.businessHourId
										? updated
										: item,
								),
							}
						: prev,
			);
			await queryClient.invalidateQueries({
				queryKey: coreKeys.clinicScheduleConfig(),
			});
		},
	});
}
