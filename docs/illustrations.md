# 起業家人生　学生時代から人生の決算まで

学生編のイベントは横幅915〜1290px、縦横比15:7のWebP。就職から創業直後は横幅900〜1290pxのWebP。ST010直後は学生編の絵を引き継ぐ。主な表示箇所を掲載。ファイル名から画像を開ける。シリーズA・B、上場の鐘などの連作は[夕暮れのドット絵](dusk-art.md)を参照。

- 背景によって出来事が変わる場面は、同じIDでも本文に合わせて絵を変える。通常の選択ではタップ後も同じ絵を使う。
- 資金調達、売却、廃業などの成立後に結果の絵を出す。売却は本人の取り分がゼロか売値の1割未満なら、買い手に会社が渡る場面を使う。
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
| FD003　開発も営業も私一人 | [solo-man.webp](../assets/events/work/solo-man.webp) ・ [solo-woman.webp](../assets/events/work/solo-woman.webp) |
| FD003　二人で創業、営業はどっち？ | [duo-man.webp](../assets/events/work/duo-man.webp) ・ [duo-woman.webp](../assets/events/work/duo-woman.webp) |
| FD003　父が一千万円の出資を申し出た | [family.webp](../assets/events/work/family.webp) |
| 父からの出資成立 | [seedfamily.webp](../assets/events/work/seedfamily.webp) |
| FD003　友人「客を三社紹介するよ」 | [friends.webp](../assets/events/work/friends.webp) |
| FD003　二社目の最初の売上 | [second.webp](../assets/events/work/second.webp) |
| GR001　実演はできた。見積書がない | [noquote.webp](../assets/events/work/noquote.webp) |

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
| シリーズB成立 | [series_b-man.webp](../assets/events/work/series_b-man.webp) ・ [series_b-woman.webp](../assets/events/work/series_b-woman.webp) |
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
| HT007　主力メンバーが一斉に退職届 | [HT007.webp](../assets/events/work/HT007.webp) |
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

## 主人公が登場する場面

| 主な場面 | 画像 |
| --- | --- |
| BR001　寝ている間に売れていた | [BR001-man.png](../assets/events/comic/BR001-man.png) ・ [BR001-woman.png](../assets/events/comic/BR001-woman.png) |
| BR003　金曜を休みにしてみる？ | [BR003-man.png](../assets/events/comic/BR003-man.png) ・ [BR003-woman.png](../assets/events/comic/BR003-woman.png) |
| CO001　次は、どこにお金を使う？ | [CO001-man.png](../assets/events/comic/CO001-man.png) ・ [CO001-woman.png](../assets/events/comic/CO001-woman.png) |
| EX001　同業から買収提案が来た | [EX001-man.png](../assets/events/comic/EX001-man.png) ・ [EX001-woman.png](../assets/events/comic/EX001-woman.png) |
| FS014　法人カード、限度額です | [FS014-man.png](../assets/events/comic/FS014-man.png) ・ [FS014-woman.png](../assets/events/comic/FS014-woman.png) |
| GR004　大口客が専用機能を求めてきた | [GR004-man.png](../assets/events/comic/GR004-man.png) ・ [GR004-woman.png](../assets/events/comic/GR004-woman.png) |
| LC104　飲み会の日程、私だけ全滅 | [LC104-man.png](../assets/events/comic/LC104-man.png) ・ [LC104-woman.png](../assets/events/comic/LC104-woman.png) |
| LF002　休日も電話が鳴る | [LF002-man.png](../assets/events/comic/LF002-man.png) ・ [LF002-woman.png](../assets/events/comic/LF002-woman.png) |
| OP001　今年も「今回限り」の値引き？ | [OP001-man.png](../assets/events/comic/OP001-man.png) ・ [OP001-woman.png](../assets/events/comic/OP001-woman.png) |
| OP002　契約書に勝手に24時間対応 | [OP002-man.png](../assets/events/comic/OP002-man.png) ・ [OP002-woman.png](../assets/events/comic/OP002-woman.png) |
| OP006　新機能の要望は「元に戻して」 | [OP006-man.png](../assets/events/comic/OP006-man.png) ・ [OP006-woman.png](../assets/events/comic/OP006-woman.png) |
| OP007　納品前に無料で使いたい | [OP007-man.png](../assets/events/comic/OP007-man.png) ・ [OP007-woman.png](../assets/events/comic/OP007-woman.png) |
| PF001　保守の仕事で生活費を補う？ | [PF001-man.png](../assets/events/comic/PF001-man.png) ・ [PF001-woman.png](../assets/events/comic/PF001-woman.png) |
| PL002　「一緒に住まない？」 | [PL002-man.png](../assets/events/comic/PL002-man.png) ・ [PL002-woman.png](../assets/events/comic/PL002-woman.png) |
| LY006　前職の株を売却できる | [paid-man.png](../assets/events/comic/paid-man.png) ・ [paid-woman.png](../assets/events/comic/paid-woman.png) |

