"""
File Generator — converts AI Markdown responses into downloadable Office files.
Supports: .docx (Word), .xlsx (Excel), .pptx (PowerPoint)
"""
import re
import io


# ══════════════════════════════ Word (.docx) ══════════════════════════════════
def generate_docx(content: str, title: str = "SmartDoc AI Report") -> bytes:
    from docx import Document
    from docx.shared import Pt, RGBColor, Inches
    from docx.enum.text import WD_ALIGN_PARAGRAPH

    doc = Document()

    # Page margins
    for section in doc.sections:
        section.top_margin    = Inches(1)
        section.bottom_margin = Inches(1)
        section.left_margin   = Inches(1.2)
        section.right_margin  = Inches(1.2)

    # Title
    t = doc.add_heading(title, 0)
    t.alignment = WD_ALIGN_PARAGRAPH.CENTER
    doc.add_paragraph()  # spacer

    lines = content.split("\n")
    for line in lines:
        raw = line.rstrip()
        if not raw:
            continue

        if raw.startswith("### "):
            doc.add_heading(_clean_md(raw[4:]), level=3)
        elif raw.startswith("## "):
            doc.add_heading(_clean_md(raw[3:]), level=2)
        elif raw.startswith("# "):
            doc.add_heading(_clean_md(raw[2:]), level=1)
        elif raw.startswith("- ") or raw.startswith("* "):
            p = doc.add_paragraph(_clean_md(raw[2:]), style="List Bullet")
        elif re.match(r"^\d+\.\s", raw):
            text = re.sub(r"^\d+\.\s", "", raw)
            doc.add_paragraph(_clean_md(text), style="List Number")
        elif raw.startswith("|") and "---" not in raw:
            # Table row — simple paragraph with tab-separated values
            cells = [c.strip() for c in raw.strip("|").split("|")]
            doc.add_paragraph("  |  ".join(_clean_md(c) for c in cells))
        elif raw.startswith("```"):
            pass  # skip code fences
        else:
            p = doc.add_paragraph()
            _add_inline_md(p, raw)

    buf = io.BytesIO()
    doc.save(buf)
    return buf.getvalue()


def _clean_md(text: str) -> str:
    """Strip Markdown bold/italic/code markers."""
    text = re.sub(r"\*\*(.+?)\*\*", r"\1", text)
    text = re.sub(r"\*(.+?)\*",     r"\1", text)
    text = re.sub(r"`(.+?)`",       r"\1", text)
    return text.strip()


def _add_inline_md(para, text: str):
    """Add a paragraph run with bold support."""
    from docx.shared import Pt
    parts = re.split(r"(\*\*.*?\*\*)", text)
    for part in parts:
        if part.startswith("**") and part.endswith("**"):
            run = para.add_run(part[2:-2])
            run.bold = True
        else:
            clean = re.sub(r"\*(.+?)\*", r"\1", part)
            clean = re.sub(r"`(.+?)`",   r"\1", clean)
            para.add_run(clean)


# ══════════════════════════════ Excel (.xlsx) ═════════════════════════════════
def generate_xlsx(content: str, title: str = "SmartDoc AI Data") -> bytes:
    import openpyxl
    from openpyxl.styles import Font, PatternFill, Alignment

    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = title[:31]  # sheet name max 31 chars

    HEADER_FILL = PatternFill("solid", fgColor="1F4E79")
    HEADER_FONT = Font(color="FFFFFF", bold=True, size=11)
    TITLE_FONT  = Font(bold=True, size=13, color="1F4E79")
    ACCENT_FONT = Font(bold=True, size=12, color="2E75B6")
    WRAP_ALIGN  = Alignment(wrap_text=True, vertical="top")

    row = 1
    # Spreadsheet title
    ws.cell(row=row, column=1, value=title).font = Font(bold=True, size=14, color="1F4E79")
    ws.row_dimensions[row].height = 24
    row += 2

    in_table = False
    table_header_written = False

    for line in content.split("\n"):
        line = line.rstrip()
        if not line:
            if in_table:
                in_table = False
                table_header_written = False
                row += 1
            continue

        # Section heading
        if re.match(r"^#{1,3} ", line):
            in_table = False
            table_header_written = False
            heading = _clean_md(re.sub(r"^#{1,3} ", "", line))
            ws.cell(row=row, column=1, value=heading).font = ACCENT_FONT
            ws.row_dimensions[row].height = 20
            row += 1

        # Markdown table row
        elif line.startswith("|") and "|" in line[1:]:
            if "---" in line:
                continue  # separator row
            cells = [_clean_md(c.strip()) for c in line.strip("|").split("|")]
            if not in_table:
                in_table = True
                table_header_written = False

            if not table_header_written:
                # Header row
                for col, val in enumerate(cells, 1):
                    c = ws.cell(row=row, column=col, value=val)
                    c.fill = HEADER_FILL
                    c.font = HEADER_FONT
                    c.alignment = WRAP_ALIGN
                table_header_written = True
            else:
                for col, val in enumerate(cells, 1):
                    c = ws.cell(row=row, column=col, value=_try_number(val))
                    c.alignment = WRAP_ALIGN
            row += 1

        # Bullet point
        elif line.startswith("- ") or line.startswith("* "):
            in_table = False
            text = _clean_md(line[2:])
            ws.cell(row=row, column=1, value="•").font = Font(color="2E75B6")
            ws.cell(row=row, column=2, value=text).alignment = WRAP_ALIGN
            row += 1

        # Numbered list
        elif re.match(r"^\d+\.\s", line):
            in_table = False
            num   = re.match(r"^(\d+)\.", line).group(1)
            text  = _clean_md(re.sub(r"^\d+\.\s", "", line))
            ws.cell(row=row, column=1, value=num + ".").font = Font(bold=True)
            ws.cell(row=row, column=2, value=text).alignment = WRAP_ALIGN
            row += 1

        # Regular text
        elif not line.startswith("```"):
            text = _clean_md(line)
            if text:
                c = ws.cell(row=row, column=1, value=text)
                c.alignment = Alignment(wrap_text=True)
                row += 1

    # Auto-size columns (cap at 60)
    for col in ws.columns:
        letter = col[0].column_letter
        max_w = max((len(str(cell.value)) for cell in col if cell.value), default=8)
        ws.column_dimensions[letter].width = min(max_w + 4, 60)

    buf = io.BytesIO()
    wb.save(buf)
    return buf.getvalue()


