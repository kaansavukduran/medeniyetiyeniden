"""Render the technical edition from the same chapter records as the interactive book.

The edition uses the book's own typefaces (public/fonts, SIL OFL 1.1): Source Serif 4 for the text and
IBM Plex Sans Condensed for labels, as in src/tokens.css. They ship as woff2 files split into a latin and
a latin-ext subset; ReportLab reads TrueType, so each weight is unpacked and its two subsets merged into
one font in a temporary folder (fontTools with brotli). Turkish needs both subsets: ı is in latin,
ğ ş İ are in latin-ext.
"""
from html import escape
from pathlib import Path
from sys import argv, exit
from tempfile import TemporaryDirectory
import json

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (CondPageBreak, Flowable, Image, KeepTogether, PageBreak, Paragraph, SimpleDocTemplate, Spacer,
                                Table, TableStyle)

try:
    from fontTools.merge import Merger
    from fontTools.ttLib import TTFont as FontFile
except ImportError:
    exit("Teknik kitap için fontTools ve brotli gerekir: python3 -m pip install fonttools brotli")

book = json.loads(Path(argv[1]).read_text())
fonts = Path("public/fonts")

# Colours of the light theme (src/tokens.css): ink, muted, line, accent (green) and signal (red, safety only).
ink = colors.HexColor("#1c2520")
muted = colors.HexColor("#5a5546")
line = colors.HexColor("#d6cbb0")
accent = colors.HexColor("#2c5a44")
signal = colors.HexColor("#a8352a")


def register(folder):
    """Unpack and merge each weight, then register the two families for <b> and <i> in paragraphs."""
    faces = {
        "Text": ("source-serif-4", "400-normal"),
        "TextItalic": ("source-serif-4", "400-italic"),
        "TextSemi": ("source-serif-4", "600-normal"),
        "TextBold": ("source-serif-4", "700-normal"),
        "Label": ("ibm-plex-sans-condensed", "400-normal"),
        "LabelBold": ("ibm-plex-sans-condensed", "600-normal"),
    }
    for name, (family, weight) in faces.items():
        parts = []
        for subset in ("latin", "latin-ext"):
            font = FontFile(str(fonts / f"{family}-{subset}-{weight}.woff2"))
            font.flavor = None
            path = Path(folder) / f"{family}-{subset}-{weight}.ttf"
            font.save(str(path))
            parts.append(str(path))
        merged = Merger().merge(parts)
        path = Path(folder) / f"{name}.ttf"
        merged.save(str(path))
        pdfmetrics.registerFont(TTFont(name, str(path)))
    pdfmetrics.registerFontFamily("Text", normal="Text", bold="TextBold", italic="TextItalic", boldItalic="TextBold")
    pdfmetrics.registerFontFamily("Label", normal="Label", bold="LabelBold", italic="Label", boldItalic="LabelBold")
    # Styles that start in a heavier face still need a family, so <b> and <font> inside them resolve.
    for name, bold in (("TextSemi", "TextBold"), ("TextBold", "TextBold"), ("TextItalic", "TextBold"), ("LabelBold", "LabelBold")):
        pdfmetrics.registerFontFamily(name, normal=name, bold=bold, italic=name, boldItalic=bold)


# Paragraphs resolve their fonts when they are built, so the fonts are registered first.
unpacked = TemporaryDirectory()
register(unpacked.name)


par = ParagraphStyle("body", fontName="Text", textColor=ink, fontSize=10.5, leading=15.2, spaceAfter=6, allowWidows=0, allowOrphans=0)
item = ParagraphStyle("item", parent=par, leftIndent=14, firstLineIndent=-14, spaceAfter=4)
cover = ParagraphStyle("cover", fontName="TextBold", textColor=ink, fontSize=36, leading=42, spaceAfter=16)
subtitle = ParagraphStyle("subtitle", fontName="TextSemi", textColor=accent, fontSize=17, leading=22, spaceAfter=14)
heading = ParagraphStyle("heading", fontName="TextBold", textColor=ink, fontSize=20, leading=25, spaceAfter=8, keepWithNext=True)
chapter_line = ParagraphStyle("chapter", fontName="LabelBold", textColor=accent, fontSize=10, leading=13, spaceAfter=4, keepWithNext=True)
chapter_title = ParagraphStyle("chapter-title", fontName="TextBold", textColor=ink, fontSize=26, leading=31, spaceAfter=8, keepWithNext=True)
label = ParagraphStyle("label", fontName="LabelBold", textColor=accent, fontSize=10.5, leading=14, spaceBefore=8, spaceAfter=3, keepWithNext=True)
small = ParagraphStyle("small", fontName="Label", textColor=muted, fontSize=9.5, leading=13, spaceAfter=4)
toc = ParagraphStyle("toc", fontName="Text", textColor=ink, fontSize=11, leading=17)
cell = ParagraphStyle("cell", fontName="Label", textColor=ink, fontSize=9, leading=11.5)
head_cell = ParagraphStyle("head-cell", parent=cell, fontName="LabelBold")
stop_label = ParagraphStyle("stop-label", fontName="LabelBold", textColor=signal, fontSize=10, leading=13, spaceAfter=2)