## 会社や周囲の人たち

| 主な場面 | 画像 |
| --- | --- |
| BR002　友人が履歴書を持ってきた | [BR002.png](../assets/events/stories/BR002.png) |
| CB003　社員が無料修正に値段をつけた | [CB003.png](../assets/events/stories/CB003.png) |
| CO004　投資面談の帰り際 | [CO004.png](../assets/events/stories/CO004.png) |
| CO005　満額出します。半分は来年 | [CO005.png](../assets/events/stories/CO005.png) |
| CO006　投資家三社とも他社待ち | [CO006.png](../assets/events/stories/CO006.png) |
| CO007　出資条件は独占販売権 | [CO007.png](../assets/events/stories/CO007.png) |
| CO008　契約書、昨日の版と違います | [CO008.png](../assets/events/stories/CO008.png) |
| FS001　母校から起業の講義を頼まれた | [FS001.png](../assets/events/stories/FS001.png) |
| FS006　調達を知った父が寿司を予約 | [FS006.png](../assets/events/stories/FS006.png) |
| FS007　社長が休むと仕事が早い | [FS007.png](../assets/events/stories/FS007.png) |
| FS008　社員の口コミで応募が来た | [FS008.png](../assets/events/stories/FS008.png) |
| FS015　大家から家賃四割増しの通知 | [FS015.png](../assets/events/stories/FS015.png) |
| FS016　会社のサイトが消えそう | [FS016.png](../assets/events/stories/FS016.png) |
| FS019　三人の退職理由は営業トップ | [FS019.png](../assets/events/stories/FS019.png) |
| FS022　私抜きで私の報酬を相談中 | [FS022.png](../assets/events/stories/FS022.png) |
| FS027　黒字になったら銀行が来た | [FS027.png](../assets/events/stories/FS027.png) |
| FS028　会社の口コミが星1.8 | [FS028.png](../assets/events/stories/FS028.png) |
| FS030　社長の給料が社内最下位 | [FS030.png](../assets/events/stories/FS030.png) |
| GB001　競合が値上げ、うちに客が殺到 | [GB001.png](../assets/events/stories/GB001.png) |
| GB003　業界誌がうちの製品を紹介 | [GB003.png](../assets/events/stories/GB003.png) |
| GR001　追加の要望は三つ。予算は一つ | [GR001.png](../assets/events/stories/GR001.png) |
| LY013　社員が作った新作が大ヒット | [LY013.png](../assets/events/stories/LY013.png) |
| MA001　競合の事業、買いませんか？ | [MA001.png](../assets/events/stories/MA001.png) |
| OP003　無料の移行作業 | [OP003.png](../assets/events/stories/OP003.png) |
| OP008　導入事例の社名は非公開 | [OP008.png](../assets/events/stories/OP008.png) |
| OR001　会議で会議を減らす | [OR001.png](../assets/events/stories/OR001.png) |
| PL004　将来の話、また延期する？ | [PL004.png](../assets/events/stories/PL004.png) |
| PL008　再検査の封筒が二通 | [PL008.png](../assets/events/stories/PL008.png) |
| PL009　運動会と大事な商談が重なった | [PL009.png](../assets/events/stories/PL009.png) |
| PL010　今週三度目の夕食の予定変更 | [PL010.png](../assets/events/stories/PL010.png) |
| PL011　親の通院と定例会が重なった | [PL011.png](../assets/events/stories/PL011.png) |
| PS001　試作コードが別案件に使われた | [PS001.png](../assets/events/stories/PS001.png) |
| PS002　担当者の異動で入金が止まった | [PS002.png](../assets/events/stories/PS002.png) |
| PS004　前払いしたら外注先が音信不通 | [PS004.png](../assets/events/stories/PS004.png) |
| PS005　紹介メールの宛先に競合三社 | [PS005.png](../assets/events/stories/PS005.png) |
| PS006　利用者が増えるほど赤字に？ | [PS006.png](../assets/events/stories/PS006.png) |
| PS007　休日対応なのに土曜は無人 | [PS007.png](../assets/events/stories/PS007.png) |
| PS010　採用手数料の返金は今日まで | [PS010.png](../assets/events/stories/PS010.png) |
| PS011　新入社員の給与が全員に届いた | [PS011.png](../assets/events/stories/PS011.png) |
| PS012　今週の締切、全部が最優先 | [PS012.png](../assets/events/stories/PS012.png) |
| PS013　たらい回しも「解決」に集計 | [PS013.png](../assets/events/stories/PS013.png) |
| PS014　社員がパワハラを労基署に相談 | [PS014.png](../assets/events/stories/PS014.png) |
| PS015　営業トップの案件で返品が続く | [PS015.png](../assets/events/stories/PS015.png) |
| PS016　部下が連名で上司の交代を要求 | [PS016.png](../assets/events/stories/PS016.png) |
| PS017　新人研修の時間がない | [PS017.png](../assets/events/stories/PS017.png) |
| PS018　匿名なのに部署名が丸見え | [PS018.png](../assets/events/stories/PS018.png) |
| PS019　承認依頼が前任者に届き続ける | [PS019.png](../assets/events/stories/PS019.png) |
| PS020　同じ契約で予算を二重に計上 | [PS020.png](../assets/events/stories/PS020.png) |
| PS021　幹部が部下ごと転職 | [PS021.png](../assets/events/stories/PS021.png) |
| PS022　社内資料を持つ記者から質問状 | [PS022.png](../assets/events/stories/PS022.png) |
| PS023　閉鎖候補の拠点に内定者 | [PS023.png](../assets/events/stories/PS023.png) |
| PS024　帳簿にない支払いが発覚 | [PS024.png](../assets/events/stories/PS024.png) |
| PS025　取締役会で私がクビに？ | [PS025.png](../assets/events/stories/PS025.png) |
| PS028　担当の監査法人が辞任 | [PS028.png](../assets/events/stories/PS028.png) |
| PS032　食卓が会社の机になった | [PS032.png](../assets/events/stories/PS032.png) |
| SA017　子どもの作文で私はずっと仕事 | [SA017.png](../assets/events/stories/SA017.png) |
| FS004　失敗談に出版のオファー | [book.png](../assets/events/stories/book.png) |
| GR003　支店同士で値下げ合戦 | [branches.png](../assets/events/stories/branches.png) |
| 留守番の引き継ぎ | [chair.png](../assets/events/stories/chair.png) |
| 元相棒、現ライバル | [competitor.png](../assets/events/stories/competitor.png) |
| 最後まで離れなかった一社 | [copier.png](../assets/events/stories/copier.png) |
| 最後の自動引き落とし | [debit.png](../assets/events/stories/debit.png) |
| GR003　大手の条件は専任担当 | [dedicated.png](../assets/events/stories/dedicated.png) |
| 給料日が楽しみな社長 | [dinner.png](../assets/events/stories/dinner.png) |
| 退職届の続き | [flowers.png](../assets/events/stories/flowers.png) |
| 古巣の支払日 | [framed.png](../assets/events/stories/framed.png) |
| GR002　月末に問い合わせが殺到 | [hotline.png](../assets/events/stories/hotline.png) |
| 卒業してから必修科目 | [lecture.png](../assets/events/stories/lecture.png) |
| FA003　母が私の役員報酬をチェック | [ledger.png](../assets/events/stories/ledger.png) |
| RE001　もう一度、会社を作る？ | [notary.png](../assets/events/stories/notary.png) |
| LY010　父が取締役を辞めたい | [parents.png](../assets/events/stories/parents.png) |
| LY011　共同創業者が半年休めと言う | [partners.png](../assets/events/stories/partners.png) |
| OR002　取引先がうちの製品を改名 | [rebrand.png](../assets/events/stories/rebrand.png) |
| PL003　同窓会の会費、社長は倍？ | [receipt.png](../assets/events/stories/receipt.png) |
| GR003　人を雇って新規開拓する？ | [rookies.png](../assets/events/stories/rookies.png) |
| LY014　ついに一カ月休める | [trip.png](../assets/events/stories/trip.png) |
| ご祝儀の回収率 | [wedding.png](../assets/events/stories/wedding.png) |

