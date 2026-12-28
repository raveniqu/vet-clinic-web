import { AggregateRoot } from "#/server/domain/common/aggregate-root.base";
import {
	normalizeOptionalString,
	normalizeRequiredString,
} from "#/server/domain/common/domain-guards";
import { ValidationDomainError } from "#/server/domain/common/errors";
import {
	CLINIC_ADDRESS_LINE_MAX_LENGTH,
	CLINIC_ADDRESS_PART_MAX_LENGTH,
	CLINIC_LICENSE_NUMBER_MAX_LENGTH,
	CLINIC_LINE_OA_ID_MAX_LENGTH,
	CLINIC_NAME_MAX_LENGTH,
	CLINIC_PHONE_PATTERN,
	CLINIC_POSTAL_CODE_PATTERN,
	CLINIC_TAX_ID_PATTERN,
	hasAtMostTwoDecimals,
} from "#/shared/schemas/core/core-enums.schema";

export interface ClinicProfileProps {
	readonly clinicName: string;
	readonly licenseNumber: string | null;
	readonly taxId: string | null;
	readonly isVatRegistered: boolean;
	readonly defaultVatRate: number | null;
	readonly phoneNumber: string | null;
	readonly lineOaId: string | null;
	readonly addressLine: string | null;
	readonly subdistrict: string | null;
	readonly district: string | null;
	readonly province: string | null;
	readonly postalCode: string | null;
	readonly createdAt: Date;
	readonly updatedAt: Date;
}

export interface UpdateClinicProfileParams {
	readonly clinicName: string;
	readonly licenseNumber: string | null;
	readonly taxId: string | null;
	readonly isVatRegistered: boolean;
	readonly defaultVatRate: number | null;
	readonly phoneNumber: string | null;
	readonly lineOaId: string | null;
	readonly addressLine: string | null;
	readonly subdistrict: string | null;
	readonly district: string | null;
	readonly province: string | null;
	readonly postalCode: string | null;
}

function assertPositiveClinicProfileId(clinicProfileId: number): void {
	if (!Number.isInteger(clinicProfileId) || clinicProfileId <= 0) {
		throw new ValidationDomainError("รหัสโปรไฟล์คลินิกต้องเป็นจำนวนเต็มบวก");
	}
}

function normalizePatternOptionalString(
	value: string | null,
	pattern: RegExp,
	errorMessage: string,
): string | null {
	if (value === null) {
		return null;
	}
	const trimmed = value.trim();
	if (trimmed.length === 0) {
		return null;
	}
	if (!pattern.test(trimmed)) {
		throw new ValidationDomainError(errorMessage);
	}
	return trimmed;
}

function validateAndNormalizeVatRate(
	isVatRegistered: boolean,
	defaultVatRate: number | null,
): number | null {
	if (defaultVatRate === null) {
		if (isVatRegistered) {
			throw new ValidationDomainError("กรุณากรอกอัตราภาษีเริ่มต้น (%)");
		}
		return null;
	}

	if (
		!Number.isFinite(defaultVatRate) ||
		defaultVatRate < 0 ||
		defaultVatRate > 100
	) {
		throw new ValidationDomainError("อัตราภาษีเริ่มต้นต้องอยู่ระหว่าง 0% ถึง 100%");
	}
	if (!hasAtMostTwoDecimals(defaultVatRate)) {
		throw new ValidationDomainError("อัตราภาษีเริ่มต้นรองรับทศนิยมไม่เกิน 2 ตำแหน่ง");
	}

	return Number(defaultVatRate.toFixed(2));
}

