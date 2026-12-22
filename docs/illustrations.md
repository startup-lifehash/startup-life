# 起業家人生　学生時代から人生の決算まで

学生編のイベントは横幅915〜1290px、縦横比15:7のWebP。就職から創業直後は横幅900〜1290pxのWebP。ST010直後は学生編の絵を引き継ぐ。主な表示箇所を掲載。ファイル名から画像を開ける。シリーズA・B、上場の鐘などの連作は[夕暮れのドット絵](dusk-art.md)を参照。

- 背景によって出来事が変わる場面は、同じIDでも本文に合わせて絵を変える。通常の選択ではタップ後も同じ絵を使う。
- 資金調達、売却、廃業などの成立後に結果の絵を出す。売却は本人の取り分がゼロか売値の1割未満なら、売却代金が投資家へ運ばれる場面を使う。
- 結末は見出しに対応する絵を優先し、専用の場面がない場合は8種類の終了理由に合わせる。共有画像にも同じ絵を使う。
- 猫の出番は退職から再会までの連作、社長の椅子を引き継ぐオチなど。深刻な場面で笑いを足すためには使わない。

対応関係は [illustrations.js](../src/illustrations.js) と [phase2-view.js](../src/phase2-view.js) に集約。見出しや選択前のタイトルを変えるときは対応する項目も確認する。

## 学生編のイベント

全35枚。ST005の開発責任者は主人公に合わせて切り替える。ST007は先輩創業者からの紹介を優先し、父の紹介、研究室、OG訪問にはそれぞれ専用の絵を使う。ST009では「事業の続け方」が出るときだけ、卒業式で電話を受ける絵を使う。就職後に試作品が再登場する場合は従来の絵を使う。

ST002の名刺と投資家の紹介、ST005の社員証、ST006の就活スーツは主人公に合わせて切り替える。ST006では、それまでのイベントにかかわらず母がスーツを用意する。技術系のST007は全員が授業中に同じアプリを開く場面。先輩の紹介がある場合は絵と選択肢を含めて紹介先の場面を使う。

| 主な場面 | 画像 |
| --- | --- |
| ST001　就活解禁 | [ST001-man.webp](../assets/events/student/ST001-man.webp) ・ [ST001-woman.webp](../assets/events/student/ST001-woman.webp) |
| ST002　学祭のアプリに投資家が来た | [festival.webp](../assets/events/student/festival.webp) |
| ST002　就活仲間が投資家を紹介 | [intro-man.webp](../assets/events/student/intro-man.webp) ・ [intro-woman.webp](../assets/events/student/intro-woman.webp) |
| ST002　父が勝手に名刺を配った | [cards-man.webp](../assets/events/student/cards-man.webp) ・ [cards-woman.webp](../assets/events/student/cards-woman.webp) |
| ST003　友人「株は半分ずつで」 | [ST003-man.webp](../assets/events/student/ST003-man.webp) ・ [ST003-woman.webp](../assets/events/student/ST003-woman.webp) |
| ST004　決勝と商談が同じ時刻に | [ST004-man.webp](../assets/events/student/ST004-man.webp) ・ [ST004-woman.webp](../assets/events/student/ST004-woman.webp) |
| ST005　バイト先の社長からスカウト | [shift-wage.webp](../assets/events/student/shift-wage.webp) |
| ST005　初日から開発責任者？ | [ST005-man.webp](../assets/events/student/ST005-man.webp) ・ [ST005-woman.webp](../assets/events/student/ST005-woman.webp) |
| ST005　面接前に、もう社員証 | [badge-man.webp](../assets/events/student/badge-man.webp) ・ [badge-woman.webp](../assets/events/student/badge-woman.webp) |
| ST006　親との進路相談 | [suit-man.webp](../assets/events/student/suit-man.webp) ・ [suit-woman.webp](../assets/events/student/suit-woman.webp) |
| ST007　大学のOGから初注文？ | [alumna.webp](../assets/events/student/alumna.webp) |
| ST007　研究室で試作品が大流行 | [lecture.webp](../assets/events/student/lecture.webp) |
| ST007　父の紹介先から初めての注文 | [father-man.webp](../assets/events/student/father-man.webp) ・ [father-woman.webp](../assets/events/student/father-woman.webp) |
| ST007　初めての請求、いくら？（先輩創業者の紹介） | [invoice-man.webp](../assets/events/student/invoice-man.webp) ・ [invoice-woman.webp](../assets/events/student/invoice-woman.webp) |
| ST007　OB訪問が商談に | [ST007-man.webp](../assets/events/student/ST007-man.webp) ・ [ST007-woman.webp](../assets/events/student/ST007-woman.webp) |
| ST008　相棒に大手の内定が出た | [ST008-man.webp](../assets/events/student/ST008-man.webp) ・ [ST008-woman.webp](../assets/events/student/ST008-woman.webp) |
| ST009　卒業後の進路 | [ST009-man.webp](../assets/events/student/ST009-man.webp) ・ [ST009-woman.webp](../assets/events/student/ST009-woman.webp) |
| ST009　事業の続け方 | [ST009-startup-man.webp](../assets/events/student/ST009-startup-man.webp) ・ [ST009-startup-woman.webp](../assets/events/student/ST009-startup-woman.webp) |
| ST010　就職か、契約更新か | [career-fork-man.webp](../assets/events/student/career-fork-man.webp) ・ [career-fork-woman.webp](../assets/events/student/career-fork-woman.webp) |
| ST011　先輩が顧客か投資家を紹介 | [ST011.webp](../assets/events/student/ST011.webp) |