class Rule(Flowable):
    """The field manual's heavy rule over a chapter or page title."""

    def __init__(self, weight=2, color=ink, space=4):
        super().__init__()
        self.weight, self.color, self.space = weight, color, space

    def wrap(self, width, height):
        self.width = width
        return width, self.weight + self.space

    def draw(self):
        self.canv.setStrokeColor(self.color)
        self.canv.setLineWidth(self.weight)
        self.canv.line(0, self.space, self.width, self.space)


class Bookmark(Paragraph):
    def __init__(self, text, outline, anchor, style, level=0):
        super().__init__(text, style)
        self.outline = outline
        self.anchor = anchor
        self.level = level


class BookDocument(SimpleDocTemplate):
    def afterFlowable(self, flowable):
        if isinstance(flowable, Bookmark):
            self.canv.bookmarkPage(flowable.anchor)
            self.canv.addOutlineEntry(flowable.outline, flowable.anchor, flowable.level)


def source_link(source):
    url = escape(source["url"], quote=True)
    return Paragraph(f'<link href="{url}" color="#2c5a44"><u>{escape(source["label"])}</u></link>', small)


def boxed(title, text):
    """Stop condition and safety: a plain signal-coloured frame, no fill (src/tokens.css, v1.10.0)."""
    body = [Paragraph(escape(title), stop_label), Paragraph(escape(text), par)]
    box = Table([[body]], colWidths=["100%"])
    box.setStyle(TableStyle([("BOX", (0, 0), (-1, -1), 1, signal), ("LEFTPADDING", (0, 0), (-1, -1), 8),
                             ("RIGHTPADDING", (0, 0), (-1, -1), 8), ("TOPPADDING", (0, 0), (-1, -1), 6), ("BOTTOMPADDING", (0, 0), (-1, -1), 2)]))
    return KeepTogether([Spacer(1, 4), box, Spacer(1, 6)])


def bom(parts):
    rows = [[Paragraph(text, head_cell) for text in ("Parça", "Yol", "Adet", "Piyasadaki adı ya da ana malzeme")]]
    rows += [[Paragraph(escape(part[key]), cell) for key in ("name", "path", "qty", "short")] for part in parts]
    table = Table(rows, colWidths=[52 * mm, 22 * mm, 14 * mm, None], repeatRows=1)
    table.setStyle(TableStyle([
        ("LINEABOVE", (0, 0), (-1, 0), 1.6, ink), ("LINEBELOW", (0, 0), (-1, 0), .8, ink),
        ("LINEBELOW", (0, 1), (-1, -1), .5, line), ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 3), ("RIGHTPADDING", (0, 0), (-1, -1), 3),
        ("TOPPADDING", (0, 0), (-1, -1), 3), ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
    ]))
    return table


def decorate(canvas, doc):
    width, height = A4
    canvas.setFillColor(muted)
    canvas.setFont("LabelBold", 8.5)
    canvas.drawString(19 * mm, height - 13 * mm, "FRAGARIA INTERACTIVE  /  TEKNİK EL KİTABI")
    canvas.setFont("Label", 8.5)
    canvas.drawRightString(width - 19 * mm, 11 * mm, f'v{book["version"]}  ·  {doc.page}')
    canvas.setStrokeColor(line)
    canvas.setLineWidth(.6)
    canvas.line(19 * mm, height - 15.5 * mm, width - 19 * mm, height - 15.5 * mm)


story = [
    Spacer(1, 10 * mm),
    Rule(3),
    Paragraph(escape(book["title"]), cover),
    Paragraph("İlk gözlemden yapay zekâya", subtitle),
    Paragraph(f'Teknik edisyon · Sürüm {escape(book["version"])}', small),
    Spacer(1, 4 * mm),
    Paragraph(escape(book["intro"]), par),
    Paragraph(escape(book["benchNote"]), par),
    Spacer(1, 6 * mm),
    Paragraph("İçindekiler", label),
    Rule(1, ink, 2),
]
for number, chapter in enumerate(book["chapters"], 1):
    anchor = escape(chapter["id"], quote=True)
    story.append(Paragraph(f'<font name="LabelBold" color="#2c5a44">{number}</font>   <link href="#{anchor}">{escape(chapter["title"])}</link>', toc))

