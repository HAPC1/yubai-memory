import pymupdf
import sys

pdf_path = r'D:/hermers/hermes_portable/.hermes/hermes-web-ui/upload/default/0c271bbc4b9109f2.pdf'
d = pymupdf.open(pdf_path)
print(f'Pages: {d.page_count}')
for i, page in enumerate(d):
    t = page.get_text()
    print(f'--- PAGE {i+1} (len={len(t)}) ---')
    print(t)
