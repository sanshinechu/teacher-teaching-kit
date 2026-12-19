#!/usr/bin/env python3
"""
一鍵為貴校 3D 校園導覽合成台灣口音活潑童聲解說 MP3（6 頁 × 2 位主角＝12 支）
前置需求：pip install -U edge-tts brotli
使用方式：python tools/gen_guide_audio.py --school "○○國小" --boy "小陽" --girl "小花"
"""
import argparse
import os
import subprocess
import time

def main():
    ap = argparse.ArgumentParser(description="生成 3D 校園導覽台灣童聲解說 MP3")
    ap.add_argument("--school", default="陽光示範國小", help="學校名稱")
    ap.add_argument("--boy", default="小陽光", help="男童吉祥物名字")
    ap.add_argument("--girl", default="小花朵", help="女童吉祥物名字")
    ap.add_argument("--stations", default="校門迎賓廣場、校史紀念石碑、行政教學大樓、晨曦教學樓、中庭生態花園、200M 陽光操場、活動中心", help="精選巡航站名（以頓號分隔）")
    ap.add_argument("--force", action="store_true", help="覆寫已存在的 MP3")
    args = ap.parse_args()

    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    out_dir = os.path.join(base_dir, "assets", "audio", "guide")
    os.makedirs(out_dir, exist_ok=True)

    st_list = [s.strip() for s in args.stations.split("、") if s.strip()]
    st_count = len(st_list)

    greetings = {
        "luodong": [
            f"嗨！我是{args.boy}！打開這個網頁，你可以像坐直升機一樣看整個{args.school}，跟我一起出發吧！",
            f"右上角有三種看法可以切換，選地面漫遊就能帶著我或{args.girl}在校園裡到處走喔！",
            "想知道哪一棟有哪些教室嗎，直接點建築物，或用左邊的清單搜尋最快啦！",
            f"懶得自己找路的話，按下面的精選校園巡航，我帶你一次逛完 {st_count} 個重點地點！",
            "右邊工具列和最上面一排還有很多好用按鈕，手機平板也能看喔！",
            f"這一頁是給老師和同事的課堂使用建議，歡迎在課堂上帶小朋友一起探索{args.school}！"
        ],
        "rose": [
            f"哈囉！我是{args.girl}！歡迎來到{args.school} 3D 校園，讓我一步一步教你怎麼玩吧！",
            "想從高空看地圖，還是跟我一起在校園裡散步呢，按右上角就能隨時切換視角喔！",
            "點一下任何一棟建築就會亮成金黃色，介紹卡裡寫滿了各樓層的處室和教室喔！",
            "按精選校園巡航會每 7 秒自動飛到下一站，坐著就能輕鬆逛完整座校園！",
            "這裡有指北針、切換日夜、全螢幕，還有處室與教室配置表，通通都在畫面上喔！",
            "老師們可以在新生認識校園、社會課、防災演練或資訊課搭配這個 3D 校園一起用！"
        ]
    }

    speeches = [
        f"第一招，轉一轉、看全校。網頁打開時是 3D 鳥瞰，像坐直升機從天上斜斜往下看整個{args.school}。滑鼠左鍵按住拖曳可以轉動校園，滾輪放大縮小，右鍵按住拖曳把畫面往旁邊移。如果看到迷路了，按右邊工具列的回到校園全景，畫面就會回到一開始的樣子。",
        f"第二招，三種看法，按右上角切換。3D 鳥瞰是從天上斜斜看全校。俯視是從正上方往下看，像一張地圖。地面漫遊則是跟在主角後面在校園裡走路，用鍵盤 W A S D 或方向鍵移動，按住滑鼠左右拖曳改變方向，按左上角離開鍵回到鳥瞰。走路時可以穿過一樓川堂，走到石階也會自己爬上去。按右上角頭像就能切換{args.boy}和{args.girl}。",
        "第三招，認識每一棟建築。在 3D 鳥瞰或俯視時點一下建築，它會亮成金黃色，畫面飛過去，右下角會跳出介紹卡。要注意地面漫遊時點建築沒有反應，要先換回鳥瞰。按卡片上的叉叉或空白處就能關掉。也可以用左邊清單搜尋地點或按分類篩選。",
        f"第四招，精選校園巡航共 {st_count} 站。按畫面下方的精選校園巡航，畫面會每 7 秒自動飛到下一站，也可以按上一站、下一站自己控制，按叉叉結束。依序是{'、'.join(st_list)}。",
        "第五招，其他好用的按鈕。右邊工具列有指北針、回到校園全景、自動環繞旋轉、切換日夜和全螢幕。最上面一排有使用說明、處室配置、年級教室和學校官網。用手機或平板時，左邊清單會先收起來，按地點清單打開，上方按鈕藏在右上角三個點裡。畫面一直沒出來就按 Control 加 F5 強制重新整理。",
        f"最後一頁是給同事的介紹。{args.school} 3D 校園導覽用瀏覽器打開就能使用，適合新生認識校園、社會課介紹學校與社區、防災演練與資訊課滑鼠鍵盤練習。使用前留意，手機和平板無法用鍵盤漫遊走路，嵌入其他網站時按全螢幕可能會改為另開分頁。"
    ]

    voice_cfg = {
        "luodong": {"voice": "zh-TW-YunJheNeural", "pitch": "+24Hz", "rate": "+6%"},
        "rose":    {"voice": "zh-TW-HsiaoChenNeural", "pitch": "+22Hz", "rate": "+5%"},
    }

    for char_key in ["luodong", "rose"]:
        cfg = voice_cfg[char_key]
        for idx, body in enumerate(speeches):
            out_path = os.path.join(out_dir, f"{char_key}_{idx+1}.mp3")
            if not args.force and os.path.exists(out_path) and os.path.getsize(out_path) > 100000:
                print(f"SKIP: {char_key}_{idx+1}.mp3", flush=True)
                continue
            text = f"{greetings[char_key][idx]} {body}"
            ok = False
            for attempt in range(4):
                res = subprocess.run(
                    ["python", "-m", "edge_tts", "--voice", cfg["voice"], f"--pitch={cfg['pitch']}", f"--rate={cfg['rate']}", "--text", text, "--write-media", out_path],
                    capture_output=True, text=True
                )
                if res.returncode == 0 and os.path.exists(out_path) and os.path.getsize(out_path) > 100000:
                    print(f"OK: {char_key}_{idx+1}.mp3 ({os.path.getsize(out_path)//1024} KB)", flush=True)
                    ok = True
                    break
                print(f"RETRY {attempt+1} for {char_key}_{idx+1}", flush=True)
                time.sleep(2)
            if not ok:
                raise RuntimeError(f"Failed to synthesize {char_key}_{idx+1}")
            time.sleep(0.5)

    print("完成！全部 12 支台灣童聲解說 MP3 已存於：", out_dir)

if __name__ == "__main__":
    main()
