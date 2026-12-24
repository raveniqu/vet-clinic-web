const BASE64_ALPHABET =
	"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

function encodeBytesToBase64(bytes: Uint8Array): string {
	let output = "";
	for (let i = 0; i < bytes.length; i += 3) {
		const b0 = bytes[i] ?? 0;
		const hasB1 = i + 1 < bytes.length;
		const hasB2 = i + 2 < bytes.length;
		const b1 = hasB1 ? (bytes[i + 1] ?? 0) : 0;
		const b2 = hasB2 ? (bytes[i + 2] ?? 0) : 0;

		const triplet = (b0 << 16) | (b1 << 8) | b2;
		output += BASE64_ALPHABET[(triplet >> 18) & 0x3f] ?? "A";
		output += BASE64_ALPHABET[(triplet >> 12) & 0x3f] ?? "A";
		output += hasB1 ? (BASE64_ALPHABET[(triplet >> 6) & 0x3f] ?? "=") : "=";
		output += hasB2 ? (BASE64_ALPHABET[triplet & 0x3f] ?? "=") : "=";
	}
	return output;
}

const CRC32_TABLE = (() => {
	const table = new Uint32Array(256);
	for (let n = 0; n < 256; n += 1) {
		let c = n;
		for (let k = 0; k < 8; k += 1) {
			c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
		}
		table[n] = c >>> 0;
	}
	return table;
})();

function computeCrc32(bytes: Uint8Array): number {
	let crc = 0xffffffff;
	for (const byte of bytes) {
		const index = (crc ^ byte) & 0xff;
		crc = (CRC32_TABLE[index] ?? 0) ^ (crc >>> 8);
	}
	return (crc ^ 0xffffffff) >>> 0;
}

function computeAdler32(bytes: Uint8Array): number {
	const mod = 65521;
	let a = 1;
	let b = 0;
	for (const byte of bytes) {
		a = (a + byte) % mod;
		b = (b + a) % mod;
	}
	return ((b << 16) | a) >>> 0;
}

function writeUint32BE(
	target: Uint8Array,
	offset: number,
	value: number,
): void {
	target[offset] = (value >>> 24) & 0xff;
	target[offset + 1] = (value >>> 16) & 0xff;
	target[offset + 2] = (value >>> 8) & 0xff;
	target[offset + 3] = value & 0xff;
}

function buildPngChunk(type: string, data: Uint8Array): Uint8Array {
	const chunk = new Uint8Array(12 + data.length);
	writeUint32BE(chunk, 0, data.length);
	for (let i = 0; i < 4; i += 1) {
		chunk[4 + i] = type.charCodeAt(i);
	}
	chunk.set(data, 8);
	const crc = computeCrc32(chunk.subarray(4, 8 + data.length));
	writeUint32BE(chunk, 8 + data.length, crc);
	return chunk;
}

function concatUint8Arrays(chunks: readonly Uint8Array[]): Uint8Array {
	const totalLength = chunks.reduce((sum, item) => sum + item.length, 0);
	const combined = new Uint8Array(totalLength);
	let offset = 0;
	for (const item of chunks) {
		combined.set(item, offset);
		offset += item.length;
	}
	return combined;
}

function encodeRgbPixelsToPngDataUrl(params: {
	readonly width: number;
	readonly height: number;
	readonly raw: Uint8Array;
}): string {
	const { width, height, raw } = params;
	const ihdr = new Uint8Array(13);
	writeUint32BE(ihdr, 0, width);
	writeUint32BE(ihdr, 4, height);
	ihdr[8] = 8;
	ihdr[9] = 2;
	ihdr[10] = 0;
	ihdr[11] = 0;
	ihdr[12] = 0;

	const blockLen = raw.length;
	const zlibData = new Uint8Array(2 + 5 + blockLen + 4);
	zlibData[0] = 0x78;
	zlibData[1] = 0x01;
	zlibData[2] = 0x01;
	zlibData[3] = blockLen & 0xff;
	zlibData[4] = (blockLen >>> 8) & 0xff;
	const nlen = ~blockLen & 0xffff;
	zlibData[5] = nlen & 0xff;
	zlibData[6] = (nlen >>> 8) & 0xff;
	zlibData.set(raw, 7);
	writeUint32BE(zlibData, 7 + blockLen, computeAdler32(raw));

	const pngBytes = concatUint8Arrays([
		new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
		buildPngChunk("IHDR", ihdr),
		buildPngChunk("IDAT", zlibData),
		buildPngChunk("IEND", new Uint8Array(0)),
	]);

	return `data:image/png;base64,${encodeBytesToBase64(pngBytes)}`;
}

export type SampleDiagnosticImageVariant = "XRAY" | "ULTRASOUND" | "CYTOLOGY";

