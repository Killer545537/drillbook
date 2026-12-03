"""Stages 1 and 2: page layout, renders and figure crops (extract), then each figure's kind and text (assets)."""

import hashlib
import io
import json
from collections.abc import Sequence
from pathlib import Path
from typing import TYPE_CHECKING, Literal

import pymupdf
from PIL import Image
from pydantic import BaseModel

from drill import llm
from drill.models import Asset

if TYPE_CHECKING:
    from docling_core.types.doc import DoclingDocument

PARSER_VERSION = 2  # bump when a change to the pipeline should re-parse old weeks
DPI = 200
PAD = 6  # points added around every figure box, so a crop never clips a label
PLACEHOLDER = "<!-- drill:image -->"

type Box = tuple[float, float, float, float]  # left, top, right, bottom in PDF points, origin top-left


def find_pdf(folder: Path) -> Path:
    pdfs = sorted(folder.glob("*.pdf"))
    if len(pdfs) != 1:
        raise SystemExit(f"{folder}: expected one PDF, found {len(pdfs)}")
    return pdfs[0]


def padded(box: Box, texts: Sequence[Box] = ()) -> Box:
    """The box with PAD on every side, except where a line of text sits closer than PAD above or below it: the crop
    then stops just short of that text instead of catching a sliver of it."""
    left, top, right, bottom = box
    out_top, out_bottom = top - PAD, bottom + PAD
    for t in texts:
        if t[2] <= left or t[0] >= right:  # beside the figure, not above or below it
            continue
        if t[3] <= top + 1:
            out_top = max(out_top, min(top, t[3] + 1))
        elif t[1] >= bottom - 1:
            out_bottom = min(out_bottom, max(bottom, t[1] - 1))
    return left - PAD, out_top, right + PAD, out_bottom


def crop(render: Image.Image, box: Box, texts: Sequence[Box] = ()) -> Image.Image:
    """Cut a padded figure box out of a page rendered at DPI, keeping clear of the text lines in `texts`."""
    scale = DPI / 72
    left, top, right, bottom = padded(box, texts)
    return render.crop(
        (
            max(0, round(left * scale)),
            max(0, round(top * scale)),
            min(render.width, round(right * scale)),
            min(render.height, round(bottom * scale)),
        )
    )


def encode(img: Image.Image) -> tuple[str, bytes]:
    """Lossless WebP bytes and their SHA-256, which is the asset's key and R2 file name."""
    buf = io.BytesIO()
    img.convert("RGB").save(buf, format="WEBP", lossless=True)
    data = buf.getvalue()
    return hashlib.sha256(data).hexdigest(), data


def with_placeholders(md: str, shas: list[str]) -> str:
    """Swap Docling's image placeholders, in reading order, for `[img:<sha>]`."""
    parts = md.split(PLACEHOLDER)
    if len(parts) != len(shas) + 1:
        raise ValueError(f"{len(parts) - 1} image placeholders for {len(shas)} figures")
    out = parts[0]
    for sha, part in zip(shas, parts[1:], strict=True):
        out += f"[img:{sha}]{part}"
    return out


def layout(pdf: Path, ocr: bool) -> DoclingDocument:
    # Docling takes seconds to import, so it loads only when this stage runs.
    from docling.datamodel.base_models import InputFormat
    from docling.datamodel.pipeline_options import PdfPipelineOptions
    from docling.document_converter import DocumentConverter, PdfFormatOption

    options = PdfPipelineOptions(do_ocr=ocr)
    converter = DocumentConverter(format_options={InputFormat.PDF: PdfFormatOption(pipeline_options=options)})
    return converter.convert(pdf).document


def overlap(a: Box, b: Box) -> float:
    """The share of a's area that b covers."""
    w = min(a[2], b[2]) - max(a[0], b[0])
    h = min(a[3], b[3]) - max(a[1], b[1])
    area = (a[2] - a[0]) * (a[3] - a[1])
    return max(0, w) * max(0, h) / area if area > 0 else 0


def place(md: str, anchor: str | None, sha: str) -> str:
    """Add `[img:<sha>]` as a paragraph after the one holding `anchor`: first if None, last if it can't be found."""
    if anchor is None:
        return f"[img:{sha}]\n\n{md}"
    start = md.find(anchor[-40:])  # the tail, since Docling's markdown may decorate the start
    if start < 0:
        return f"{md}\n\n[img:{sha}]"
    end = md.find("\n\n", start)
    end = len(md) if end < 0 else end
    return f"{md[:end]}\n\n[img:{sha}]{md[end:]}"


