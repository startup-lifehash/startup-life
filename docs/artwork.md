# 起業家人生（仮）｜イラスト制作・実装リスト

PNG または可逆 WebP。寸法は制作時の原寸。原寸の2倍・3倍で書き出す場合はニアレストネイバーを使う。主人公は黒髪・紺系の服・簡素な目を共通のシルエットにする。紫・ネイビーの陰影、夕暮れの橙・黄、クリームを基調にし、場面の深刻さと人物の淡々とした反応で風刺を伝える。ロゴ・見出し・台詞は HTML 側で描画するので、画像への書き込みは不要。

## 優先制作

在学中の10イベント（ST001〜ST010）は、男性主人公で既存のイラスト、女性主人公で場面ごとの一人称イラストを表示する。専用画像が読み込めない場合は、その視点に合う共通画像を使用する。

イベント絵には、イベント本文で示された選択前の時点を描く。進路が決まる節目には、選んだ主人公に合うイラストを表示する。

| 用途 | イベントID | 原寸 px | ファイル名 | 構図 |
| --- | --- | --- | --- | --- |
| タイトル背景 | — | 240×206 | `assets/title/dusk.png` | 夕暮れの街、PCを操作する主人公、猫、燃える会社。上部約1/3はタイトル用に暗く静かに空ける |
| 就活イベント共通 | ST001〜ST010 | 240×112 | `assets/events/career.png` | 就活・事業検証のどちらにも使える机と窓辺。共通代替画像 |
| 就活解禁 | ST001 | 240×112 | `assets/events/ST001.png` | 主人公の机、並ぶ求人票とスマートフォンの通知 |
| 意識の高い就活イベント | ST002 | 240×112 | `assets/events/ST002.png` | 登壇者が成長グラフを指し、主人公は客席で話を聞く。名刺交換はこれから |
| 共同創業者候補 | ST003 | 240×112 | `assets/events/ST003.png` | 友人の差し出すノートと、まだ何も映っていないPC |
| 学生ビジコン | ST004 | 240×112 | `assets/events/ST004.png` | 募集案内、締切を示すカレンダー、空に近いスライド。参加を決める前の机 |
| 長期インターン | ST005 | 240×112 | `assets/events/ST005.png` | 代表が募集要項を差し出す。仕事の山は代表の背後に置く |
| 親との進路相談 | ST006 | 240×112 | `assets/events/ST006.png` | 家族が食卓で先に進路の話を切り出す。主人公の資料は閉じたまま |
| 初めての有料顧客 | ST007 | 240×112 | `assets/events/ST007.png` | 試用済みの試作品と見積もりを前に、有料導入を打診する担当者 |
| 共同創業者の内定 | ST008 | 240×112 | `assets/events/ST008.png` | 封筒を持つ友人と机のPCの間に空席がある |
| 卒業後の進路 | ST009 | 240×112 | `assets/events/ST009.png` | 大学の出口と夕暮れ。複数の道を対等に見せる |
| 内定か、事業か | ST010 | 240×112 | `assets/events/ST010.png` | 同じ机に置かれた内定の封筒と試作品。選択前の場面 |

## 主人公選択と新イベント

| 用途 | イベントID | 実装サイズ px | ファイル名 |
| --- | --- | --- | --- |
| 主人公の選択用ポートレート・進路画面（透過） | 共通 | 144×144 | `assets/characters/player-{man,woman}.png` |
| 女性主人公のタイトル | — | 480×412 | `assets/title/dusk-woman.png` |
| 主人公を画面外に置いたイベント背景・代替背景 | ST001〜ST010 | 480×224 | `assets/events/first-person/ST001.png` 〜 `assets/events/first-person/ST010.png` |
| 女性創業者の先輩との出会い | ST011 | 480×224 | `assets/events/ST011.png` |
| シード調達の面談 | CO004 | 480×224 | `assets/events/CO004.png` |

## 勤務・事業のイベント

選択前の場面を主人公の視点で描く。各イベントのファイルは `assets/events/` に配置する。画像の読み込みに失敗すると、一人称の共通背景を表示する。