ST010は就職が左、起業が右。決定後は同じ絵で選ばなかった側を暗くし、保留では両側を残す。絵を差し替えるときは、斜めの境界線に合わせて [ui.css](../ui.css) の `--unchosen` を調整する。現状は女性主人公ではST011が優先され、ST010は表示テストで確認できる。

## 就職編　入社直後のイベント

大手4場面とスタートアップ6場面。主人公の顔が映る3場面は男女別。全13枚、横1035pxまたは1290px、縦横比15:7のWebP。選択結果にも同じ絵を表示する。ほかのイベントから参照されている従来のPNGは独立して管理する。

| 主な場面 | 画像 |
| --- | --- |
| LG001　新規事業部の公募は明日まで | [LG001.webp](../assets/events/work/LG001.webp) |
| LG002　朝礼でミスを一人ずつ報告 | [LG002.webp](../assets/events/work/LG002.webp) |
| LG003　締切10分前、データがない | [LG003-man.webp](../assets/events/work/LG003-man.webp) ・ [LG003-woman.webp](../assets/events/work/LG003-woman.webp) |
| LG004　上司「退勤を押して残って」 | [LG004-man.webp](../assets/events/work/LG004-man.webp) ・ [LG004-woman.webp](../assets/events/work/LG004-woman.webp) |
| SU001　入社初日、面接官は退職済み | [SU001.webp](../assets/events/work/SU001.webp) |
| SU002　深夜2時の全社メッセージ | [SU002.webp](../assets/events/work/SU002.webp) |
| SU003　裁量あり。部下と予算はなし | [SU003.webp](../assets/events/work/SU003.webp) |
| SU004　給料を減らして株をもらう？ | [SU004.webp](../assets/events/work/SU004.webp) |
| SU009　同僚「一緒に辞めない？」 | [SU009-man.webp](../assets/events/work/SU009-man.webp) ・ [SU009-woman.webp](../assets/events/work/SU009-woman.webp) |
| SU010　勤務先の株主が独立を後押し | [SU010.webp](../assets/events/work/SU010.webp) |

## 就職編の後半から独立・創業直後まで

全39枚、900×420px。WK003、WK006、FD003は同じIDでも見出しに合わせて切り替える。会社設立や父からの出資が成立したときは結果用の絵を表示する。

| 主な場面 | 画像 |
| --- | --- |
| 大手・外資への就職 | [large-man.webp](../assets/events/work/large-man.webp) ・ [large-woman.webp](../assets/events/work/large-woman.webp) |
| スタートアップに入社 | [startup-man.webp](../assets/events/work/startup-man.webp) ・ [startup-woman.webp](../assets/events/work/startup-woman.webp) |
| LG005　同期は課長、私は幹事 | [LG005.webp](../assets/events/work/LG005.webp) |
| LG006　引っ越した翌週に転勤 | [LG006.webp](../assets/events/work/LG006.webp) |
| LG007　社長賞は出た。予算はゼロ | [LG007.webp](../assets/events/work/LG007.webp) |
| LG008　人事から希望退職の案内 | [LG008.webp](../assets/events/work/LG008.webp) |
| WV001　私の提案書が課長名義に | [WV001.webp](../assets/events/work/WV001.webp) |
| WV002　課長が不在で契約できない | [WV002.webp](../assets/events/work/WV002.webp) |
| WV003　売れてないのに売上計上 | [WV003.webp](../assets/events/work/WV003.webp) |
| SU005　月曜の全社会議で製品が終了 | [SU005.webp](../assets/events/work/SU005.webp) |
| SU006　人員削減の発表直後に人事面談 | [SU006.webp](../assets/events/work/SU006.webp) |
| SU007　社長と開発責任者の指示が逆 | [SU007.webp](../assets/events/work/SU007.webp) |
| SU008　会社が売れた。私の株は？ | [SU008.webp](../assets/events/work/SU008.webp) |
| SU011　給料日に社長が消えた | [SU011.webp](../assets/events/work/SU011.webp) |
| SU012　退職の相談に、法務が同席 | [SU012.webp](../assets/events/work/SU012.webp) |
| WK004　小さなチームを任される | [WK004.webp](../assets/events/work/WK004.webp) |
| WK003　給料日の夜、独立を考える | [WK003.webp](../assets/events/work/WK003.webp) |
| WK003　退職届の提出期限 | [deadline.webp](../assets/events/work/deadline.webp) |
| WK003　相棒「退職日、いつにする？」 | [partner.webp](../assets/events/work/partner.webp) |
| WK003　投資家「もう会社作った？」 | [backer.webp](../assets/events/work/backer.webp) |
| WK003　保守の仕事で独立する？ | [support.webp](../assets/events/work/support.webp) |
| WK006　退職、いよいよ起業へ | [WK006.webp](../assets/events/work/WK006.webp) |
| WK006　前職から最初の発注書 | [order.webp](../assets/events/work/order.webp) |
| WK006　退職日に同僚と会社を作る | [colleague.webp](../assets/events/work/colleague.webp) |
| WK006　ボツ企画に取引先が興味 | [rejected.webp](../assets/events/work/rejected.webp) |
| WK006　退職日にアプリの相談が来た | [fax.webp](../assets/events/work/fax.webp) |
| 会社設立 | [incorporated-man.webp](../assets/events/work/incorporated-man.webp) ・ [incorporated-woman.webp](../assets/events/work/incorporated-woman.webp) |
| FD003　開発も営業も私一人 | [office-man.webp](../assets/events/work/office-man.webp) ・ [office-woman.webp](../assets/events/work/office-woman.webp) |
| FD003　二人で創業、営業はどっち？ | [duo-man.webp](../assets/events/work/duo-man.webp) ・ [duo-woman.webp](../assets/events/work/duo-woman.webp) |
| FD003　父が一千万円の出資を申し出た | [family.webp](../assets/events/work/family.webp) |
| 父からの出資成立 | [seedfamily.webp](../assets/events/work/seedfamily.webp) |
| FD003　友人「客を三社紹介するよ」 | [friends.webp](../assets/events/work/friends.webp) |
| FD003　二社目の最初の売上 | [second.webp](../assets/events/work/second.webp) |
| GR001　実演はできた。見積書がない | [quote.webp](../assets/events/work/quote.webp) |