def extract(folder: Path) -> None:
    from docling_core.types.doc import ContentLayer, DocItem, PictureItem

    pdf = find_pdf(folder)
    (folder / "pages").mkdir(exist_ok=True)
    (folder / "assets").mkdir(exist_ok=True)
    source = pymupdf.open(pdf)
    ocr = any(not page.get_text().strip() for page in source)  # OCR only when a page has no text layer
    doc = layout(pdf, ocr)
    pages, figures = [], {}

    def figure(page_no: int, render: Image.Image, box: Box, texts: list[Box]) -> str:
        img = crop(render, box, texts)
        sha, data = encode(img)
        (folder / "assets" / f"{sha}.webp").write_bytes(data)
        figures.setdefault(sha, {"page": page_no, "box": [round(v, 1) for v in box], "w": img.width, "h": img.height})
        return sha

    for page_no in range(1, source.page_count + 1):
        page = source[page_no - 1]
        path = folder / "pages" / f"p{page_no:02}.png"
        page.get_pixmap(dpi=DPI).save(path)
        render = Image.open(path)
        height = doc.pages[page_no].size.height
        items = []  # (item, box, is body content) in reading order; furniture is headers, footers, logos
        for item, _ in doc.iterate_items(page_no=page_no, included_content_layers=set(ContentLayer)):
            if not isinstance(item, DocItem):
                continue
            b = next(p.bbox for p in item.prov if p.page_no == page_no).to_top_left_origin(height)
            items.append((item, (b.l, b.t, b.r, b.b), item.content_layer == ContentLayer.BODY))

        pictures = [box for item, box, _ in items if isinstance(item, PictureItem)]
        texts = [box for item, box, _ in items if not isinstance(item, PictureItem)]
        shas = [
            figure(page_no, render, box, texts) for item, box, body in items if body and isinstance(item, PictureItem)
        ]
        md = doc.export_to_markdown(
            page_no=page_no,
            image_placeholder=PLACEHOLDER,
            enable_chart_tables=False,
            escape_underscores=False,
            escape_html=False,
        )
        md = with_placeholders(md, shas)

        # Docling drops an image region it finds no text in, such as a screenshot of code when OCR is off. Catch any
        # raster image that no Docling picture covers and no text sits on (that rules out backgrounds and scanned
        # pages), and place it after the last text above it. A raster that mostly contains a Docling picture is that
        # picture with margins (a wide screenshot around a diagram), so it is skipped too.
        for info in page.get_image_info():
            x0, y0, x1, y1 = info["bbox"]
            box = (x0, y0, x1, y1)
            if min(x1 - x0, y1 - y0) < 16 or any(overlap(box, p) > 0.5 or overlap(p, box) > 0.5 for p in pictures):
                continue
            if any(overlap(t, box) > 0.5 for t in texts):
                continue
            above = [getattr(it, "text", "") for it, b, body in items if body and b[3] <= y0 + 2]
            above = [t for t in above if t]
            md = place(md, above[-1] if above else None, figure(page_no, render, box, texts))
            pictures.append(box)
        pages.append({"page": page_no, "md": md})
    source.close()

    out = {
        "pdf": pdf.name,
        "pdfSha256": hashlib.sha256(pdf.read_bytes()).hexdigest(),
        "parserVersion": PARSER_VERSION,
        "ocr": ocr,
        "pages": pages,
        "figures": figures,
    }
    (folder / "extract.json").write_text(json.dumps(out, indent=2, ensure_ascii=False) + "\n")
    print(f"extract: {len(pages)} pages, {len(figures)} figures{' (OCR on)' if ocr else ''}")


class Label(BaseModel):
    kind: Literal["text", "diagram", "mixed"]
    text: str


def assets(folder: Path) -> None:
    figures = json.loads((folder / "extract.json").read_text())["figures"]
    out = {}
    for sha, fig in figures.items():
        label = llm.ask("label", [llm.image(folder / "assets" / f"{sha}.webp")], Label)
        out[sha] = Asset(kind=label.kind, text=label.text, w=fig["w"], h=fig["h"]).model_dump()
    (folder / "assets.json").write_text(json.dumps(out, indent=2, ensure_ascii=False) + "\n")
    print(f"assets: labelled {len(out)} figures")
