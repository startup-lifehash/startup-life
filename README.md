# startup-life

「起業家人生（仮）」は、就活から始まり、進路や事業の節目を選んでいくスタートアップ人生シミュレーターです。進行状況は同じブラウザに自動保存されます。

[GitHub Pages で遊ぶ](https://startup-lifehash.github.io/startup-life/)

## 動作確認

`index.html` からゲームを開きます。卒業後のイベントデータと進行処理は `src/`、UI のスタイルは `ui.css`、イラストは `assets/` にあります。手元で遊ぶ場合はリポジトリのルートで `python -m http.server 3000` を実行し、`http://localhost:3000/` を開きます。

ブラウザテストは Python と Playwright を使用します。Playwright のインストール後、リポジトリのルートから実行してください。

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/phase1.py
python tests/phase1.py --url https://startup-lifehash.github.io/startup-life/
```

インストール済みの Chromium を使用する場合は `--chromium /path/to/chromium` を指定できます。

## 進路を決めたあと

進路を決めると、節目の画面から「初出勤へ」または「事業検証へ」進めます。最初の半年では、副業からの独立、法人の資金繰り、シード調達、撤退後の再就職・再起業を扱います。続く4カ月では、創業したプレイヤーは顧客の継続利用を確認し、シリーズAでの拡大や黒字を積み上げる運営を選べます。勤務を続けると、チームを任される場面があります。最終月に事業を閉じた場合は、次の進路を選ぶために1カ月追加されます。以前の3カ月・6カ月試遊を終えたセーブは、まとめ画面の「続きを遊ぶ」から再開できます。

選択画面では判断に必要な条件と、調達のような節目の条件を表示します。月末の収支は「収支の内訳」から確認できます。イベントと調整値の正本はプロジェクトのDriveに置き、実行時は `src/phase2-data.js` と `src/growth-data.js` を読み込みます。

- 最初の半年は「11. Phase 2 シード調達と事業拡大」
- 続く4カ月は「14. Phase 3 継続利用と成長戦略の試遊」

主人公と生活背景は最初のプロフィールで抽選します。生活背景によって手元資金、勤務・事業検証を始めてからの生活費、在学中の顧客候補との接点が変わります。プロフィールの正本はDriveの「13. 初期プロフィールと生活費のバランス」、先輩創業者と投資面談の正本は「12. 主人公選択・先輩創業者と投資家のイベント」です。`src/starting-profiles.js` と `src/character-events.js` はそれぞれの実行用スナップショットです。

`python tests/phase2.py` で、卒業前後の進路からの引き継ぎ、資金と持株の取引、撤退後の進路、旧セーブの再開、成長と安定経営の分岐を検証できます。

UI の画面幅、画像欠落、全選択肢を確認するには `python tests/visual_ui.py` を実行してください。個別イラストの制作・登録手順は [素材リスト](docs/artwork.md) にあります。