def _try_number(val: str):
    """Try to convert a string to int or float."""
    try:
        return int(val.replace(",", ""))
    except ValueError:
        pass
    try:
        return float(val.replace(",", ""))
    except ValueError:
        return val


# ══════════════════════════════ PowerPoint (.pptx) ═══════════════════════════
def generate_pptx(content: str, title: str = "SmartDoc AI Presentation") -> bytes:
    from pptx import Presentation
    from pptx.util import Inches, Pt
    from pptx.dml.color import RGBColor
    from pptx.enum.text import PP_ALIGN

    prs = Presentation()
    prs.slide_width  = Inches(13.33)
    prs.slide_height = Inches(7.5)

    # Colour palette
    DARK   = RGBColor(0x0F, 0x17, 0x2A)
    ACCENT = RGBColor(0x5B, 0x8D, 0xFF)
    WHITE  = RGBColor(0xFF, 0xFF, 0xFF)
    LIGHT  = RGBColor(0xCC, 0xD6, 0xF1)
    GOLD   = RGBColor(0xF5, 0x9E, 0x0B)

    BLANK = prs.slide_layouts[6]

    def bg(slide):
        fill = slide.background.fill
        fill.solid()
        fill.fore_color.rgb = DARK

    def accent_bar(slide, color=ACCENT):
        sh = slide.shapes.add_shape(1, Inches(0), Inches(0), Inches(13.33), Inches(0.09))
        sh.fill.solid(); sh.fill.fore_color.rgb = color
        sh.line.fill.background()

    def textbox(slide, left, top, width, height, text, size, bold=False, color=WHITE, align=PP_ALIGN.LEFT):
        tb = slide.shapes.add_textbox(Inches(left), Inches(top), Inches(width), Inches(height))
        tf = tb.text_frame; tf.word_wrap = True
        p  = tf.paragraphs[0]; p.alignment = align
        run = p.add_run(); run.text = text
        run.font.size = Pt(size); run.font.bold = bold; run.font.color.rgb = color
        return tb

    # ── Title slide ───────────────────────────────────────────────────────
    s = prs.slides.add_slide(BLANK); bg(s)
    accent_bar(s, GOLD)
    textbox(s, 1, 2.2, 11.3, 2, title,              46, bold=True,  align=PP_ALIGN.CENTER)
    textbox(s, 1, 4.5, 11.3, 1, "Generated by SmartDoc AI — 100% Free",
            22, color=ACCENT, align=PP_ALIGN.CENTER)

    # ── Parse slides ──────────────────────────────────────────────────────
    slides_data = []   # list of (title, [bullets])
    cur_title   = ""
    cur_bullets = []

    for line in content.split("\n"):
        line = line.rstrip()
        if not line:
            continue

        if re.match(r"^#{1,2} ", line):
            if cur_title and cur_bullets:
                slides_data.append((cur_title, cur_bullets[:]))
            cur_title   = _clean_md(re.sub(r"^#{1,2} ", "", line))
            cur_bullets = []
        elif line.startswith("### "):
            cur_bullets.append("📌 " + _clean_md(line[4:]))
        elif line.startswith("- ") or line.startswith("* "):
            cur_bullets.append(_clean_md(line[2:]))
        elif re.match(r"^\d+\.\s", line):
            cur_bullets.append(_clean_md(re.sub(r"^\d+\.\s", "", line)))
        elif not line.startswith("|") and not line.startswith("```"):
            text = _clean_md(line)
            if text:
                if not cur_title:
                    cur_title = text[:80]
                else:
                    cur_bullets.append(text[:160])

    if cur_title and cur_bullets:
        slides_data.append((cur_title, cur_bullets))

    # ── Content slides ────────────────────────────────────────────────────
    for slide_title, bullets in slides_data:
        s = prs.slides.add_slide(BLANK); bg(s)
        accent_bar(s)
        textbox(s, 0.5, 0.2, 12, 1.1, slide_title, 34, bold=True)

        # Bullets
        tb = s.shapes.add_textbox(Inches(0.5), Inches(1.5), Inches(12), Inches(5.7))
        tf = tb.text_frame; tf.word_wrap = True
        first = True
        for bullet in bullets[:9]:
            if first:
                p = tf.paragraphs[0]; first = False
            else:
                p = tf.add_paragraph()
            p.space_before = Pt(8)
            run = p.add_run()
            run.text = f"▸  {bullet}"
            run.font.size  = Pt(20)
            run.font.color.rgb = LIGHT

    # ── Thank-you slide ───────────────────────────────────────────────────
    s = prs.slides.add_slide(BLANK); bg(s)
    accent_bar(s, GOLD)
    textbox(s, 1, 2.8, 11.3, 1.5, "Thank You!",          48, bold=True, align=PP_ALIGN.CENTER)
    textbox(s, 1, 4.6, 11.3, 1,   "Generated by SmartDoc AI — 100% Free",
            22, color=ACCENT, align=PP_ALIGN.CENTER)

    buf = io.BytesIO()
    prs.save(buf)
    return buf.getvalue()
