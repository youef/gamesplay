from playwright.sync_api import sync_playwright
import time
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':960,'height':540},has_touch=True)
    pg.on('console',lambda m: errs.append(m.text) if m.type in('error','warning') else None)
    pg.on('pageerror',lambda e: errs.append('PAGEERR '+str(e)))
    pg.goto('http://localhost:4173/'); pg.wait_for_timeout(2500)
    pg.screenshot(path='raw/menu.png')
    # start game via scene manager
    pg.evaluate("window.__game.scene.getScene('Menu').scene.start('Game',{level:0})"); pg.wait_for_timeout(1500)
    pg.keyboard.down('ArrowRight'); pg.wait_for_timeout(1200); pg.keyboard.press('Space'); pg.wait_for_timeout(300)
    pg.screenshot(path='raw/game1.png')
    pg.wait_for_timeout(2500); pg.keyboard.up('ArrowRight')
    st=pg.evaluate("(()=>{const g=window.__game.scene.getScene('Game');return {x:g.player.x,y:g.player.y,hp:g.player.hp,coins:g.coins}})()")
    print(st)
    pg.screenshot(path='raw/game2.png')
    b.close()
print('\n'.join(errs[:15]) or 'no console errors')
