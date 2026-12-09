# 掲示板フリー：#タグで絞り込み、返信はその場で開く
import sys as _s, os as _o; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); from browser import chrome
import asyncio, os
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 't_member.py')).read()
exec(src[:src.index('async def main():')])
for i, t in enumerate(['「起業の科学」読んだ #本', '#本 ゼロ・トゥ・ワン良かった', '期末つらい', '#就活 インターンどこ行く？']):
    SEED['items'].append({'id': 'o%d' % i, 'kind': 'other', 'data': {'text': t}, 'state': 'ok', 'pos': 0, 'author': A, 'created_at': '2026-11-2%dT00:00:00Z' % i})
SEED['items'].append({'id': 'o9', 'kind': 'other', 'data': {'text': '古い投稿', 'tag': '雑談'}, 'state': 'ok', 'pos': 0, 'author': A, 'created_at': '2026-11-01T00:00:00Z'})
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**chrome()); errs = []
        pg = await page_as(b, B, {'width': 390, 'height': 844}, errs)
        print('early errs', errs)
        await pg.click('#stage nav button:has-text("掲示板")'); await pg.wait_for_timeout(300)
        await pg.click('[data-bxt=other]'); await pg.wait_for_timeout(300)
        print('posts:', await pg.locator('#bdx .bx').count()); await pg.screenshot(path='/tmp/free0.png')
        await pg.click('[data-bxnew]'); await pg.wait_for_timeout(300); await pg.screenshot(path='/tmp/free1.png')
        await pg.fill('#bxtx', '新しい本の話 #本'); await pg.click('[data-bxpost]'); await pg.wait_for_timeout(500)
        print('posted:', [i['data']['text'] for i in await db(pg, 'items') if i['kind'] == 'other'][:1])
        await pg.locator('#bdx [data-bxr=rep]').first.click(); await pg.wait_for_timeout(300)
        await pg.fill('#bxtx', 'いいね'); await pg.click('[data-bxpost]'); await pg.wait_for_timeout(500)
        await pg.locator('#bdx .bx .bxb').first.click(); await pg.wait_for_timeout(300)
        print('reply shown:', await pg.locator('#bxth .bx.rep').count())
        await pg.click('[data-bxth-x]'); await pg.wait_for_timeout(200)
        await pg.locator('#bdx [data-bxr=like]').first.click(); await pg.wait_for_timeout(300)
        print('liked:', await pg.locator('#bdx [data-bxr=like][aria-pressed=true]').count())
        print('errors:', errs); await b.close()
asyncio.run(main())