export function buildSampleDiagnosticPngDataUrl(
	variant: SampleDiagnosticImageVariant,
): string {
	const width = 160;
	const height = 112;
	const rowBytes = 1 + width * 3;
	const raw = new Uint8Array(rowBytes * height);

	for (let y = 0; y < height; y += 1) {
		const rowOffset = y * rowBytes;
		raw[rowOffset] = 0;

		for (let x = 0; x < width; x += 1) {
			const pxOffset = rowOffset + 1 + x * 3;
			const nx = (x - width / 2) / (width / 2);
			const ny = (y - height / 2) / (height / 2);
			const dist = Math.sqrt(nx * nx + ny * ny);

			let r = 16;
			let g = 22;
			let b = 30;

			if (variant === "XRAY") {
				const ribWave = Math.sin(y * 0.42 + Math.abs(nx) * 2.2) > 0.52;
				const thoraxMask = dist < 0.78;
				const heartShadow = Math.hypot(nx - 0.12, ny - 0.08) < 0.28;
				const spine = Math.abs(nx) < 0.07;
				const gridLine = x % 32 === 0 || y % 28 === 0;
				const luma = spine
					? 215
					: heartShadow
						? 170
						: ribWave && thoraxMask
							? 152
							: thoraxMask
								? 66
								: 24;
				const finalLuma = gridLine ? Math.min(255, luma + 16) : luma;
				r = finalLuma;
				g = Math.min(255, finalLuma + 4);
				b = Math.min(255, finalLuma + 10);
			} else if (variant === "ULTRASOUND") {
				const fanAngle = Math.atan2(x - width / 2, y + 10);
				const inCone = Math.abs(fanAngle) < 0.78 && y > 8 && y < height - 6;
				const lesion = Math.hypot(x - 94, y - 62) < 14;
				const wall = Math.abs(Math.hypot(x - 94, y - 62) - 15) < 2.2;
				const band = ((x * 7 + y * 13) % 19) * 2;
				if (!inCone) {
					r = 12;
					g = 15;
					b = 20;
				} else if (lesion) {
					r = 28;
					g = 36;
					b = 42;
				} else if (wall) {
					r = 212;
					g = 224;
					b = 232;
				} else {
					const echo = 82 + band;
					r = echo;
					g = echo + 8;
					b = echo + 14;
				}
			} else {
				const cell1 = Math.hypot(x - 52, y - 46) < 18;
				const cell2 = Math.hypot(x - 108, y - 68) < 15;
				const nucleus1 = Math.hypot(x - 54, y - 48) < 7;
				const nucleus2 = Math.hypot(x - 106, y - 66) < 6;
				if (nucleus1 || nucleus2) {
					r = 88;
					g = 62;
					b = 148;
				} else if (cell1 || cell2) {
					r = 178;
					g = 166;
					b = 218;
				} else {
					r = 236;
					g = 228;
					b = 244;
				}
			}

			raw[pxOffset] = r;
			raw[pxOffset + 1] = g;
			raw[pxOffset + 2] = b;
		}
	}

	return encodeRgbPixelsToPngDataUrl({ width, height, raw });
}

export function buildSampleConsentSignaturePngDataUrl(): string {
	const width = 220;
	const height = 96;
	const rowBytes = 1 + width * 3;
	const raw = new Uint8Array(rowBytes * height);

	for (let y = 0; y < height; y += 1) {
		const rowOffset = y * rowBytes;
		raw[rowOffset] = 0;

		for (let x = 0; x < width; x += 1) {
			const pxOffset = rowOffset + 1 + x * 3;
			const isBaseline = y === 72 && x >= 18 && x <= 202;
			const waveA =
				46 - Math.sin((x - 24) * 0.08) * 16 - Math.cos((x - 20) * 0.19) * 8;
			const waveB = 54 + Math.sin((x - 75) * 0.12) * 11;
			const inSignatureSpan = x >= 28 && x <= 185;
			const distInk = Math.min(Math.abs(y - waveA), Math.abs(y - waveB));
			const isInk = inSignatureSpan && distInk < 1.85;

			if (isInk) {
				raw[pxOffset] = 24;
				raw[pxOffset + 1] = 44;
				raw[pxOffset + 2] = 92;
			} else if (isBaseline) {
				raw[pxOffset] = 196;
				raw[pxOffset + 1] = 204;
				raw[pxOffset + 2] = 214;
			} else {
				raw[pxOffset] = 250;
				raw[pxOffset + 1] = 251;
				raw[pxOffset + 2] = 252;
			}
		}
	}

	return encodeRgbPixelsToPngDataUrl({ width, height, raw });
}

function escapePdfLiteralText(value: string): string {
	return value
		.replaceAll("\\", "\\\\")
		.replaceAll("(", "\\(")
		.replaceAll(")", "\\)")
		.replace(/[^\x20-\x7e]/g, "?");
}

export function buildSampleDiagnosticPdfDataUrl(params: {
	readonly title: string;
	readonly lines: readonly string[];
}): string {
	const textCommands = [
		"BT",
		"/F1 15 Tf",
		"54 776 Td",
		`(${escapePdfLiteralText(params.title)}) Tj`,
		"/F1 10 Tf",
		"0 -22 Td",
		"(VetCare Clinic Diagnostic Laboratory Report) Tj",
		"0 -18 Td",
		...params.lines.flatMap((line) => [
			"0 -16 Td",
			`(${escapePdfLiteralText(line)}) Tj`,
		]),
		"ET",
	].join("\n");

	const objects = [
		"1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
		"2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
		"3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n",
		"4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
		`5 0 obj\n<< /Length ${textCommands.length} >>\nstream\n${textCommands}\nendstream\nendobj\n`,
	];

	const header = "%PDF-1.4\n";
	let body = header;
	const offsets: number[] = [];
	for (const obj of objects) {
		offsets.push(body.length);
		body += obj;
	}

	const xrefOffset = body.length;
	const xrefLines = [
		"xref",
		`0 ${objects.length + 1}`,
		"0000000000 65535 f ",
		...offsets.map((offset) => `${String(offset).padStart(10, "0")} 00000 n `),
		`trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>`,
		"startxref",
		String(xrefOffset),
		"%%EOF\n",
	];

	const pdfString = body + xrefLines.join("\n");
	const bytes = new Uint8Array(pdfString.length);
	for (let i = 0; i < pdfString.length; i += 1) {
		bytes[i] = pdfString.charCodeAt(i) & 0xff;
	}
	return `data:application/pdf;base64,${encodeBytesToBase64(bytes)}`;
}
