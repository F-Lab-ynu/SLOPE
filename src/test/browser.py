# テスト用のブラウザの起動設定。Linux（/usr/bin/google-chrome）でも Mac（Google Chrome.app）でもそのまま動くようにする。
import os
PATHS = ['/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']
def chrome():
    for p in PATHS:
        if os.path.exists(p): return dict(executable_path=p, args=['--no-sandbox'])
    return {}  # どちらも無ければ Playwright が入れたブラウザを使う