## 創業後の顧客対応と採用

以下の4場面は見出しが一致するときだけ専用の挿絵を使用する。たとえば「一人目」の金メダルを持つ3人は採用後に登場し、採用を検討する段階では表示しない。全6枚、900×420px。

| 主な場面 | 画像 |
| --- | --- |
| GR001　契約更新に父が口を出す | [dad-contract-man.webp](../assets/events/work/dad-contract-man.webp) ・ [dad-contract-woman.webp](../assets/events/work/dad-contract-woman.webp) |
| GR002　自動販売の裏で電話が鳴る | [auto-support.webp](../assets/events/work/auto-support.webp) |
| GR004　「軽微な変更」がシート14枚 | [small-change-man.webp](../assets/events/work/small-change-man.webp) ・ [small-change-woman.webp](../assets/events/work/small-change-woman.webp) |
| GR003　新入社員が全員「一人目」 | [first-sales.webp](../assets/events/work/first-sales.webp) |

## 資金調達・株主・組織拡大

20場面、男女差分を含め25枚。900×420px。シードからシリーズCまでは主人公の姿を引き継ぎ、札束と株主が増えていく。成立の絵は調達額が正のときだけ表示する。家族からの出資と、評価額が下がったときの調達にはそれぞれ専用の絵を使う。

| 主な場面 | 画像 |
| --- | --- |
| VC001　投資家「株を2割ください」 | [VC001.webp](../assets/events/work/VC001.webp) |
| SA009　三社とも出資は他社待ち | [SA009.webp](../assets/events/work/SA009.webp) |
| シード調達成立 | [seed-man.webp](../assets/events/work/seed-man.webp) ・ [seed-woman.webp](../assets/events/work/seed-woman.webp) |
| GR003　3億円で採用を増やす？ | [expansion.webp](../assets/events/work/expansion.webp) |
| シリーズA成立 | [series_a-man.webp](../assets/events/work/series_a-man.webp) ・ [series_a-woman.webp](../assets/events/work/series_a-woman.webp) |
| GX001　全国展開で何人雇う？ | [GX001.webp](../assets/events/work/GX001.webp) |
| シリーズB成立 | [holders-man.webp](../assets/events/work/holders-man.webp) ・ [holders-woman.webp](../assets/events/work/holders-woman.webp) |
| GX002　シリーズCの条件は海外売上 | [GX002.webp](../assets/events/work/GX002.webp) |
| シリーズC成立 | [series_c-man.webp](../assets/events/work/series_c-man.webp) ・ [series_c-woman.webp](../assets/events/work/series_c-woman.webp) |
| 前回より低い評価額で調達 | [down.webp](../assets/events/work/down.webp) |
| FS017　増資直前に株主が音信不通 | [FS017.webp](../assets/events/work/FS017.webp) |
| HT013　うちの大株主が競合にも出資 | [HT013.webp](../assets/events/work/HT013.webp) |
| SA006　投資家との定例で予定が埋まる | [SA006.webp](../assets/events/work/SA006.webp) |
| SA007　投資家が今期中の売却を要求 | [SA007.webp](../assets/events/work/SA007.webp) |
| SA008　株主が社長の決裁に待った | [SA008.webp](../assets/events/work/SA008.webp) |
| CO003　投資家から幹部候補が来た | [executive.webp](../assets/events/work/executive.webp) |
| CO003　競合のチームが転職希望 | [lateral.webp](../assets/events/work/lateral.webp) |
| GR002　新人研修は誰の仕事？ | [training.webp](../assets/events/work/training.webp) |
| FS018　全員の給与、全員に送信 | [FS018.webp](../assets/events/work/FS018.webp) |
| GR003　海外拠点の朝礼は深夜2時 | [timezone-man.webp](../assets/events/work/timezone-man.webp) ・ [timezone-woman.webp](../assets/events/work/timezone-woman.webp) |

## 共同創業・組織・経営危機

全20枚、900×420px。主人公の視点から相手の表情や机の上の書類を見せる。HT013は「資金調達・株主・組織拡大」の絵を継続使用。FS020、FS024、結末の回想などで使う既存のPNGは残す。

