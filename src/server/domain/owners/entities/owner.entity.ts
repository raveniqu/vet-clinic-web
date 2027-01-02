import { AggregateRoot } from "#/server/domain/common/aggregate-root.base";
import {
	normalizeEmail,
	normalizeOptionalString,
	normalizeRequiredString,
} from "#/server/domain/common/domain-guards";
import { ValidationDomainError } from "#/server/domain/common/errors";
import type { CalendarDate } from "#/server/domain/common/value-objects/calendar-date.vo";
import type {
	AcquisitionChannel,
	IndividualPrefix,
	JuristicPrefix,
	OwnerGender,
	OwnerPrefix,
	OwnerType,
} from "../types/owner.types";
import {
	isIndividualPrefix,
	isJuristicPrefix,
	isOwnerGender,
} from "../types/owner.types";
import type { OwnerAddress } from "../value-objects/owner-address.vo";
import type { OwnerCode } from "../value-objects/owner-code.vo";
import type {
	OwnerConsents,
	OwnerConsentsProps,
} from "../value-objects/owner-consents.vo";
import type { TaxId } from "../value-objects/tax-id.vo";

const TRANSIENT_OWNER_ID = 0;

export type OwnerClassification =
	| {
			readonly ownerType: "INDIVIDUAL";
			readonly prefix: IndividualPrefix;
			readonly lastName: string | null;
			readonly dateOfBirth: CalendarDate | null;
			readonly gender: OwnerGender | null;
	  }
	| {
			readonly ownerType: "JURISTIC";
			readonly prefix: JuristicPrefix;
			readonly lastName: null;
			readonly dateOfBirth: null;
			readonly gender: null;
	  };

export type OwnerWriteClassification =
	| {
			readonly ownerType: "INDIVIDUAL";
			readonly prefix: IndividualPrefix;
			readonly lastName: string;
			readonly dateOfBirth: CalendarDate | null;
			readonly gender: OwnerGender | null;
	  }
	| {
			readonly ownerType: "JURISTIC";
			readonly prefix: JuristicPrefix;
			readonly lastName: null;
			readonly dateOfBirth: null;
			readonly gender: null;
	  };

export interface OwnerAddresses {
	readonly residential: OwnerAddress | null;
	readonly billing: OwnerAddress | null;
}

export interface OwnerWriteAddresses {
	readonly residential: OwnerAddress | null;
	readonly billing: OwnerAddress | null;
}

export interface OwnerProps {
	readonly ownerCode: OwnerCode | null;
	readonly classification: OwnerClassification;
	readonly firstName: string;
	readonly taxId: TaxId | null;
	readonly phoneNumber: string;
	readonly lineId: string | null;
	readonly email: string | null;
	readonly acquisitionChannel: AcquisitionChannel;
	readonly addresses: OwnerAddresses;
	readonly consents: OwnerConsents;
	readonly createdAt: Date;
	readonly updatedAt: Date;
}

export interface CreateOwnerParams {
	readonly classification: OwnerWriteClassification;
	readonly firstName: string;
	readonly taxId: TaxId | null;
	readonly phoneNumber: string;
	readonly lineId: string | null;
	readonly email: string | null;
	readonly acquisitionChannel: AcquisitionChannel;
	readonly addresses: OwnerWriteAddresses;
	readonly consents: OwnerConsents;
}

export interface UpdateOwnerProfileParams {
	readonly classification: OwnerWriteClassification;
	readonly firstName: string;
	readonly taxId: TaxId | null;
	readonly phoneNumber: string;
	readonly lineId: string | null;
	readonly email: string | null;
	readonly acquisitionChannel: AcquisitionChannel;
	readonly addresses: OwnerWriteAddresses;
	readonly consents: OwnerConsents;
}

export interface UpdateOwnerContactParams {
	readonly phoneNumber: string;
	readonly lineId: string | null;
	readonly email: string | null;
}

function normalizeAndValidateClassification(
	classification: OwnerClassification,
): OwnerClassification {
	if (classification.ownerType === "INDIVIDUAL") {
		if (!isIndividualPrefix(classification.prefix)) {
			throw new ValidationDomainError(
				`คำนำหน้า "${classification.prefix}" ไม่ถูกต้องสำหรับเจ้าของที่เป็นบุคคลธรรมดา`,
			);
		}
		if (
			classification.gender !== null &&
			!isOwnerGender(classification.gender)
		) {
			throw new ValidationDomainError(
				`เพศ "${classification.gender}" ไม่ถูกต้องสำหรับเจ้าของที่เป็นบุคคลธรรมดา`,
			);
		}
		return {
			ownerType: "INDIVIDUAL",
			prefix: classification.prefix,
			lastName: normalizeOptionalString(
				classification.lastName,
				"lastName",
				100,
			),
			dateOfBirth: classification.dateOfBirth,
			gender: classification.gender,
		};
	}

	if (!isJuristicPrefix(classification.prefix)) {
		throw new ValidationDomainError(
			`คำนำหน้า "${classification.prefix}" ไม่ถูกต้องสำหรับเจ้าของประเภทนิติบุคคล`,
		);
	}
	if (classification.lastName !== null) {
		throw new ValidationDomainError("เจ้าของประเภทนิติบุคคลไม่สามารถมีนามสกุลได้");
	}
	if (classification.dateOfBirth !== null) {
		throw new ValidationDomainError("เจ้าของประเภทนิติบุคคลไม่สามารถมีวันเกิดได้");
	}
	if (classification.gender !== null) {
		throw new ValidationDomainError("เจ้าของประเภทนิติบุคคลไม่สามารถระบุเพศได้");
	}

	return {
		ownerType: "JURISTIC",
		prefix: classification.prefix,
		lastName: null,
		dateOfBirth: null,
		gender: null,
	};
}

