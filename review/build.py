import io, os

BASE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(BASE, "src")
parts = ["head.html", "data_core.js", "data_cloze.js", "data_text.js", "data_trans.js", "data_writing.js", "app.js"]
out = []
for name in parts:
    with io.open(os.path.join(SRC, name), "r", encoding="utf-8") as f:
        out.append(f.read())
out.append("\n</script>\n</body>\n</html>\n")
with io.open(os.path.join(BASE, "index.html"), "w", encoding="utf-8") as f:
    f.write("".join(out))
print("built", os.path.join(BASE, "index.html"), os.path.getsize(os.path.join(BASE, "index.html")))
