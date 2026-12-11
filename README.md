# startup-life

「起業家人生（仮）」Phase 1 の就活編プロトタイプです。就活を始め、選択とその結果を重ねて卒業前後の進路を決めます。進行状況は同じブラウザに自動保存されます。

[GitHub Pages で遊ぶ](https://startup-lifehash.github.io/startup-life/)

## 動作確認

`index.html` に JavaScript とイベントデータを含みます。UI のスタイルは `ui.css`、仮イラストは `assets/placeholders/` にあります。手元で遊ぶ場合はリポジトリのルートで `python -m http.server 3000` を実行し、`http://localhost:3000/` を開きます。

ブラウザテストは Python と Playwright を使用します。Playwright のインストール後、リポジトリのルートから実行してください。

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/phase1.py
python tests/phase1.py --url https://startup-lifehash.github.io/startup-life/
```

インストール済みの Chromium を使用する場合は `--chromium /path/to/chromium` を指定できます。

UI の画面幅、画像欠落、全選択肢を確認するには `python tests/visual_ui.py` を実行してください。個別イラストの制作・登録手順は [素材リスト](docs/artwork.md) にあります。