| 主な場面 | 画像 |
| --- | --- |
| CB001　共同創業者と営業の主導権争い | [CB001.webp](../assets/events/work/CB001.webp) |
| HT001　送別会の翌朝、最大顧客が解約 | [HT001.webp](../assets/events/work/HT001.webp) |
| HT002　創業時のCTOが一億円を請求 | [HT002.webp](../assets/events/work/HT002.webp) |
| HT003　共同創業者が買い手と密約 | [HT003.webp](../assets/events/work/HT003.webp) |
| HT004　救済出資の条件は社長退任 | [HT004.webp](../assets/events/work/HT004.webp) |
| HT005　振込日に発覚、投資担当が退職 | [HT005.webp](../assets/events/work/HT005.webp) |
| HT006　会社を売ったら、私にいくら？ | [HT006.webp](../assets/events/work/HT006.webp) |
| HT014　銀行が社長の個人保証を要求 | [HT014.webp](../assets/events/work/HT014.webp) |
| HT007　主力メンバーが一斉に退職届 | [walkout-man.webp](../assets/events/work/walkout-man.webp) ・ [walkout-woman.webp](../assets/events/work/walkout-woman.webp) |
| PS008　初の人事評価に全員が異議 | [PS008.webp](../assets/events/work/PS008.webp) |
| PS009　初期社員二人が同じ競合と面談 | [PS009.webp](../assets/events/work/PS009.webp) |
| HT015　社員「約束の株はまだ？」 | [HT015.webp](../assets/events/work/HT015.webp) |
| HT008　受注前の案件がもう売上に | [HT008.webp](../assets/events/work/HT008.webp) |
| HT009　人事がハラスメント相談を放置 | [HT009.webp](../assets/events/work/HT009.webp) |
| HT010　大口客が技術者を引き抜きに | [HT010.webp](../assets/events/work/HT010.webp) |
| HT016　記者の電話で知る情報漏えい | [HT016.webp](../assets/events/work/HT016.webp) |
| HT011　うちの提案書で競合も入札 | [HT011.webp](../assets/events/work/HT011.webp) |
| HT012　損害賠償請求額、3億円 | [HT012.webp](../assets/events/work/HT012.webp) |
| HT017　自動化の裏で毎朝三人が手作業 | [HT017.webp](../assets/events/work/HT017.webp) |
| HT018　主力機能が公式版で無料に | [HT018.webp](../assets/events/work/HT018.webp) |

## 暮らしから人生の決算まで

追加分は630×294pxのWebP。後日談の欄は代表的な見出しを掲載。男女の差分はファイル名末尾で区別する。

### 01　暮らしと家族

- 001　[PL001](../assets/events/work/PL001.webp)　結婚式の席札に会社のロゴ
- 002　[PL002](../assets/events/work/PL002.webp)　同居を選んだ結果（選択前は239）
- 003　[PL003](../assets/events/work/PL003.webp)　二次会、社長のおごり？
- 004　[PL004](../assets/events/work/PL004.webp)　将来の話、また延期する？
- 005　[PL005](../assets/events/work/PL005.webp)　住宅ローンの審査で追加書類
- 006　[PL006](../assets/events/work/PL006.webp)　子どもを迎えたら仕事は？
- 007　[PL007](../assets/events/work/PL007.webp)　出発前夜に「至急」の電話
- 008　[PL008](../assets/events/work/PL008.webp)　再検査の封筒が二通

### 02　暮らしと家族

- 009　[PL009](../assets/events/work/PL009.webp)　運動会と大事な商談が重なった
- 010　[PL010](../assets/events/work/PL010.webp)　今週三度目の夕食の予定変更
- 011　[PL011](../assets/events/work/PL011.webp)　親の通院と定例会が重なった
- 012　[PL012](../assets/events/work/PL012.webp)　友人から久々の飲みの誘い
- 013　[PS029](../assets/events/work/PS029.webp)　家族の予定を三度キャンセル
- 014　[PS030](../assets/events/work/PS030.webp)　病院からの折り返しが職場に
- 015　[PS031](../assets/events/work/PS031.webp)　誕生日の食事会から私が消えた
- 016　[PS032](../assets/events/work/PS032.webp)　食卓が会社の机になった

### 03　昔の仲間と再会

- 017　[RP001](../assets/events/work/RP001.webp)　元相棒から下請けの依頼
- 018　[RP002](../assets/events/work/RP002.webp)　一斉退職した社員が再応募
- 019　[RP003](../assets/events/work/RP003.webp)　父が投資家として登壇
- 020　[RP004](../assets/events/work/RP004.webp)　友人が株主として初質問
- 021　[RP005](../assets/events/work/RP005.webp)　私を降ろした会社から発注
- 022　[RP006](../assets/events/work/RP006.webp)　結婚式の隣の席から発注
- 023　[RP007](../assets/events/work/RP007.webp)　値上げした競合が撤退
- 024　[RP008](../assets/events/work/RP008.webp)　学生時代のコードが特許に？

### 04　仕事と休日

- 025　[RP009](../assets/events/work/RP009.webp)　前職の上司が応募してきた
- 026　[RP010](../assets/events/work/RP010.webp)　子どもの夢は「会社を休む人」
- 027　[RP011](../assets/events/work/RP011.webp)　流出した提案書で講演依頼
- 028　[RP012](../assets/events/work/RP012.webp)　相棒が昔の約束を覚えていた
- 029　[LC104](../assets/events/work/LC104.webp)　飲み会の日程、私だけ全滅
- 030　[LF002](../assets/events/work/LF002.webp)　休日も電話が鳴る
- 031　[SA018](../assets/events/work/SA018.webp)　友人の結婚式と面談が重なった
- 032　[SA019](../assets/events/work/SA019.webp)　同級生から事業相談

### 05　学生時代の縁

- 033　[LY001](../assets/events/work/LY001.webp)　学生時代の試作品に買い手
- 034　[LY002](../assets/events/work/LY002.webp)　大学の教授が海外で実演
- 035　[LY003](../assets/events/work/LY003.webp)　父の食事会に社長が三人
- 036　[LY004](../assets/events/work/LY004.webp)　部活の元主将が会社を売った
- 037　[LY006](../assets/events/work/LY006.webp)　前職が上場、あの株が売れる
- 038　[LY007](../assets/events/work/LY007.webp)　前職の社長が仕事を持ってきた
- 039　[LY008](../assets/events/work/LY008.webp)　社員から一カ月の休暇命令
- 040　[LY009](../assets/events/work/LY009.webp)　起業を断った友人から大型発注

