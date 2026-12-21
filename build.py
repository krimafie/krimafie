from pathlib import Path
import json
html = Path('index.html').read_text()
Path('Code.gs').write_text(Path('server.gs').read_text()+'\nfunction page_(){return '+json.dumps(html,ensure_ascii=False)+'}\n')
