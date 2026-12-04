"""Render the technical edition from the same chapter records as the game."""
from html import escape
from pathlib import Path
from sys import argv
import json

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Image, KeepTogether, PageBreak, Paragraph, SimpleDocTemplate, Spacer

book = json.loads(Path(argv[1]).read_text())
font_dir = Path("/usr/share/fonts/truetype/dejavu")
for name, file in (
    ("Reading", "DejaVuSerif"),
    ("Title", "DejaVuSans-Bold"),
    ("Label", "DejaVuSans"),
):
    pdfmetrics.registerFont(TTFont(name, str(font_dir / (file + ".ttf"))))

ink = colors.HexColor("#253c31")
accent = colors.HexColor("#315d49")
par = ParagraphStyle("body", fontName="Reading", textColor=ink, fontSize=10.8, leading=15.5, spaceAfter=8, allowWidows=0, allowOrphans=0)
heading = ParagraphStyle("heading", fontName="Title", textColor=ink, fontSize=23, leading=28, spaceAfter=14, keepWithNext=True)
sub = ParagraphStyle("sub", fontName="Title", textColor=accent, fontSize=12, leading=16, spaceBefore=8, spaceAfter=5, keepWithNext=True)
small = ParagraphStyle("small", fontName="Label", textColor=accent, fontSize=9, leading=13, spaceAfter=6)
cover = ParagraphStyle("cover", fontName="Title", textColor=ink, fontSize=39, leading=47, spaceAfter=22)


class Bookmark(Paragraph):
    def __init__(self, title, anchor, style, level=0):
        super().__init__(escape(title), style)
        self.anchor = anchor
        self.level = level


class BookDocument(SimpleDocTemplate):
    def afterFlowable(self, flowable):
        if isinstance(flowable, Bookmark):
            self.canv.bookmarkPage(flowable.anchor)
            self.canv.addOutlineEntry(flowable.getPlainText(), flowable.anchor, flowable.level)


def source_link(source):
    url = escape(source["url"], quote=True)
    return Paragraph(f'<link href="{url}"><u>{escape(source["label"])}</u></link>', small)


def decorate(canvas, doc):
    canvas.setFillColor(accent)
    canvas.setFont("Label", 9)
    width, height = A4
    canvas.drawString(20 * mm, height - 13 * mm, "FRAGARIA INTERACTIVE  /  TEKNİK EL KİTABI")
    canvas.drawRightString(width - 20 * mm, 12 * mm, f'v{book["version"]}  ·  {doc.page}')
    canvas.setStrokeColor(colors.HexColor("#d2dfd3"))
    canvas.line(20 * mm, height - 16 * mm, width - 20 * mm, height - 16 * mm)


story = [
    Spacer(1, 12 * mm),
    Paragraph(escape(book["title"]), cover),
    Paragraph("İlk gözlemden yapay zekâya", heading),
    Paragraph(escape(book["intro"]), par),
    Spacer(1, 8 * mm),
    Paragraph("İçindekiler", sub),
]
for index, chapter in enumerate(book["chapters"], 1):
    label = escape(f'{index:02d}  {chapter["title"]}')
    anchor = escape(chapter["id"], quote=True)
    story.append(Paragraph(f'<link href="#{anchor}"><u>{label}</u></link>', par))

for chapter in book["chapters"]:
    for index, page in enumerate(chapter["pages"]):
        story.append(PageBreak())
        if index == 0:
            story.append(Bookmark(chapter["title"], chapter["id"], sub))
            story.append(Paragraph(escape(chapter["description"]), small))
            route = book["routes"].get(chapter["id"])
            if route:
                for key, label in [("before", "Önce öğren"), ("result", "Kuracağın düzen"), ("upkeep", "Bakım"), ("after", "Sonraki uygulamalar")]:
                    if route[key]:
                        story.append(Paragraph(f"<b>{label}</b> {escape(route[key])}", small))
        anchor = chapter["id"] + "/" + page["id"]
        story.extend([Bookmark(page["title"], anchor, heading, 1), Paragraph(escape(page["lesson"]), par)])
        card = page["card"]
        for label, content in [("Gerekenler", card["materials"]), ("Adımlar", card["steps"]), ("Kurulmuş örnek", page["example"]), ("Çalışan düzende gözleyeceğin şey", card["measure"]), ("Sorun çıkarsa", card["troubleshoot"]), ("Durma koşulu", card["stop"])]:
            story.append(Paragraph(label, sub))
            if isinstance(content, list):
                for step, line in enumerate(content, 1):
                    story.append(Paragraph(f"{step}. {escape(line)}", par))
            else:
                story.append(Paragraph(escape(content), par))
        for diagram in page.get("diagrams", []):
            story.append(KeepTogether([
                Image(str(Path("public/art/diagrams") / diagram["image"]), width=150 * mm, height=22.3 * mm),
                Paragraph(escape(diagram["caption"]), small),
            ]))
        if "history" in page:
            story.extend([Paragraph("Tarihten bir not", sub), Paragraph(escape(page["history"]["text"]), par), source_link(page["history"]["source"])])
        if page.get("sources"):
            story.append(Spacer(1, 4))
            story.extend(source_link(source) for source in page["sources"])

if book.get("timeline"):
    story.extend([PageBreak(), Bookmark("Seçili teknoloji kronolojisi", "kronoloji", heading), Paragraph(escape(book["timelineIntro"]), par)])
    for chapter, date, event, url in book["timeline"]:
        story.append(KeepTogether([
            Paragraph(escape(date), sub),
            Paragraph(escape(event), par),
            source_link({"label": f"Kaynak · Bölüm {chapter}", "url": url}),
        ]))
    story.extend([Paragraph("Uyarlama kaynakları", sub), Paragraph(escape(book["origins"]), par)])

doc = BookDocument(argv[2], pagesize=A4, title=book["title"], subject="Türkçe teknik edisyon", author="Fragaria Interactive", leftMargin=19 * mm, rightMargin=19 * mm, topMargin=21 * mm, bottomMargin=17 * mm)
doc.build(story, onFirstPage=decorate, onLaterPages=decorate)
