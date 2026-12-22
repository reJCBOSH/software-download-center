# 将公司原始 logo 处理为站点可直接使用的品牌素材：
#   - 去白底、裁切多余留白
#   - 生成白色文字版（用于深色页头 / 页脚）
#   - 生成 favicon
# 依赖：Python 3 + Pillow + numpy
# 用法：py scripts/prepare_brand_assets.py
from __future__ import annotations

import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "brand"
MARK_SRC = Path(r"D:\芮航\芮航图形logo.png")
WORD_SRC = Path(r"D:\芮航\芮航文字logo.png")

BRAND_BLUE = (14, 54, 122)  # logo 主色 #0E367A
BRAND_RED = (200, 27, 29)  # logo 辅色 #C81B1D


def cut_mark(src: Path) -> Image.Image:
    """图形 logo：从四角泛洪去掉外部白底（保留帆内部的白色），再裁切留白。"""
    im = Image.open(src).convert("RGBA")
    w, h = im.size
    px = im.load()
    # 先去掉已有透明/近白外部背景（透明图可直接处理）
    for seed in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]:
        if px[seed][3] > 0:
            ImageDraw.floodfill(im, seed, (255, 255, 255, 0), thresh=45)
    bbox = im.getbbox()
    if not bbox:
        raise ValueError("图形 logo 未识别到内容")
    pad = 6
    left, top, right, bottom = bbox
    box = (max(0, left - pad), max(0, top - pad), min(w, right + pad), min(h, bottom + pad))
    return im.crop(box)


def cut_wordmark(src: Path) -> Image.Image:
    """文字 logo：所有近白背景变透明（不含需要保留的白色内容）。"""
    im = Image.open(src).convert("RGBA")
    arr = np.array(im)
    r, g, b = arr[..., 0].astype(int), arr[..., 1].astype(int), arr[..., 2].astype(int)
    near_white = (r > 228) & (g > 228) & (b > 228)
    arr[near_white, 3] = 0
    # 抗锯齿边缘的浅灰蓝过渡像素保留，但把半透明白底残留减淡
    out = Image.fromarray(arr, "RGBA")
    bbox = out.getbbox()
    if not bbox:
        raise ValueError("文字 logo 未识别到内容")
    pad = 4
    left, top, right, bottom = bbox
    w, h = out.size
    box = (max(0, left - pad), max(0, top - pad), min(w, right + pad), min(h, bottom + pad))
    return out.crop(box)


def to_white(im: Image.Image) -> Image.Image:
    """保留 alpha 轮廓，把所有可见像素变为纯白。"""
    arr = np.array(im).copy()
    visible = arr[..., 3] > 0
    arr[visible, 0] = 255
    arr[visible, 1] = 255
    arr[visible, 2] = 255
    return Image.fromarray(arr, "RGBA")


def make_favicon(mark: Image.Image, size: int = 128) -> Image.Image:
    """把图形 logo 放进正方形透明画布，留 4px 边距。"""
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    inner = size - 8
    scale = min(inner / mark.width, inner / mark.height)
    dw, dh = round(mark.width * scale), round(mark.height * scale)
    resized = mark.resize((dw, dh), Image.LANCZOS)
    canvas.alpha_composite(resized, ((size - dw) // 2, (size - dh) // 2))
    return canvas


def main() -> int:
    if not MARK_SRC.exists():
        print(f"找不到图形 logo：{MARK_SRC}")
        return 1
    if not WORD_SRC.exists():
        print(f"找不到文字 logo：{WORD_SRC}")
        return 1

    OUT_DIR.mkdir(parents=True, exist_ok=True)

    mark = cut_mark(MARK_SRC)
    mark.save(OUT_DIR / "ruihang-mark.png")
    make_favicon(mark).save(OUT_DIR / "favicon.png")
    print(f"ruihang-mark.png  {mark.width}x{mark.height}")

    word = cut_wordmark(WORD_SRC)
    word.save(OUT_DIR / "ruihang-wordmark.png")
    to_white(word).save(OUT_DIR / "ruihang-wordmark-white.png")
    print(f"ruihang-wordmark.png  {word.width}x{word.height}")

    print(f"品牌色参考：蓝 #{BRAND_BLUE[0]:02X}{BRAND_BLUE[1]:02X}{BRAND_BLUE[2]:02X}  红 #{BRAND_RED[0]:02X}{BRAND_RED[1]:02X}{BRAND_RED[2]:02X}")
    print(f"已输出到 {OUT_DIR}")
    return 0


if __name__ == "__main__":
    sys.exit(main())