function normalizeWriteClassification(
	classification: OwnerWriteClassification,
): OwnerClassification {
	if (classification.ownerType === "INDIVIDUAL") {
		return {
			ownerType: "INDIVIDUAL",
			prefix: classification.prefix,
			lastName: normalizeRequiredString(
				classification.lastName,
				"lastName",
				100,
			),
			dateOfBirth: classification.dateOfBirth,
			gender: classification.gender,
		};
	}

	return {
		ownerType: "JURISTIC",
		prefix: classification.prefix,
		lastName: null,
		dateOfBirth: null,
		gender: null,
	};
}

function resolveMonotonicUpdatedAt(createdAt: Date): Date {
	return new Date(Math.max(Date.now(), createdAt.getTime()));
}

function assertWriteInvariants(
	params: CreateOwnerParams | UpdateOwnerProfileParams,
): void {
	if (!params.consents.privacyPolicy) {
		throw new ValidationDomainError(
			"ต้องให้ความยินยอมนโยบายความเป็นส่วนตัว (privacyPolicy) ก่อนบันทึกข้อมูล",
		);
	}
}

function normalizeAndValidateAddresses(
	addresses: OwnerAddresses,
): OwnerAddresses {
	const residential = addresses.residential;
	const billing = addresses.billing;

	if (residential?.isDefault && billing?.isDefault) {
		throw new ValidationDomainError(
			"สามารถกำหนดเป็นที่อยู่หลัก (isDefault) ได้เพียง 1 รายการเท่านั้น",
		);
	}

	if (residential && !residential.isDefault && !billing?.isDefault) {
		return Object.freeze({
			residential: residential.withDefault(true),
			billing,
		});
	}

	if (!residential && billing && !billing.isDefault) {
		return Object.freeze({
			residential: null,
			billing: billing.withDefault(true),
		});
	}

	return Object.freeze({
		residential,
		billing,
	});
}

function validateAndNormalizeProps(props: OwnerProps): OwnerProps {
	if (
		Number.isNaN(props.createdAt.getTime()) ||
		Number.isNaN(props.updatedAt.getTime())
	) {
		throw new ValidationDomainError("วันที่สร้างและวันที่แก้ไขข้อมูลเจ้าของสัตว์ต้องถูกต้อง");
	}
	if (props.updatedAt.getTime() < props.createdAt.getTime()) {
		throw new ValidationDomainError(
			"วันที่อัปเดตข้อมูลเจ้าของสัตว์ต้องไม่เก่ากว่าวันที่สร้างข้อมูล",
		);
	}

	const classification = normalizeAndValidateClassification(
		props.classification,
	);
	if (classification.ownerType === "JURISTIC" && !props.taxId) {
		throw new ValidationDomainError(
			"เจ้าของประเภทนิติบุคคลต้องระบุเลขประจำตัวผู้เสียภาษี",
		);
	}

	return {
		ownerCode: props.ownerCode,
		classification,
		firstName: normalizeRequiredString(props.firstName, "firstName", 255),
		taxId: props.taxId,
		phoneNumber: normalizeRequiredString(props.phoneNumber, "phoneNumber", 30),
		lineId: normalizeOptionalString(props.lineId, "lineId", 100),
		email: normalizeEmail(props.email),
		acquisitionChannel: props.acquisitionChannel,
		addresses: normalizeAndValidateAddresses(props.addresses),
		consents: props.consents,
		createdAt: new Date(props.createdAt.getTime()),
		updatedAt: new Date(props.updatedAt.getTime()),
	};
}

export class Owner extends AggregateRoot<OwnerProps, number> {
	private constructor(ownerId: number, props: OwnerProps) {
		super(ownerId, props);
	}

	static create(params: CreateOwnerParams): Owner {
		assertWriteInvariants(params);
		const now = new Date();
		const validated = validateAndNormalizeProps({
			ownerCode: null,
			classification: normalizeWriteClassification(params.classification),
			firstName: params.firstName,
			taxId: params.taxId,
			phoneNumber: params.phoneNumber,
			lineId: params.lineId,
			email: params.email,
			acquisitionChannel: params.acquisitionChannel,
			addresses: params.addresses,
			consents: params.consents,
			createdAt: now,
			updatedAt: now,
		});

		const owner = new Owner(TRANSIENT_OWNER_ID, validated);
		owner.addDomainEvent({
			eventName: "OwnerCreated",
			occurredAt: now,
		});
		return owner;
	}