### 06　独立後のごほうび

- 041　[LY010](../assets/events/work/LY010.webp)　父が取締役を辞めたい
- 042　[LY011](../assets/events/work/LY011.webp)　共同創業者が半年休めと言う
- 043　[LY012](../assets/events/work/LY012.webp)　自作の製品が教科書に載る
- 044　[LY013](../assets/events/work/LY013.webp)　社員が作った新作が大ヒット
- 045　[LY014](../assets/events/work/LY014.webp)　ついに一カ月休める
- 046　[LY015](../assets/events/work/LY015.webp)　一社目の話に講演依頼
- 047　[FS001](../assets/events/work/FS001.webp)　母校から起業の講義を頼まれた
- 048　[FS004](../assets/events/work/FS004.webp)　失敗談に出版のオファー

### 07　売却・上場・再出発

- 049　[EX001](../assets/events/work/EX001.webp)　同業から買収提案が来た
- 050　[EX003](../assets/events/work/EX003.webp)　ファンド満期に会社の買収提案
- 051　[EX004](../assets/events/work/EX004.webp)　上場か売却か、返事は今日
- 052　[IP001](../assets/events/work/IP001.webp)　上場監査で数字が合わない
- 053　[IP002](../assets/events/work/IP002.webp)　上場の最終判断
- 054　[MA001](../assets/events/work/MA001.webp)　競合の事業、買いませんか？
- 055　[RE001](../assets/events/work/RE001.webp)　RE001
- 056　[RC001](../assets/events/work/RC001.webp)　次の収入をどう確保する？

### 08　親族と会社

- 057　[FA001](../assets/events/work/FA001.webp)　取締役の父が幼なじみを紹介
- 058　[FA002](../assets/events/work/FA002.webp)　親戚から注文の相談が殺到
- 059　[FA003](../assets/events/work/FA003.webp)　母が私の役員報酬をチェック
- 060　[CB005](../assets/events/work/CB005.webp)　親が地元の社長に私を売り込む
- 061　[FS006](../assets/events/work/FS006.webp)　調達を知った父が寿司を予約
- 062　[FS011](../assets/events/work/FS011.webp)　投資家の父は業界の大物
- 063　[FS025](../assets/events/work/FS025.webp)　社員の結婚式で初の主賓
- 064　[FS029](../assets/events/work/FS029.webp)　同級生が会社を30億円で売却

### 09　創業と採用

- 065　[CO001](../assets/events/work/CO001.webp)　次は、どこにお金を使う？
- 066　[CO002](../assets/events/work/CO002.webp)　次の支払いが迫る
- 067　[CO003](../assets/events/work/CO003.webp)　調達資金で誰を雇う？
- 068　[BR001](../assets/events/work/BR001.webp)　寝ている間に売れていた
- 069　[BR002](../assets/events/work/BR002.webp)　友人が履歴書を持ってきた
- 070　[BR003](../assets/events/work/BR003.webp)　金曜を休みにしてみる？
- 071　[PF001](../assets/events/work/PF001.webp)　保守の仕事で生活費を補う？
- 072　[FD005](../assets/events/work/FD005.webp)　製品より表計算を直してほしい

### 10　思わぬチャンス

- 073　[GB001](../assets/events/work/GB001.webp)　競合が値上げ、うちに客が殺到
- 074　[GB002](../assets/events/work/GB002.webp)　断られた翌日に発注の連絡
- 075　[GB003](../assets/events/work/GB003.webp)　業界誌がうちの製品を紹介
- 076　[GB004](../assets/events/work/GB004.webp)　一部署の注文が全社導入に？
- 077　[GB005](../assets/events/work/GB005.webp)　登壇後、応募が止まらない
- 078　[GB006](../assets/events/work/GB006.webp)　クラウド割引の締切は今日
- 079　[CB003](../assets/events/work/CB003.webp)　社員が無料修正に値段をつけた
- 080　[CB004](../assets/events/work/CB004.webp)　大口客が全支店への導入を希望

### 11　経営者の日常

- 081　[FS002](../assets/events/work/FS002.webp)　競合の元社員が面接に来た
- 082　[FS003](../assets/events/work/FS003.webp)　格安で事務所を借りられる
- 083　[FS005](../assets/events/work/FS005.webp)　元上司が私に起業相談
- 084　[FS007](../assets/events/work/FS007.webp)　社長が休むと仕事が早い
- 085　[FS008](../assets/events/work/FS008.webp)　社員の口コミで応募が来た
- 086　[FS009](../assets/events/work/FS009.webp)　元社員が社長になった
- 087　[FS010](../assets/events/work/FS010.webp)　競合「うちを買いませんか」
- 088　[FS012](../assets/events/work/FS012.webp)　起業家賞の副賞は看板か賞金

### 12　経営のトラブル

- 089　[FS013](../assets/events/work/FS013.webp)　うちの名前が他社の登録商標
- 090　[FS014](../assets/events/work/FS014.webp)　法人カード、限度額です
- 091　[FS015](../assets/events/work/FS015.webp)　大家から家賃四割増しの通知
- 092　[FS016](../assets/events/work/FS016.webp)　会社のサイトが消えそう
- 093　[FS019](../assets/events/work/FS019.webp)　三人の退職理由は営業トップ
- 094　[FS020](../assets/events/work/FS020.webp)　元委託先が残業代を求めて提訴
- 095　[FS021](../assets/events/work/FS021.webp)　全員部長、部下は何人？
- 096　[FS022](../assets/events/work/FS022.webp)　私抜きで私の報酬を相談中

