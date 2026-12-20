#!/usr/bin/env python3
"""
把 3D 公仔拍成頭像圖（assets/mascot/mascot_boy.jpg、mascot_girl.jpg）
改過 config/school.js 的 look 顏色後執行一次，頭像就會跟 3D 公仔一致。
前置需求：pip install playwright（自動使用系統 Edge 或 Chrome）
使用方式：python tools/render_mascots.py
"""
import base64
import functools
import http.server
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
JS = """async () => {
  const THREE = await import('/vendor/three.module.js');
  const { MascotPlayer } = await import('/src/mascot.js');
  const out = {};
  for (const [type, file] of [['luodong', 'mascot_boy.jpg'], ['rose', 'mascot_girl.jpg']]) {
    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(800, 1024);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#ffffff');
    scene.add(new THREE.HemisphereLight('#ffffff', '#e8e2d8', 0.62));
    const sun = new THREE.DirectionalLight('#ffffff', 0.5);
    sun.position.set(2, 4, 5);
    scene.add(sun);
    const m = new MascotPlayer(scene, type);
    m.setRotationY(0.16);
    const cam = new THREE.PerspectiveCamera(24, 800 / 1024, 0.1, 50);   // 名牌在圖層 1，這裡不會拍到
    cam.position.set(0, 1.75, 8.2);
    cam.lookAt(0, 1.38, 0);
    renderer.render(scene, cam);
    out[file] = renderer.domElement.toDataURL('image/jpeg', 0.92).split(',')[1];
  }
  return out;
}"""


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def main():
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    with sync_playwright() as p:
        browser = None
        for ch in ("msedge", "chrome"):
            try:
                browser = p.chromium.launch(channel=ch, headless=True,
                                            args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl"])
                break
            except Exception:
                pass
        if not browser:
            raise RuntimeError("找不到系統的 Edge 或 Chrome 瀏覽器")
        page = browser.new_page()
        page.goto(f"http://127.0.0.1:{srv.server_address[1]}/README.md")
        for name, data in page.evaluate(JS).items():
            (ROOT / "assets/mascot" / name).write_bytes(base64.b64decode(data))
            print("已更新", name)
        browser.close()
    srv.shutdown()


if __name__ == "__main__":
    main()