	static reconstitute(ownerId: number, props: OwnerProps): Owner {
		if (!Number.isInteger(ownerId) || ownerId <= 0) {
			throw new ValidationDomainError("รหัสเจ้าของสัตว์ที่บันทึกไว้ต้องเป็นจำนวนเต็มบวก");
		}
		if (props.ownerCode === null) {
			throw new ValidationDomainError("ข้อมูลเจ้าของสัตว์ที่บันทึกไว้ต้องมีรหัสเจ้าของ");
		}
		return new Owner(ownerId, validateAndNormalizeProps(props));
	}

	static prepareForUpdate(
		ownerId: number,
		params: UpdateOwnerProfileParams,
	): Owner {
		if (!Number.isInteger(ownerId) || ownerId <= 0) {
			throw new ValidationDomainError(
				"รหัสเจ้าของสัตว์ที่ต้องการแก้ไขต้องเป็นจำนวนเต็มบวก",
			);
		}
		assertWriteInvariants(params);
		const now = new Date();
		const validated = validateAndNormalizeProps({
			ownerCode: null,
			classification: normalizeWriteClassification(params.classification),
			firstName: params.firstName,
			taxId: params.taxId,
			phoneNumber: params.phoneNumber,
			lineId: params.lineId,
			email: params.email,
			acquisitionChannel: params.acquisitionChannel,
			addresses: params.addresses,
			consents: params.consents,
			createdAt: now,
			updatedAt: now,
		});

		const owner = new Owner(ownerId, validated);
		owner.addDomainEvent({
			eventName: "OwnerUpdated",
			occurredAt: now,
		});
		return owner;
	}

	updateProfile(params: UpdateOwnerProfileParams): void {
		if (
			params.classification.ownerType !== this.props.classification.ownerType
		) {
			throw new ValidationDomainError("ไม่สามารถเปลี่ยนประเภทเจ้าของสัตว์ได้");
		}

		assertWriteInvariants(params);

		const now = resolveMonotonicUpdatedAt(this.props.createdAt);
		this.props = validateAndNormalizeProps({
			ownerCode: this.props.ownerCode,
			classification: normalizeWriteClassification(params.classification),
			firstName: params.firstName,
			taxId: params.taxId,
			phoneNumber: params.phoneNumber,
			lineId: params.lineId,
			email: params.email,
			acquisitionChannel: params.acquisitionChannel,
			addresses: params.addresses,
			consents: params.consents,
			createdAt: this.props.createdAt,
			updatedAt: now,
		});

		this.addDomainEvent({
			eventName: "OwnerUpdated",
			occurredAt: now,
		});
	}

	updateContact(params: UpdateOwnerContactParams): void {
		this.props = validateAndNormalizeProps({
			...this.props,
			phoneNumber: params.phoneNumber,
			lineId: params.lineId,
			email: params.email,
			updatedAt: resolveMonotonicUpdatedAt(this.props.createdAt),
		});
	}

	updateAddresses(addresses: OwnerAddresses): void {
		this.props = validateAndNormalizeProps({
			...this.props,
			addresses,
			updatedAt: resolveMonotonicUpdatedAt(this.props.createdAt),
		});
	}

	updateConsents(partial: Partial<OwnerConsentsProps>): void {
		this.props = validateAndNormalizeProps({
			...this.props,
			consents: this.props.consents.withUpdates(partial),
			updatedAt: resolveMonotonicUpdatedAt(this.props.createdAt),
		});
	}

	get ownerCode(): OwnerCode | null {
		return this.props.ownerCode;
	}

	get classification(): OwnerClassification {
		return this.props.classification;
	}

	get ownerType(): OwnerType {
		return this.props.classification.ownerType;
	}

	get prefix(): OwnerPrefix {
		return this.props.classification.prefix;
	}

	get firstName(): string {
		return this.props.firstName;
	}

	get lastName(): string | null {
		return this.props.classification.lastName;
	}

	get taxId(): TaxId | null {
		return this.props.taxId;
	}

	get dateOfBirth(): CalendarDate | null {
		return this.props.classification.dateOfBirth;
	}

	get gender(): OwnerGender | null {
		return this.props.classification.gender;
	}

	get phoneNumber(): string {
		return this.props.phoneNumber;
	}

	get lineId(): string | null {
		return this.props.lineId;
	}

	get email(): string | null {
		return this.props.email;
	}

	get acquisitionChannel(): AcquisitionChannel {
		return this.props.acquisitionChannel;
	}

	get residentialAddress(): OwnerAddress | null {
		return this.props.addresses.residential;
	}

	get billingAddress(): OwnerAddress | null {
		return this.props.addresses.billing;
	}

	get consents(): OwnerConsents {
		return this.props.consents;
	}

	get createdAt(): Date {
		return new Date(this.props.createdAt.getTime());
	}

	get updatedAt(): Date {
		return new Date(this.props.updatedAt.getTime());
	}
}