### 13　社外からの評判

- 097　[FS023](../assets/events/work/FS023.webp)　税務調査で私の投稿が証拠に
- 098　[FS024](../assets/events/work/FS024.webp)　漏れたのは私の住所
- 099　[FS026](../assets/events/work/FS026.webp)　元社員の会社に売上で抜かれた
- 100　[FS027](../assets/events/work/FS027.webp)　黒字になったら銀行が来た
- 101　[FS028](../assets/events/work/FS028.webp)　会社の口コミが星1.8
- 102　[FS030](../assets/events/work/FS030.webp)　社長の給料が社内最下位
- 103　[TE001](../assets/events/work/TE001.webp)　新人「誰のコードですか？」
- 104　[TE003](../assets/events/work/TE003.webp)　無料版のほうが人気

### 14　顧客と社内体制

- 105　[PS001](../assets/events/work/PS001.webp)　試作コードが別案件に使われた
- 106　[PS002](../assets/events/work/PS002.webp)　担当者の異動で入金が止まった
- 107　[PS003](../assets/events/work/PS003.webp)　デモ直前にログインできない
- 108　[PS004](../assets/events/work/PS004.webp)　前払いしたら外注先が音信不通
- 109　[PS005](../assets/events/work/PS005.webp)　紹介メールの宛先に競合三社
- 110　[PS006](../assets/events/work/PS006.webp)　利用者が増えるほど赤字に？
- 111　[PS007](../assets/events/work/PS007.webp)　休日対応なのに土曜は無人
- 112　[PS010](../assets/events/work/PS010.webp)　採用手数料の返金は今日まで

### 15　人事と組織

- 113　[PS011](../assets/events/work/PS011.webp)　新入社員の給与が全員に届いた
- 114　[PS012](../assets/events/work/PS012.webp)　今週の締切、全部が最優先
- 115　[PS013](../assets/events/work/PS013.webp)　たらい回しも「解決」に集計
- 116　[PS014](../assets/events/work/PS014.webp)　社員がパワハラを労基署に相談
- 117　[PS015](../assets/events/work/PS015.webp)　営業トップの案件で返品が続く
- 118　[PS016](../assets/events/work/PS016.webp)　部下が連名で上司の交代を要求
- 119　[PS017](../assets/events/work/PS017.webp)　新人研修の時間がない
- 120　[PS018](../assets/events/work/PS018.webp)　匿名なのに部署名が丸見え

### 16　経営と私生活

- 121　[PS019](../assets/events/work/PS019.webp)　承認依頼が前任者に届き続ける
- 122　[PS020](../assets/events/work/PS020.webp)　同じ契約で予算を二重に計上
- 123　[PS021](../assets/events/work/PS021.webp)　幹部が部下ごと転職
- 124　[PS022](../assets/events/work/PS022.webp)　社内資料を持つ記者から質問状
- 125　[PS024](../assets/events/work/PS024.webp)　帳簿にない支払いが発覚
- 126　[PS025](../assets/events/work/PS025.webp)　取締役会で私がクビに？
- 127　[PS027](../assets/events/work/PS027.webp)　会社の評価額が前回の半分に
- 128　[PS028](../assets/events/work/PS028.webp)　担当の監査法人が辞任

### 17　事業拡大

- 129　[GR001](../assets/events/work/GR001.webp)　追加の要望は三つ。予算は一つ
- 130　[GR002](../assets/events/work/GR002.webp)　人を雇って新規開拓する？
- 131　[GR003](../assets/events/work/GR003.webp)　大手の条件は専任担当
- 132　[GR004](../assets/events/work/GR004.webp)　大口客が専用機能を求めてきた
- 133　[OR001](../assets/events/work/OR001.webp)　会議で会議を減らす
- 134　[OR002](../assets/events/work/OR002.webp)　一社のために製品を変える？
- 135　[LP001](../assets/events/work/LP001.webp)　見積もりが私の承認待ち
- 136　[LP002](../assets/events/work/LP002.webp)　契約更新で新規営業が止まる

### 18　顧客からの難題

- 137　[OP001](../assets/events/work/OP001.webp)　今年も「今回限り」の値引き？
- 138　[OP002](../assets/events/work/OP002.webp)　契約書に勝手に24時間対応
- 139　[OP003](../assets/events/work/OP003.webp)　無料の移行作業
- 140　[OP004](../assets/events/work/OP004.webp)　代理店が販売先を隠す
- 141　[OP005](../assets/events/work/OP005.webp)　請求書の締め日が三つ
- 142　[OP006](../assets/events/work/OP006.webp)　新機能の要望は「元に戻して」
- 143　[OP007](../assets/events/work/OP007.webp)　納品前に無料で使いたい
- 144　[OP008](../assets/events/work/OP008.webp)　導入事例の社名は非公開

### 19　取引と競合

- 145　[RK001](../assets/events/work/RK001.webp)　契約が更新されない
- 146　[RK002](../assets/events/work/RK002.webp)　投資家が出資を保留した
- 147　[RK003](../assets/events/work/RK003.webp)　障害通知、全部自分宛て
- 148　[BV001](../assets/events/work/BV001.webp)　契約直前に37項目の提出依頼
- 149　[BV002](../assets/events/work/BV002.webp)　二千社分のサポートはうち？
- 150　[BV003](../assets/events/work/BV003.webp)　競合と同じ値段なら契約更新
- 151　[NW001](../assets/events/work/NW001.webp)　友人が営業トップを連れてきた
- 152　[NW002](../assets/events/work/NW002.webp)　初対面の客が友達価格を要求