for number, chapter in enumerate(book["chapters"], 1):
    for index, page in enumerate(chapter["pages"]):
        story.append(PageBreak())
        if index == 0:
            story.extend([Rule(3, ink, 6), Paragraph(f"Bölüm {number}", chapter_line),
                          Bookmark(escape(chapter["title"]), f'{number}. {chapter["title"]}', chapter["id"], chapter_title),
                          Paragraph(escape(chapter["description"]), par)])
            route = book["routes"].get(chapter["id"])
            if route:
                for key, title in [("before", "Önce öğren"), ("result", "Kuracağın düzen"), ("upkeep", "Bakım"), ("after", "Sonraki uygulamalar")]:
                    if route[key]:
                        story.append(Paragraph(f'<font name="LabelBold" color="#2c5a44">{title}</font>  {escape(route[key])}', small))
            story.append(Spacer(1, 8 * mm))
        anchor = chapter["id"] + "/" + page["id"]
        section = f"{number}.{index + 1}"
        story.extend([
            Rule(2, ink, 5),
            Bookmark(f'<font color="#2c5a44">{section}</font>  {escape(page["title"])}', f'{section} {page["title"]}', anchor, heading, 1),
            Paragraph(escape(page["lesson"]), par),
        ])
        card = page["card"]
        story.append(boxed("Durma koşulu", card["stop"]))
        story.extend([Paragraph("Gerekenler", label), Paragraph(escape(card["materials"]), par), Paragraph("Adımlar", label)])
        story.extend(Paragraph(f"{step}.&nbsp;&nbsp;{escape(text)}", item) for step, text in enumerate(card["steps"], 1))
        for title, content in [("Kurulmuş örnek", page["example"]), ("Çalışan düzende gözleyeceğin şey", card["measure"]), ("Sorun çıkarsa", card["troubleshoot"])]:
            story.extend([Paragraph(title, label), Paragraph(escape(content), par)])
        for diagram in page.get("diagrams", []):
            story.append(KeepTogether([
                Spacer(1, 4),
                Image(str(Path("public/art/diagrams") / diagram["image"]), width=150 * mm, height=22.3 * mm),
                Paragraph(escape(diagram["caption"]), small),
            ]))
        if "history" in page:
            story.extend([Paragraph("Tarihten bir not", label), Paragraph(escape(page["history"]["text"]), par), source_link(page["history"]["source"])])
        if page.get("sources"):
            story.extend([Paragraph("Kaynaklar", label)] + [source_link(source) for source in page["sources"]])
        bench = page.get("bench")
        if bench:
            story.extend([CondPageBreak(60 * mm), Spacer(1, 4 * mm), Rule(1, ink, 3),
                          Paragraph(f'<font color="#2c5a44">{section}</font>  Kendin dene düzeneği', ParagraphStyle("bench", parent=heading, fontSize=14, leading=18)),
                          Paragraph("Malzeme listesi", label), bom(bench["parts"])])
            if bench["tools"]:
                story.append(Paragraph(f'<font name="LabelBold">Araçlar</font>  {escape(", ".join(bench["tools"]))}', small))
            story.extend([Paragraph("Montaj sırası", label),
                          Paragraph(f'<font name="LabelBold">Gerekenler</font>  {escape(", ".join(bench["needs"]))}', small)])
            for step, entry in enumerate(bench["steps"], 1):
                placed = f' <font name="Label" size="9" color="#5a5546">({escape(", ".join(entry["parts"]))})</font>' if entry["parts"] else ""
                story.append(Paragraph(f"{step}.&nbsp;&nbsp;{escape(entry['text'])}{placed}", item))
            story.extend([Paragraph("Kontrol", label), Paragraph(escape(bench["check"]), par)])
            for text in bench["safety"]:
                story.append(boxed("Güvenlik", text))

if book.get("timeline"):
    story.extend([PageBreak(), Rule(3, ink, 6), Bookmark("Seçili teknoloji kronolojisi", "Seçili teknoloji kronolojisi", "kronoloji", chapter_title),
                  Paragraph(escape(book["timelineIntro"]), par)])
    for chapter, date, event, url in book["timeline"]:
        story.append(KeepTogether([
            Paragraph(escape(date), label),
            Paragraph(escape(event), par),
            source_link({"label": f"Kaynak · Bölüm {chapter}", "url": url}),
        ]))
story.extend([Spacer(1, 6 * mm), Rule(1, ink, 3), Paragraph("Uyarlama kaynakları", label), Paragraph(escape(book["origins"]), par),
              Paragraph(escape(book["fontsNote"]), small)])

doc = BookDocument(argv[2], pagesize=A4, title=book["title"], subject="Türkçe teknik edisyon", author="Fragaria Interactive",
                   leftMargin=19 * mm, rightMargin=19 * mm, topMargin=21 * mm, bottomMargin=18 * mm)
doc.build(story, onFirstPage=decorate, onLaterPages=decorate)
unpacked.cleanup()
