from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':960,'height':540},has_touch=True); errs=[]
    pg.on('pageerror',lambda e: errs.append(str(e)))
    pg.goto('http://localhost:4173/'); pg.wait_for_timeout(2000)
    pg.evaluate("window.__game.scene.getScene('Menu').scene.start('Game',{level:2})"); pg.wait_for_timeout(1200)
    # real touch on right button
    pg.touchscreen.tap(200,470); pg.wait_for_timeout(100)
    x0=pg.evaluate("window.__game.scene.getScene('Game').player.x")
    pg.evaluate("window.__game.scene.getScene('Game').player.setPosition(115*32,440)"); pg.wait_for_timeout(2500)
    print('scenes', pg.evaluate("window.__game.scene.getScenes(true).map(s=>s.scene.key)"))
    pg.screenshot(path='raw/win.png')
    print(pg.evaluate("JSON.stringify(localStorage.getItem('azz-adventures-save-v1'))"))
    b.close(); print(errs or 'no page errors')
