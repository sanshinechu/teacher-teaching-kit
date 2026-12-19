#!/usr/bin/env python3
"""
本機自動截圖驗收工具（確認無 JS 錯誤並拍攝鳥瞰全景與使用說明視窗）
前置需求：pip install playwright（自動使用系統 Edge 或 Chrome，不需另載 Chromium）
使用方式：python tools/snap_preview.py --out preview.png
"""
import argparse
import http.server
import os
import socketserver
import threading
from playwright.sync_api import sync_playwright

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="preview_campus.png", help="輸出全景截圖路徑")
    ap.add_argument("--guide-out", default="", help="可選：同時拍攝使用說明視窗截圖")
    args = ap.parse_args()

    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    os.chdir(root)

    class QuietHandler(http.server.SimpleHTTPRequestHandler):
        def log_message(self, format, *args):
            pass

    httpd = socketserver.TCPServer(("127.0.0.1", 0), QuietHandler)
    port = httpd.server_address[1]
    threading.Thread(target=httpd.serve_forever, daemon=True).start()

    try:
        with sync_playwright() as p:
            browser = None
            for ch in ["msedge", "chrome"]:
                try:
                    browser = p.chromium.launch(channel=ch, headless=True, args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl"])
                    break
                except Exception:
                    pass
            if not browser:
                raise RuntimeError("找不到系統的 Edge 或 Chrome 瀏覽器")

            page = browser.new_page(viewport={"width": 1280, "height": 800})
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.goto(f"http://127.0.0.1:{port}/index.html", wait_until="networkidle")
            page.wait_for_timeout(1600)

            if args.guide_out:
                page.screenshot(path=args.guide_out)
                print("SAVED GUIDE:", args.guide_out)

            page.evaluate("() => document.getElementById('guide-dialog')?.close()")
            page.wait_for_timeout(400)
            page.screenshot(path=args.out)
            print("SAVED CAMPUS:", args.out)
            print("PAGE_ERRORS:", errors)
            browser.close()
    finally:
        httpd.shutdown()

if __name__ == "__main__":
    main()
