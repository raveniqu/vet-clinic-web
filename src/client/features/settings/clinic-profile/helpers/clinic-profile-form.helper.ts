import { CLINIC_DEFAULT_VAT_RATE } from "#/shared/schemas/core/core-enums.schema";
import type { UpdateClinicProfileInput } from "#/shared/schemas/core/core-inputs.schema";
import type { ClinicProfileDto } from "#/shared/schemas/core/core-responses.schema";
import type { ClinicProfileFormValues } from "../models/clinic-profile-form.model";

export const CLINIC_PROFILE_VIEW_INPUT_CLASSNAME =
	"disabled:opacity-85 disabled:bg-muted/40 disabled:shadow-none disabled:cursor-default";

export const CLINIC_PROFILE_FIELD_ELEMENT_IDS: Readonly<
	Record<keyof ClinicProfileFormValues, string>
> = {
	clinicName: "clinic-name",
	licenseNumber: "clinic-license-number",
	taxId: "clinic-tax-id",
	isVatRegistered: "clinic-vat-status-group",
	defaultVatRate: "clinic-default-vat-rate",
	phoneNumber: "clinic-phone-number",
	lineOaId: "clinic-line-oa-id",
	addressLine: "clinic-address-line",
	subdistrict: "clinic-subdistrict",
	district: "clinic-district",
	province: "clinic-province",
	postalCode: "clinic-postal-code",
};

const FIELD_ORDER: readonly (keyof ClinicProfileFormValues)[] = [
	"clinicName",
	"licenseNumber",
	"taxId",
	"isVatRegistered",
	"defaultVatRate",
	"phoneNumber",
	"lineOaId",
	"addressLine",
	"subdistrict",
	"district",
	"province",
	"postalCode",
];

function normalizeOptionalField(value: string): string | null {
	const trimmed = value.trim();
	return trimmed.length > 0 ? trimmed : null;
}

export function sanitizeVatRateInput(rawValue: string): string {
	const stripped = rawValue.replace(/[^0-9.]/g, "");
	const dotIndex = stripped.indexOf(".");
	if (dotIndex === -1) {
		return stripped;
	}
	const integerPart = stripped.slice(0, dotIndex);
	const decimalPart = stripped
		.slice(dotIndex + 1)
		.replace(/\./g, "")
		.slice(0, 2);
	return `${integerPart}.${decimalPart}`;
}

export function mapClinicProfileDtoToFormValues(
	dto: ClinicProfileDto,
): ClinicProfileFormValues {
	return {
		clinicName: dto.clinicName,
		licenseNumber: dto.licenseNumber ?? "",
		taxId: dto.taxId ?? "",
		isVatRegistered: dto.isVatRegistered,
		defaultVatRate: dto.defaultVatRate.toFixed(2),
		phoneNumber: dto.phoneNumber ?? "",
		lineOaId: dto.lineOaId ?? "",
		addressLine: dto.addressLine ?? "",
		subdistrict: dto.subdistrict ?? "",
		district: dto.district ?? "",
		province: dto.province ?? "",
		postalCode: dto.postalCode ?? "",
	};
}

export function mapFormValuesToUpdateClinicProfileInput(
	values: ClinicProfileFormValues,
	clinicProfileId: number,
): UpdateClinicProfileInput {
	let defaultVatRate: number | null = null;
	if (values.isVatRegistered) {
		const trimmedRate = values.defaultVatRate.trim();
		const parsedRate =
			trimmedRate.length > 0 ? Number(trimmedRate) : Number.NaN;
		defaultVatRate =
			Number.isFinite(parsedRate) && parsedRate >= 0 && parsedRate <= 100
				? Number(parsedRate.toFixed(2))
				: CLINIC_DEFAULT_VAT_RATE;
	}

	return {
		clinicProfileId,
		clinicName: values.clinicName.trim(),
		licenseNumber: normalizeOptionalField(values.licenseNumber),
		taxId: normalizeOptionalField(values.taxId),
		isVatRegistered: values.isVatRegistered,
		defaultVatRate,
		phoneNumber: normalizeOptionalField(values.phoneNumber),
		lineOaId: normalizeOptionalField(values.lineOaId),
		addressLine: normalizeOptionalField(values.addressLine),
		subdistrict: normalizeOptionalField(values.subdistrict),
		district: normalizeOptionalField(values.district),
		province: normalizeOptionalField(values.province),
		postalCode: normalizeOptionalField(values.postalCode),
	};
}

export function areClinicProfileFormValuesEqual(
	a: ClinicProfileFormValues,
	b: ClinicProfileFormValues,
): boolean {
	return FIELD_ORDER.every((key) => Object.is(a[key], b[key]));
}

export function focusFirstInvalidClinicProfileField(
	failedKeys: readonly string[],
): void {
	if (typeof document === "undefined" || failedKeys.length === 0) return;

	const failedSet = new Set(failedKeys);
	const firstKey = FIELD_ORDER.find((key) => failedSet.has(key));
	if (!firstKey) return;

	const element = document.getElementById(
		CLINIC_PROFILE_FIELD_ELEMENT_IDS[firstKey],
	);
	if (!element) return;

	const reduceMotion =
		typeof window !== "undefined" &&
		window.matchMedia("(prefers-reduced-motion: reduce)").matches;

	element.focus({ preventScroll: true });
	element.scrollIntoView({
		behavior: reduceMotion ? "auto" : "smooth",
		block: "center",
	});
}