### 20　起業家の現実

- 153　[SA001](../assets/events/work/SA001.webp)　資金難の私に起業家賞
- 154　[SA004](../assets/events/work/SA004.webp)　昨年の受賞者に連絡がつかない
- 155　[SA010](../assets/events/work/SA010.webp)　会社は高評価、住宅ローンは？
- 156　[SA011](../assets/events/work/SA011.webp)　求人の給与が古参社員より高い
- 157　[SA016](../assets/events/work/SA016.webp)　同窓会でも支払いが気になる
- 158　[SA017](../assets/events/work/SA017.webp)　子どもの作文で私はずっと仕事
- 159　[SA020](../assets/events/work/SA020.webp)　平日の午後、全員が会議中
- 160　[SA026](../assets/events/work/SA026.webp)　元社員の転職先から見積依頼

### 21　その後の人生

- 161　[confess](../assets/events/work/confess.webp)　退職届の裏に入社日
- 162　[locked](../assets/events/work/locked.webp)　元社長のパスワード
- 163　[dad-call](../assets/events/work/dad-call.webp)　一代で築いた会社
- 164　[split](../assets/events/work/split.webp)　最後の決裁は私だけで
- 165　[receipt](../assets/events/work/receipt.webp)　二人で頼んだ一番高いコース
- 166　[vacation](../assets/events/work/vacation.webp)　旅の合間に社長業
- 167　[first-payment](../assets/events/work/first-payment.webp)　売った翌日に初課金
- 168　[guarantee](../assets/events/work/guarantee.webp)　個人保証だけ現役

### 22　その後の人生

- 169　[forwarded](../assets/events/work/forwarded.webp)　無断転載の常連
- 170　[ledger](../assets/events/work/ledger.webp)　父、今日からエンジェル投資家
- 171　[chair](../assets/events/work/chair.webp)　留守番の引き継ぎ
- 172　[copier](../assets/events/work/copier.webp)　最後まで離れなかった一社
- 173　[framed](../assets/events/work/framed.webp)　古巣の支払日
- 174　[debit](../assets/events/work/debit.webp)　最後の自動引き落とし
- 175　[notary](../assets/events/work/notary.webp)　二社目の報告
- 176　[flowers](../assets/events/work/flowers.webp)　退職届の続き

### 23　その後の人生

- 177　[lecture](../assets/events/work/lecture.webp)　卒業してから必修科目
- 178　[parents](../assets/events/work/parents.webp)　旅先でもうちの子自慢
- 179　[dinner](../assets/events/work/dinner.webp)　給料日が楽しみな社長
- 180　[book](../assets/events/work/book.webp)　今度は本名で出した
- 181　[competitor](../assets/events/work/competitor.webp)　元相棒、現ライバル
- 182　[partners](../assets/events/work/partners.webp)　二人だけの株主総会
- 183　[monday](../assets/events/work/monday.webp)　目覚ましを捨てた月曜日
- 184　[bug](../assets/events/work/bug.webp)　売却後もバグ修正

### 24　その後の人生

- 185　[mother](../assets/events/work/mother.webp)　投資家の育て方
- 186　[overtime](../assets/events/work/overtime.webp)　一番高く売れた残業
- 187　[review](../assets/events/work/review.webp)　元上司の人事評価
- 188　[reservation](../assets/events/work/reservation.webp)　最後に名前が残った場所
- 189　[promise](../assets/events/work/promise.webp)　最後まで残った約束
- 190　[rules](../assets/events/work/rules.webp)　昔の私に稟議を却下された
- 191　[rival](../assets/events/work/rival.webp)　市場が小さすぎたおかげ
- 192　[grad](../assets/events/work/grad.webp)　世界を変える予定だった

### 25　上場・売却・人生の決算

- 193　[zipo-man](../assets/events/work/zipo-man.webp)　上場の鐘（男性）
- 194　[zipo-woman](../assets/events/work/zipo-woman.webp)　上場の鐘（女性）
- 195　[zsale-man](../assets/events/work/zsale-man.webp)　会社の売却（男性）
- 196　[zsale-woman](../assets/events/work/zsale-woman.webp)　会社の売却（女性）
- 197　[zshort-sale-man](../assets/events/work/zshort-sale-man.webp)　売却代金の多くは投資家へ（男性）
- 198　[zshort-sale-woman](../assets/events/work/zshort-sale-woman.webp)　売却代金の多くは投資家へ（女性）
- 199　[zage-man](../assets/events/work/zage-man.webp)　人生の決算（男性）
- 200　[zage-woman](../assets/events/work/zage-woman.webp)　人生の決算（女性）

### 26　破産・廃業・退任

- 201　[zbankruptcy-man](../assets/events/work/zbankruptcy-man.webp)　破産（男性）
- 202　[zbankruptcy-woman](../assets/events/work/zbankruptcy-woman.webp)　破産（女性）
- 203　[zvoluntary-man](../assets/events/work/zvoluntary-man.webp)　自主廃業（男性）
- 204　[zvoluntary-woman](../assets/events/work/zvoluntary-woman.webp)　自主廃業（女性）
- 205　[zoust-man](../assets/events/work/zoust-man.webp)　経営権を失う（男性）
- 206　[zoust-woman](../assets/events/work/zoust-woman.webp)　経営権を失う（女性）
- 207　[zdeparture-man](../assets/events/work/zdeparture-man.webp)　引き継ぎ（男性）
- 208　[zdeparture-woman](../assets/events/work/zdeparture-woman.webp)　引き継ぎ（女性）

### 27　会社の行方と後日談

