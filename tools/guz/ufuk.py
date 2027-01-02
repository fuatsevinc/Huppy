# Robot Konvoyu'nun sonbahar ufku: ChatGPT'nin sonbahar manzarasının (public/sahneler/sonbahar.webp, PR 736) ağaçların arasında kalan sisli vadisi.
# Kullanım: python3 tools/guz/ufuk.py <sonbahar.webp>  ->  public/guz/ufuk.webp (2048x660)
import sys
from PIL import Image
s = Image.open(sys.argv[1]).convert('RGB'); X0, X1, Y = 556, 1524, 426; W = 2048
far = s.crop((X0, 0, X1, Y)).resize((W, round(Y * W / (X1 - X0))), Image.LANCZOS); near = s.crop((X0, Y, X1, Y + 110)).resize((W, 220), Image.LANCZOS)
o = Image.new('RGB', (W, 660)); o.paste(far.crop((0, far.height - 440, W, far.height)), (0, 0)); o.paste(near, (0, 440)); o.save('public/guz/ufuk.webp', quality=82)
