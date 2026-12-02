import { ValueObject } from "#/server/domain/common/value-object.base";

export interface OwnerConsentsProps {
	readonly privacyPolicy: boolean;
	readonly appointment: boolean;
}

export class OwnerConsents extends ValueObject<OwnerConsentsProps> {
	private constructor(props: OwnerConsentsProps) {
		super(props);
	}

	static create(props: OwnerConsentsProps): OwnerConsents {
		return new OwnerConsents({
			privacyPolicy: Boolean(props.privacyPolicy),
			appointment: Boolean(props.appointment),
		});
	}

	withUpdates(partial: Partial<OwnerConsentsProps>): OwnerConsents {
		return OwnerConsents.create({
			...this.props,
			...partial,
		});
	}

	get privacyPolicy(): boolean {
		return this.props.privacyPolicy;
	}

	get appointment(): boolean {
		return this.props.appointment;
	}

	toPlainObject(): OwnerConsentsProps {
		return { ...this.props };
	}
}