| 用途 | イベントID | 実装サイズ px | ファイル名 | 構図 |
| --- | --- | --- | --- | --- |
| 初出勤、最初の一カ月 | WK001 | 480×224 | `assets/events/WK001.png` | 新品の社員証と通知だらけのオフィスPC |
| 定時のあとに | WK002 | 480×224 | `assets/events/WK002.png` | 帰宅後の机、本業の資料と副業のスケッチ |
| 給料日の夜、独立を考える | WK003 | 480×224 | `assets/events/WK003.png` | 夜のカフェ、給与明細と事業のノート |
| まだ法人のない事業 | FD001 | 480×224 | `assets/events/FD001.png` | 手作りの試作品と生活費を置いた作業台 |
| 会社の口座を作る？ | FD002 | 480×224 | `assets/events/FD002.png` | 銀行窓口、未記入の書類と個人の通帳 |
| 法人の口座で初めての売上 | FD003 | 480×224 | `assets/events/FD003.png` | 小さな仕事場、月末のカレンダーと請求書 |
| 小さな売上を育てる | FD004 | 480×224 | `assets/events/FD004.png` | 試作品を見る顧客候補たち |
| 次は、どこにお金を使う？ | CO001 | 480×224 | `assets/events/CO001.png` | 広告案、資金箱、投資家向け資料が並ぶ机 |
| 次の支払いが迫る | CO002 | 480×224 | `assets/events/CO002.png` | 夜のオフィス、支払期限と積み上がった請求書 |
| シード資金を、どこに張る？ | CO003 | 480×224 | `assets/events/CO003.png` | 採用とプロダクト開発の両案を並べた作戦会議 |
| 次の足場を作る | RC001 | 480×224 | `assets/events/RC001.png` | 朝のコワーキング、応募書類と新しい事業ノート |
| 続けて使う理由 | GR001 | 480×224 | `assets/events/GR001.png` | 顧客とのビデオ通話と、机に置いた利用記録 |
| 広げるか、足元を固めるか | GR002 | 480×224 | `assets/events/GR002.png` | 会議机の販路地図と今の業務資料 |
| 受注の先に、人が足りない | GR003 | 480×224 | `assets/events/GR003.png` | 受注資料と人員計画を見る仲間、机に置いた封筒 |
| 大口一社に寄せる？ | GR004 | 480×224 | `assets/events/GR004.png` | 大口顧客が新しい契約書を差し出す応接室 |
| 小さなチームを任される | WK004 | 480×224 | `assets/events/WK004.png` | 上司が担当資料を差し出し、奥にチームの席が見える |
| 会議で会議を減らす | OR001 | 480×224 | `assets/events/OR001.png` | 会議室を埋める仲間、決裁経路の図と何冊もの議事録 |
| 売上の柱は、一本で立つか | OR002 | 480×224 | `assets/events/OR002.png` | 大口顧客の仕様書と、他の顧客から届いた小さな要望 |
| 会社の値段を聞かれた | EX001 | 480×224 | `assets/events/EX001.png` | 同業者が会議机で株式の買取提案を差し出す |
| 会社を離れた、最初の朝 | EX002 | 480×224 | `assets/events/EX002.png` | 自宅の机、片づけた会社の荷物と、新しい仕事につながる封筒 |
| 肩書きを変えるか、職場を変えるか | WK005 | 480×224 | `assets/events/WK005.png` | 面談の机、引き継ぎの予定表と役割の資料 |
| 監査の棚が足りない | IP001 | 480×224 | `assets/events/IP001.png` | 夕方の資料室と、監査のために分類する帳簿 |
| 鐘を鳴らす前に | IP002 | 480×224 | `assets/events/IP002.png` | 証券取引所の鐘を望む机と、手前の書類 |
| 最初の決算説明会 | IP003 | 480×224 | `assets/events/IP003.png` | 業績のグラフを見つめる出席者と決算資料 |
| その日は予定がある | LF001 | 480×224 | `assets/events/LF001.png` | 帰りの車窓、閉じた仕事の手帳と押し花を添えた封筒 |
| 休日も電話が鳴る | LF002 | 480×224 | `assets/events/LF002.png` | 休日の窓辺、鳴り出した電話と湯気の立つカップ |

## 進路の結果画面

結果の優劣は絵で断定しない。女性主人公の進路の節目では、一人称の机背景に選択用ポートレートを重ねる。

| 用途 | 到達元イベントID | 原寸 px | ファイル名 | 登録キー |
| --- | --- | --- | --- | --- |
| 就職という選択 | ST009 | 240×110 | `assets/endings/employment.png` | `employment` |
| スタートアップに入社 | ST009 | 240×110 | `assets/endings/startup.png` | `startup` |
| 起業家への第一歩 | ST009、ST010 | 240×110 | `assets/endings/founder.png` | `founder` |
| 休学して起業へ | ST009 | 240×110 | `assets/endings/leave.png` | `leave` |
| 会社員と副業の二足のわらじ | ST010 | 240×110 | `assets/endings/side-business.png` | `side-business` |

## 後続の素材

| 用途 | イベントID | 原寸 px | ファイル名 |
| --- | --- | --- | --- |
| 主人公の表情6種（透過） | 共通 | 48×48 | `assets/characters/player-{neutral,tired,happy,anxious,burned-out,focused}.png` |
| ステータス等のアイコン12種（透過） | 共通 | 16×16 | `assets/icons/{calendar,cash,debt,health,happiness,network,reputation,free-time,relationships,sales,product,management}.png` |
| オフィス成長段階5種 | Phase 2以降・ID未定 | 240×97 | `assets/offices/{home,coworking,small,growth,oversized}.png` |
| 役割別の登場人物6種（透過） | 該当シナリオ確定時 | 48×48 | `assets/characters/{cofounder,investor,recruiter,customer,manager,teammate}.png` |

`index.html` の `artwork.title`、`artwork.events`、`artwork.endings` で、完成したファイルを相対パスで登録する。就活共通素材は `defaultArt.event` で差し替える。登録前や個別画像の読み込み失敗時は `assets/placeholders/` の共通画像を使い、共通画像の読み込みにも失敗した場合は CSS 背景を表示する。
