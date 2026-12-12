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

## 第2章・勤務と経営

就活編の進路結果から「第2章へ進む」を選ぶと、勤務または事業検証に進めます。半年の勤務・経営編では、副業からの独立、法人の資金繰り、外部調達、撤退後の再就職・再起業を扱います。最終月に事業を閉じる場合は、次の進路を選ぶために1カ月追加されます。以前の3カ月試遊を終えたセーブは、まとめ画面から再開できます。

選択画面では判断に必要な条件と、調達のような節目の条件を表示します。月末の収支は「収支の内訳」から確認できます。イベントとゲーム内の数値の正本はプロジェクトのDriveフォルダにある「11. Phase 2 シード調達と事業拡大」です。`src/phase2-data.js` はその実行用スナップショットです。

`python tests/phase2.py` で、就活編の各結果からの引き継ぎ、資金と持株の取引、撤退後の進路、月末の再開を検証できます。

UI の画面幅、画像欠落、全選択肢を確認するには `python tests/visual_ui.py` を実行してください。個別イラストの制作・登録手順は [素材リスト](docs/artwork.md) にあります。
