import hashlib
import io

import pytest
from PIL import Image, ImageChops

from drill.extract import DPI, PAD, crop, encode, overlap, padded, place, with_placeholders

SHA_A, SHA_B = "a" * 64, "b" * 64


def page_render() -> Image.Image:
    # An A4 page at DPI, with a black square drawn over (72, 72)-(144, 144) in points.
    scale = DPI / 72
    img = Image.new("RGB", (round(595 * scale), round(842 * scale)), "white")
    img.paste("black", (round(72 * scale), round(72 * scale), round(144 * scale), round(144 * scale)))
    return img


def test_crop_pads_the_box_and_scales_points_to_pixels():
    img = crop(page_render(), (72, 72, 144, 144))
    side = round((144 + PAD) * DPI / 72) - round((72 - PAD) * DPI / 72)
    assert img.size == (side, side)
    assert img.getpixel((0, 0)) == (255, 255, 255)  # the padding is page background
    assert img.getpixel((side // 2, side // 2)) == (0, 0, 0)


def test_crop_clamps_to_the_page():
    render = page_render()
    img = crop(render, (0, 0, 595, 842))
    assert img.size == render.size


def test_encode_is_lossless_webp_keyed_by_its_sha256():
    img = crop(page_render(), (60, 60, 160, 160))
    sha, data = encode(img)
    assert data[:4] == b"RIFF" and data[8:12] == b"WEBP"
    assert sha == hashlib.sha256(data).hexdigest()
    assert encode(img) == (sha, data)  # same crop, same key: recycled figures dedupe
    with Image.open(io.BytesIO(data)) as decoded:
        assert ImageChops.difference(decoded.convert("RGB"), img).getbbox() is None


def test_with_placeholders_keeps_reading_order():
    md = "Stem\n\n<!-- drill:image -->\n\n(a) <!-- drill:image -->"
    assert with_placeholders(md, [SHA_A, SHA_B]) == f"Stem\n\n[img:{SHA_A}]\n\n(a) [img:{SHA_B}]"


def test_with_placeholders_rejects_a_count_mismatch():
    with pytest.raises(ValueError, match="1 image placeholders for 2 figures"):
        with_placeholders("<!-- drill:image -->", [SHA_A, SHA_B])


def test_place_puts_a_missed_figure_after_the_text_above_it():
    md = "## Question 2\n\nWhat does the function below return?\n\n## Answer"
    placed = place(md, "What does the function below return?", SHA_A)
    assert placed == f"## Question 2\n\nWhat does the function below return?\n\n[img:{SHA_A}]\n\n## Answer"
    assert place(md, None, SHA_A).startswith(f"[img:{SHA_A}]\n\n")
    assert place(md, "text that is not on the page", SHA_A).endswith(f"\n\n[img:{SHA_A}]")


def test_overlap_is_the_share_of_the_first_box_covered():
    assert overlap((0, 0, 10, 10), (0, 0, 10, 10)) == 1
    assert overlap((0, 0, 10, 10), (5, 0, 20, 10)) == 0.5
    assert overlap((0, 0, 10, 10), (20, 20, 30, 30)) == 0


def test_padding_stops_short_of_text_just_above_or_below():
    figure = (46.5, 102.0, 207.0, 320.2)  # Week 5's graph, whose caption line ends at 100.4
    caption, beside, below = (46.5, 87.1, 177.7, 100.4), (300.0, 90.0, 400.0, 101.0), (60.0, 322.0, 200.0, 335.0)
    assert padded(figure) == (40.5, 96.0, 213.0, 326.2)
    assert padded(figure, [caption, beside, below]) == (40.5, 101.4, 213.0, 321.0)


def test_a_raster_wrapping_a_picture_overlaps_it_from_both_sides():
    raster, picture = (46.5, 102.0, 549.8, 363.8), (189.8, 113.4, 427.0, 354.6)  # Week 5 page 10
    assert overlap(raster, picture) < 0.5 < overlap(picture, raster)