## 結末とその後

| 主な場面 | 画像 |
| --- | --- |
| 経営継続 | [age-man.png](../assets/endings/comic/age-man.png) ・ [age-woman.png](../assets/endings/comic/age-woman.png) |
| 法人倒産 | [bankruptcy-man.png](../assets/endings/comic/bankruptcy-man.png) ・ [bankruptcy-woman.png](../assets/endings/comic/bankruptcy-woman.png) |
| ひとり株主、最後の一票 | [bootstrapped-man.png](../assets/endings/comic/bootstrapped-man.png) ・ [bootstrapped-woman.png](../assets/endings/comic/bootstrapped-woman.png) |
| 事業清算 | [closure-man.png](../assets/endings/comic/closure-man.png) ・ [closure-woman.png](../assets/endings/comic/closure-woman.png) |
| 退職届の裏に入社日 | [confess-man.png](../assets/endings/comic/confess-man.png) ・ [confess-woman.png](../assets/endings/comic/confess-woman.png) |
| LF002　朝六時の父と「一代で築いた会社」 | [dad-call-man.png](../assets/endings/comic/dad-call-man.png) ・ [dad-call-woman.png](../assets/endings/comic/dad-call-woman.png) |
| 代表退任 | [departure-man.png](../assets/endings/comic/departure-man.png) ・ [departure-woman.png](../assets/endings/comic/departure-woman.png) |
| 売った翌日に初課金 | [first-payment-man.png](../assets/endings/comic/first-payment-man.png) ・ [first-payment-woman.png](../assets/endings/comic/first-payment-woman.png) |
| 無断転載の常連 | [forwarded-man.png](../assets/endings/comic/forwarded-man.png) ・ [forwarded-woman.png](../assets/endings/comic/forwarded-woman.png) |
| 個人保証だけ現役 | [guarantee-man.png](../assets/endings/comic/guarantee-man.png) ・ [guarantee-woman.png](../assets/endings/comic/guarantee-woman.png) |
| 株式上場 | [ipo-man.png](../assets/endings/comic/ipo-man.png) ・ [ipo-woman.png](../assets/endings/comic/ipo-woman.png) |
| 元社長のパスワード | [locked-man.png](../assets/endings/comic/locked-man.png) ・ [locked-woman.png](../assets/endings/comic/locked-woman.png) |
| 経営権喪失 | [oust-man.png](../assets/endings/comic/oust-man.png) ・ [oust-woman.png](../assets/endings/comic/oust-woman.png) |
| 二人で頼んだ一番高いコース | [receipt-man.png](../assets/endings/comic/receipt-man.png) ・ [receipt-woman.png](../assets/endings/comic/receipt-woman.png) |
| 会社売却 | [sale-man.png](../assets/endings/comic/sale-man.png) ・ [sale-woman.png](../assets/endings/comic/sale-woman.png) |
| 会社売却で取り分がわずか、またはゼロ | [short-sale-man.png](../assets/endings/comic/short-sale-man.png) ・ [short-sale-woman.png](../assets/endings/comic/short-sale-woman.png) |
| 最後まで会計係 | [split-man.png](../assets/endings/comic/split-man.png) ・ [split-woman.png](../assets/endings/comic/split-woman.png) |
| 旅の合間に社長業 | [vacation-man.png](../assets/endings/comic/vacation-man.png) ・ [vacation-woman.png](../assets/endings/comic/vacation-woman.png) |
| 自主廃業 | [voluntary-man.png](../assets/endings/comic/voluntary-man.png) ・ [voluntary-woman.png](../assets/endings/comic/voluntary-woman.png) |
