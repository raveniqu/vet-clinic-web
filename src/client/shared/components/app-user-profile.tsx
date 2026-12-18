import {
	Avatar,
	AvatarFallback,
	AvatarImage,
} from "../shadcn/components/ui/avatar";

function extractFirstGrapheme(token: string): string {
	if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
		const segmenter = new Intl.Segmenter("th", { granularity: "grapheme" });
		for (const segment of segmenter.segment(token)) {
			return segment.segment;
		}
	}
	return Array.from(token)[0] ?? "";
}

function extractGraphemes(token: string): string[] {
	if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
		const segmenter = new Intl.Segmenter("th", { granularity: "grapheme" });
		return Array.from(segmenter.segment(token), (item) => item.segment);
	}
	return Array.from(token);
}

function buildDisplayName(options: {
	readonly fullName?: string;
	readonly prefix?: string;
	readonly firstName?: string;
	readonly lastName?: string;
}): string {
	if (options.fullName && options.fullName.trim().length > 0) {
		return options.fullName.trim();
	}

	return [options.prefix, options.firstName, options.lastName]
		.map((part) => part?.trim())
		.filter((part): part is string => Boolean(part))
		.join(" ");
}

function buildInitials(displayName: string): string {
	const tokens = displayName.trim().split(/\s+/).filter(Boolean);
	if (tokens.length >= 2) {
		const first = extractFirstGrapheme(tokens[0] ?? "");
		const second = extractFirstGrapheme(tokens[1] ?? "");
		return `${first}${second}`.toUpperCase() || "?";
	}
	const graphemes = extractGraphemes(tokens[0] ?? "");
	return graphemes.slice(0, 2).join("").toUpperCase() || "?";
}

export interface AppUserProfileProps {
	readonly imageSrc?: string;
	readonly fullName?: string;
	readonly prefix?: string;
	readonly firstName?: string;
	readonly lastName?: string;
	readonly subText: string;
}

export function AppUserProfile({
	imageSrc,
	fullName,
	prefix,
	firstName,
	lastName,
	subText,
}: AppUserProfileProps) {
	const displayName = buildDisplayName({
		fullName,
		prefix,
		firstName,
		lastName,
	});
	const initials = buildInitials(displayName);

	return (
		<div className="flex min-w-0 flex-1 items-center gap-2">
			<Avatar>
				{imageSrc ? (
					<AvatarImage
						src={imageSrc}
						alt={`รูปโปรไฟล์ของ ${displayName || "ผู้ใช้งาน"}`}
					/>
				) : null}
				<AvatarFallback>{initials}</AvatarFallback>
			</Avatar>
			<div className="flex min-w-0 flex-1 flex-col text-left text-sm leading-tight">
				<p className="truncate text-sm font-medium">{displayName}</p>
				<small className="truncate text-xs text-muted-foreground">
					{subText}
				</small>
			</div>
		</div>
	);
}