- 209　[zclosure-man](../assets/events/work/zclosure-man.webp)　会社の清算（男性）
- 210　[zclosure-woman](../assets/events/work/zclosure-woman.webp)　会社の清算（女性）
- 211　[zteam-ipo-man](../assets/events/work/zteam-ipo-man.webp)　仲間と上場（男性）
- 212　[zteam-ipo-woman](../assets/events/work/zteam-ipo-woman.webp)　仲間と上場（女性）
- 213　[zreunion-man](../assets/events/work/zreunion-man.webp)　同窓会で上場祝い（男性）
- 214　[zreunion-woman](../assets/events/work/zreunion-woman.webp)　同窓会で上場祝い（女性）
- 215　[zbootstrapped-man](../assets/events/work/zbootstrapped-man.webp)　ひとり株主、最後の一票（男性）
- 216　[zbootstrapped-woman](../assets/events/work/zbootstrapped-woman.webp)　ひとり株主、最後の一票（女性）

### 28　社内外の騒動

- 217　[TE002](../assets/events/work/TE002.webp)　代理店が自社開発と偽って販売
- 218　[SA002](../assets/events/work/SA002.webp)　調達のお知らせに二千いいね
- 219　[SA003](../assets/events/work/SA003.webp)　発表会が迫るのに製品が未完成
- 220　[SA013](../assets/events/work/SA013.webp)　幹部会は前職の同窓会
- 221　[SA014](../assets/events/work/SA014.webp)　合宿の自由時間に転職相談
- 222　[SA021](../assets/events/work/SA021.webp)　上場翌朝、もう株価が下落
- 223　[SA024](../assets/events/work/SA024.webp)　承認者が十二人になった
- 224　[SA025](../assets/events/work/SA025.webp)　前回の成功で今度の資料が通る

### 29　出資面談と会社の話題

- 225　[CO004](../assets/events/work/CO004.webp)　投資面談の帰り際
- 226　[CO005](../assets/events/work/CO005.webp)　満額出します。半分は来年
- 227　[CO006](../assets/events/work/CO006.webp)　投資家三社とも他社待ち
- 228　[CO007](../assets/events/work/CO007.webp)　出資条件は独占販売権
- 229　[CO008](../assets/events/work/CO008.webp)　契約書、昨日の版と違います
- 230　[FD003](../assets/events/work/FD003.webp)　法人の口座で初めての売上
- 231　[SA005](../assets/events/work/SA005.webp)　応募者「残業代は出ますか？」
- 232　[SA022](../assets/events/work/SA022.webp)　会ったことのない親戚から祝電

## 選択の続きと後日談

選択前は見出し、選択後は確定した行動、結末と共有カードは結末の見出しから画像を選ぶ。

- 233　[supper](../assets/events/work/supper.webp)　自宅から会社を追い出した
- 234　[track](../assets/events/work/track.webp)　元主将との朝練、再開
- 235　[fishing](../assets/events/work/fishing.webp)　土曜の電話は釣りの誘い
- 236　[flight](../assets/events/work/flight.webp)　いちばん高いキャンセル料
- 237　[textbook](../assets/events/work/textbook.webp)　流出先から入金
- 238　[birthday](../assets/events/work/birthday.webp)　誕生日休暇、三分
- 239　[floorplan](../assets/events/work/floorplan.webp)　PL002　「一緒に住まない？」
- 240　[spinner-man](../assets/events/work/spinner-man.webp)　GR002　最初の一人、何を任せる？（男性）
- 241　[spinner-woman](../assets/events/work/spinner-woman.webp)　GR002　最初の一人、何を任せる？（女性）
- 242　[renewal](../assets/events/work/renewal.webp)　GR001　更新のたびに代理店手数料
- 243　[tutor](../assets/events/work/tutor.webp)　GR002　次の講師は誰にする？
- 244　[friday](../assets/events/work/friday.webp)　GR002　金曜に限って商談の誘い
- 245　[sketch](../assets/events/work/sketch.webp)　GR002　友人との新作、次も作る？
- 246　[trainingday](../assets/events/work/trainingday.webp)　GR002　新人研修、誰がやる？
- 247　[fridaylab](../assets/events/work/fridaylab.webp)　GR002　金曜の開発を続ける？
- 248　[quote](../assets/events/work/quote.webp)　GR001　実演はできた。見積書がない
- 249　[support-call](../assets/events/work/support-call.webp)　休日当番からの戦力外通告

### 学生編に合わせた創業後の差し替え（1050 × 490 WebP）

- 250　[office-man](../assets/events/work/office-man.webp)　開発も営業も私一人
- 251　[office-woman](../assets/events/work/office-woman.webp)　開発も営業も私一人
- 252　[holders-man](../assets/events/work/holders-man.webp)　シリーズB調達成立後
- 253　[holders-woman](../assets/events/work/holders-woman.webp)　シリーズB調達成立後
- 254　[copier-desk-man](../assets/events/work/copier-desk-man.webp)　CO003-C01 で社員が増え、10人以上になった結果
- 255　[copier-desk-woman](../assets/events/work/copier-desk-woman.webp)　CO003-C01 で社員が増え、10人以上になった結果
- 256　[walkout-man](../assets/events/work/walkout-man.webp)　HT007 一斉退職
- 257　[walkout-woman](../assets/events/work/walkout-woman.webp)　HT007 一斉退職
- 258　[ceremony-man](../assets/events/work/ceremony-man.webp)　上場成立と上場の汎用結末。個別の回想画を優先
- 259　[ceremony-woman](../assets/events/work/ceremony-woman.webp)　上場成立と上場の汎用結末。個別の回想画を優先
