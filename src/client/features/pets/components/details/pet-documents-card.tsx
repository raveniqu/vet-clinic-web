import {
	ArrowUpRight,
	FileCheck2,
	FileText,
	Plus,
	Trash2,
	Upload,
} from "lucide-react";
import {
	formatPetDocumentTypeLabel,
	usePetGeneralInfoContext,
} from "#/client/features/pets/contexts/pet-general-info.context";
import { GhostBadge, InfoBadge } from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/client/shared/shadcn/components/ui/empty";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemMedia,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";

export function PetDocumentsCard() {
	const {
		pet,
		isDeceased,
		onAddDocument,
		onPreviewDocument,
		onDeleteDocument,
	} = usePetGeneralInfoContext();

	const documentCount = pet.documents.length;

	return (
		<AppCard>
			<AppCardHeader>
				<AppCardTitle>
					<FileText className="size-4 text-primary" aria-hidden="true" />
					<span>เอกสารประจำตัวสัตว์</span>
					<GhostBadge className="tabular-nums">{documentCount}</GhostBadge>
				</AppCardTitle>
				<AppCardAction>
					<Button
						type="button"
						variant="outline"
						size="xs"
						onClick={onAddDocument}
					>
						<Plus data-icon="inline-start" aria-hidden="true" />
						<span>เพิ่มเอกสาร</span>
					</Button>
				</AppCardAction>
			</AppCardHeader>

			<AppCardContent>
				{documentCount === 0 ? (
					<Empty className="py-8">
						<EmptyHeader>
							<EmptyMedia variant="icon">
								<FileText aria-hidden="true" />
							</EmptyMedia>
							<EmptyTitle>ยังไม่มีเอกสารประจำตัวสัตว์</EmptyTitle>
							<EmptyDescription className="max-w-sm leading-relaxed">
								เก็บใบเพ็ดดีกรี ใบรับรองไมโครชิป ใบรับรองสุขภาพ
								หรือเอกสารการรับโอนกรรมสิทธิ์ไว้ที่นี่โดยไม่ชะลอการลงทะเบียนหน้าร้าน
							</EmptyDescription>
						</EmptyHeader>
						<EmptyContent>
							<Button
								type="button"
								variant="outline"
								className="min-h-11 sm:min-h-9"
								onClick={onAddDocument}
							>
								<Upload data-icon="inline-start" aria-hidden="true" />
								<span>อัปโหลดเอกสารแรก</span>
							</Button>
						</EmptyContent>
					</Empty>
				) : (
					<ItemGroup className="gap-3">
						{pet.documents.map((doc) => (
							<Item
								key={doc.documentId}
								variant="outline"
								size="sm"
								className="flex-nowrap items-center justify-between gap-2"
							>
								<button
									type="button"
									onClick={() => onPreviewDocument(doc)}
									className="flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
								>
									<ItemMedia
										variant="icon"
										className="size-9 rounded-xl bg-primary/10 text-primary"
									>
										<FileCheck2 aria-hidden="true" />
									</ItemMedia>

									<ItemContent className="min-w-0 gap-1">
										<ItemTitle className="line-clamp-none flex flex-wrap items-center gap-2">
											<span className="truncate text-foreground">
												{doc.title}
											</span>
											<InfoBadge>
												{formatPetDocumentTypeLabel(doc.documentType)}
											</InfoBadge>
										</ItemTitle>
										<ItemDescription className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs tabular-nums">
											<span className="truncate font-mono">{doc.fileName}</span>
											<span>·</span>
											<span>{doc.fileSizeLabel}</span>
											<span>·</span>
											<span>
												อัปโหลด{" "}
												<time dateTime={doc.uploadedAt}>
													{formatThaiShortDate(doc.uploadedAt)}
												</time>
											</span>
										</ItemDescription>
									</ItemContent>
									<ArrowUpRight
										className="size-4 shrink-0 text-muted-foreground"
										aria-hidden="true"
									/>
								</button>

								<ItemActions className="shrink-0">
									<Button
										type="button"
										variant="ghost"
										size="icon-sm"
										aria-label={`ลบเอกสาร ${doc.title}`}
										disabled={isDeceased}
										onClick={() => onDeleteDocument(doc)}
									>
										<Trash2 aria-hidden="true" />
									</Button>
								</ItemActions>
							</Item>
						))}
					</ItemGroup>
				)}
			</AppCardContent>
		</AppCard>
	);
}