function validateAndNormalizeProps(
	props: ClinicProfileProps,
): ClinicProfileProps {
	if (
		Number.isNaN(props.createdAt.getTime()) ||
		Number.isNaN(props.updatedAt.getTime())
	) {
		throw new ValidationDomainError("วันที่สร้างและวันที่แก้ไขโปรไฟล์คลินิกต้องถูกต้อง");
	}
	if (props.updatedAt.getTime() < props.createdAt.getTime()) {
		throw new ValidationDomainError("วันที่อัปเดตโปรไฟล์คลินิกต้องไม่เก่ากว่าวันที่สร้างข้อมูล");
	}

	return {
		clinicName: normalizeRequiredString(
			props.clinicName,
			"clinicName",
			CLINIC_NAME_MAX_LENGTH,
		),
		licenseNumber: normalizeOptionalString(
			props.licenseNumber,
			"licenseNumber",
			CLINIC_LICENSE_NUMBER_MAX_LENGTH,
		),
		taxId: normalizePatternOptionalString(
			props.taxId,
			CLINIC_TAX_ID_PATTERN,
			"กรุณากรอกเลขประจำตัวผู้เสียภาษี 13 หลักให้ครบถ้วน",
		),
		isVatRegistered: props.isVatRegistered,
		defaultVatRate: validateAndNormalizeVatRate(
			props.isVatRegistered,
			props.defaultVatRate,
		),
		phoneNumber: normalizePatternOptionalString(
			props.phoneNumber,
			CLINIC_PHONE_PATTERN,
			"กรุณากรอกหมายเลขโทรศัพท์ 9-10 หลักให้ถูกต้อง",
		),
		lineOaId: normalizeOptionalString(
			props.lineOaId,
			"lineOaId",
			CLINIC_LINE_OA_ID_MAX_LENGTH,
		),
		addressLine: normalizeOptionalString(
			props.addressLine,
			"addressLine",
			CLINIC_ADDRESS_LINE_MAX_LENGTH,
		),
		subdistrict: normalizeOptionalString(
			props.subdistrict,
			"subdistrict",
			CLINIC_ADDRESS_PART_MAX_LENGTH,
		),
		district: normalizeOptionalString(
			props.district,
			"district",
			CLINIC_ADDRESS_PART_MAX_LENGTH,
		),
		province: normalizeOptionalString(
			props.province,
			"province",
			CLINIC_ADDRESS_PART_MAX_LENGTH,
		),
		postalCode: normalizePatternOptionalString(
			props.postalCode,
			CLINIC_POSTAL_CODE_PATTERN,
			"รหัสไปรษณีย์ต้องเป็นตัวเลข 5 หลัก",
		),
		createdAt: new Date(props.createdAt.getTime()),
		updatedAt: new Date(props.updatedAt.getTime()),
	};
}

export class ClinicProfile extends AggregateRoot<ClinicProfileProps, number> {
	private constructor(clinicProfileId: number, props: ClinicProfileProps) {
		super(clinicProfileId, props);
	}

	static reconstitute(
		clinicProfileId: number,
		props: ClinicProfileProps,
	): ClinicProfile {
		assertPositiveClinicProfileId(clinicProfileId);
		if (props.defaultVatRate === null) {
			throw new ValidationDomainError("ข้อมูลโปรไฟล์คลินิกที่บันทึกไว้ต้องมีอัตราภาษีเริ่มต้น");
		}
		return new ClinicProfile(clinicProfileId, validateAndNormalizeProps(props));
	}

	static prepareForUpdate(
		clinicProfileId: number,
		params: UpdateClinicProfileParams,
	): ClinicProfile {
		assertPositiveClinicProfileId(clinicProfileId);
		const now = new Date();
		const validated = validateAndNormalizeProps({
			...params,
			createdAt: now,
			updatedAt: now,
		});

		const profile = new ClinicProfile(clinicProfileId, validated);
		profile.addDomainEvent({
			eventName: "ClinicProfileUpdated",
			occurredAt: now,
		});
		return profile;
	}

	get clinicName(): string {
		return this.props.clinicName;
	}

	get licenseNumber(): string | null {
		return this.props.licenseNumber;
	}

	get taxId(): string | null {
		return this.props.taxId;
	}

	get isVatRegistered(): boolean {
		return this.props.isVatRegistered;
	}

	get defaultVatRate(): number | null {
		return this.props.defaultVatRate;
	}

	get phoneNumber(): string | null {
		return this.props.phoneNumber;
	}

	get lineOaId(): string | null {
		return this.props.lineOaId;
	}

	get addressLine(): string | null {
		return this.props.addressLine;
	}

	get subdistrict(): string | null {
		return this.props.subdistrict;
	}

	get district(): string | null {
		return this.props.district;
	}

	get province(): string | null {
		return this.props.province;
	}

	get postalCode(): string | null {
		return this.props.postalCode;
	}

	get createdAt(): Date {
		return new Date(this.props.createdAt.getTime());
	}

	get updatedAt(): Date {
		return new Date(this.props.updatedAt.getTime());
	}
}
