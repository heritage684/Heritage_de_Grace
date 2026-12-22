import json
from pathlib import Path
from html.parser import HTMLParser

ROOT = Path(__file__).resolve().parent.parent

BOOK_PATH = ROOT / "livres/souverainete-de-dieu/index.html"

OUTPUT_PATH = ROOT / "search-texts.json"

BOOK_TITLE = "La souveraineté de Dieu"
BOOK_AUTHOR = "Arthur W. Pink"

BOOK_URL = "/Heritage_de_Grace/livres/souverainete-de-dieu/"


class ChapterParser(HTMLParser):

    def __init__(self):
        super().__init__(convert_charrefs=True)

        self.chapters = []
        self.current = None
        self.section_depth = 0
        self.copy_depth = 0

    def handle_starttag(self, tag, attrs):

        attributes = dict(attrs)
        classes = attributes.get("class", "").split()

        if tag == "section" and "chapter" in classes:

            self.current = {
                "id": attributes.get("id", ""),
                "chapter": attributes.get("data-title", ""),
                "text": []
            }

            self.section_depth = 1
            self.copy_depth = 0
            return

        if self.current is None:
            return

        if tag == "section":
            self.section_depth += 1

        if tag == "div" and "chapter-copy" in classes:
            self.copy_depth = 1

        elif self.copy_depth > 0 and tag not in (
            "br", "img", "hr", "input", "meta", "link"
        ):
            self.copy_depth += 1

    def handle_data(self, data):

        if self.current and self.copy_depth > 0:

            text = data.strip()

            if text:
                self.current["text"].append(text)

    def handle_endtag(self, tag):

        if self.current is None:
            return

        if self.copy_depth > 0 and tag not in (
            "br", "img", "hr", "input", "meta", "link"
        ):
            self.copy_depth -= 1

        if tag == "section":

            self.section_depth -= 1

            if self.section_depth == 0:

                self.chapters.append(self.current)
                self.current = None
                self.copy_depth = 0


parser = ChapterParser()

with open(BOOK_PATH, "r", encoding="utf-8") as file:
    parser.feed(file.read())

results = []

for chapter in parser.chapters:

    text = " ".join(chapter["text"])

    if not text or "Contenu à ajouter" in text:
        continue

    results.append({
        "title": BOOK_TITLE,
        "author": BOOK_AUTHOR,
        "chapter": chapter["chapter"],
        "text": text,
        "url": BOOK_URL + "#" + chapter["id"]
    })

with open(OUTPUT_PATH, "w", encoding="utf-8") as file:
    json.dump(results, file, ensure_ascii=False, indent=2)

print(f"{len(results)} chapitres indexés.")
