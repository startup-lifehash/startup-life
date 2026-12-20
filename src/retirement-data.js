// Synced from the project Drive sheet “17. Phase 3 引退までの進行と人生の振り返り”.
const RETIREMENT_DATA = {
  "settings": {
    "firstLifeAge": 40,
    "secondLifeAge": 50,
    "adviserPay": 18
  },
  "events": {
    "LC101": {
      "smallTeam": {
        "below": 15,
        "art": "assets/events/CO002.png",
        "title": "小さな見積もりも社長宛て",
        "text": "休み明け、以前と同じ条件の見積もり依頼が届いていた。前回と同じ金額を出すために、今回も自分の確認を待っている。",
        "choices": {
          "LC101-C01": {
            "label": "少額の見積もりは定型にする",
            "result": "先に金額と例外の扱いを決めた。翌月から、確認が必要なのは例外だけになった。"
          },
          "LC101-C02": {
            "label": "自分で判断しながら新市場に出る",
            "result": "新市場で最初の契約が決まった。既存の見積もりは相変わらず自分宛てだ。"
          }
        }
      },
      "title": "決裁が社長席にたまる",
      "text": "部門の担当者だけで会議を進められるようになった。ところが、少額の見積もりも最終確認は社長のまま。休暇明けの承認待ちは何十件もある。",
      "choices": [
        {
          "id": "LC101-C01",
          "label": "少額の決裁を部門に任せる",
          "result": "部門で決めてよい範囲を定めた。翌月から、社長宛てに届くのは承認依頼より結果報告の方が多くなった。",
          "action": "keep",
          "personIncome": 15,
          "personExpense": 0,
          "companyRevenue": 43,
          "companyExpense": 22,
          "fundedRevenue": 460,
          "fundedExpense": 321,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "LC101-C02",
          "label": "自分が決裁を続け、新市場に出る",
          "result": "新市場で最初の契約が決まった。見積もりの承認は持ったままなので、会議は増えた。",
          "action": "expand",
          "personIncome": 16,
          "personExpense": 0,
          "companyRevenue": 51,
          "companyExpense": 32,
          "fundedRevenue": 520,
          "fundedExpense": 450,
          "delta": -8,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    },
    "LC102": {
      "title": "緊急連絡先が三つある",
      "text": "新人から「急ぎの依頼はどのチャットに書けばいいですか」と聞かれた。入社時に自分も迷った質問だ。部署の手順書には三つの答えが載っている。",
      "choices": [
        {
          "id": "LC102-C01",
          "label": "新人と手順書を直す",
          "result": "新人と急ぎの連絡先を一つに決めた。翌週から、違うチャットに同じ依頼を書く人が減った。",
          "action": "keep",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "LC102-C02",
          "label": "育成を任せて専門業務に戻る",
          "result": "専門の案件を選んで受けた。相談されるのは新人の手順より、自分が詳しい技術の話が増えた。",
          "action": "keep",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    },
    "LC103": {
      "title": "大口案件で予定が埋まる",
      "text": "個人で続けている仕事に、半年分のまとまった依頼が来た。受けると平日の多くが埋まる。既存の顧客にも来月の予定を返す必要がある。",
      "choices": [
        {
          "id": "LC103-C01",
          "label": "既存の顧客との仕事を続ける",
          "result": "大口の依頼を断り、既存の契約を更新した。増収は見送ったが、月ごとの稼働日を固定できた。",
          "action": "keep",
          "personIncome": 19,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "LC103-C02",
          "label": "まとまった案件で新分野に挑む",
          "result": "依頼を受けて新分野を覚えた。予定表に入れた空き枠の多くは、客先への移動に使った。",
          "action": "keep",
          "personIncome": 22,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "delta": -6,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    },
    "LC104": {
      "title": "食事会の候補日、全部会議",
      "text": "昔の仕事仲間から食事会の案内が来た。候補日は三つ。三つとも仮押さえの会議と重なっている。予約の都合で、出欠の締切は今日だ。",
      "choices": [
        {
          "id": "LC104-C01",
          "label": "予定表を押さえ、食事会に出る",
          "result": "その場で参加日を決めた。翌月にも一度集まり、次の予約候補が早めに届くようになった。",
          "action": "keep",
          "personIncome": 16,
          "personExpense": 0,
          "companyRevenue": 36,
          "companyExpense": 19,
          "fundedRevenue": 405,
          "fundedExpense": 296,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "LC104-C02",
          "label": "引き受けた仕事を優先する",
          "result": "期限どおり仕事を片づけた。食事会は欠席で返し、集合写真だけ後で届いた。",
          "action": "keep",
          "personIncome": 19,
          "personExpense": 0,
          "companyRevenue": 46,
          "companyExpense": 26,
          "fundedRevenue": 480,
          "fundedExpense": 370,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    },
    "LC105": {
      "smallTeam": {
        "below": 5,
        "text": "取引先に事情を知る人がいる。会社の運営を引き受ける話をしたら、新しい契約も自分で決められるかと聞かれた。",
        "choices": {}
      },
      "title": "後任が決裁権を求めてきた",
      "text": "次の責任者から、新規契約の承認も任せてほしいと言われた。社内の決裁表では最後の欄がまだ自分の名前になっている。鍵と署名権限をいつ渡す？",
      "choices": [
        {
          "id": "LC105-C01",
          "label": "決裁を譲り相談役に回る",
          "result": "後継者に鍵と決裁権限を渡した。最初の相談を転送したら、その日のうちに後継者の名義で返事が出た。",
          "action": "delegate",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 36,
          "companyExpense": 16,
          "fundedRevenue": 425,
          "fundedExpense": 300,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "LC105-C02",
          "label": "経営を続け、業務ごとに引き継ぐ",
          "result": "最終決裁は続け、発注や問い合わせ対応から権限を移した。会社に行かないと処理できない案件は減った。",
          "action": "keep",
          "personIncome": 16,
          "personExpense": 0,
          "companyRevenue": 40,
          "companyExpense": 21,
          "fundedRevenue": 456,
          "fundedExpense": 336,
          "delta": 7,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    },
    "LC106": {
      "title": "地元の相談会に呼ばれた",
      "text": "以前の同僚が地域の事業者向け相談会を始めた。登壇を頼まれたが、今の仕事もある。受付表には相談希望者が並び、担当者の名前が入っていない枠が一つある。",
      "choices": [
        {
          "id": "LC106-C01",
          "label": "相談会を担当し、相談枠を設ける",
          "result": "受付に担当として名前を載せた。最初の相談は会社を始める話で、二件目は請求書の再発行だった。",
          "action": "keep",
          "personIncome": 17,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "LC106-C02",
          "label": "仕事を受ける曜日を絞る",
          "result": "相談会は辞退し、引き受ける仕事と曜日を絞った。稼働日以外の依頼は翌週に回した。",
          "action": "keep",
          "personIncome": 17,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "delta": 8,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    },
    "RT001": {
      "title": "引退の手続き",
      "text": "引き継ぎ一覧はほぼ埋まった。残っているのは連絡先の変更と、退職日を知らせるメール。共有カレンダーには来年の定例まで入っている。",
      "choices": [
        {
          "id": "RT001-C01",
          "label": "引き継ぎを終えて、引退する",
          "result": "担当と連絡先を変え、引き継ぎを終えた。退職日の後にも定例の招待が届いたので、一括で辞退した。",
          "action": "retire",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "RT001-C02",
          "label": "65歳まで今のペースで続ける",
          "result": "仕事を続けることにした。毎年の契約更新に合わせ、後任に渡す案件を増やした。",
          "action": "keep",
          "personIncome": 16,
          "personExpense": 0,
          "companyRevenue": 39,
          "companyExpense": 18,
          "fundedRevenue": 435,
          "fundedExpense": 301,
          "delta": 5,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    }
  }
};

const SMALL_TEAM_PLANS = {
  LP001: {
    below: 2, title: '社長に代わってください',
    text: '社員が見積もりを送るたび、先方から私の携帯に電話が来る。「社長なら、もう少し安くなりますよね？」',
    art: 'assets/events/FD004.png',
    choices: {
      'LP001-C01': { label: '料金表を作り窓口を任せる', result: '社員が料金表を送った。先方から私に「この表、社長も守るんですか？」と来た。' },
      'LP001-C02': { label: '大口の交渉は自分で受ける', result: '大口の契約がまとまった。翌日から、どの電話も「大口の件です」で始まる。' },
    },
    repeatClient: {
      title: '単価だけ、あの頃のまま',
      text: '昔の受託先から「前と同じ条件で」と依頼が来た。添付の見積書には、当時の私の弱気が一円単位で残っている。',
      choices: {
        'LP001-C01': { label: '今の料金表を送る', result: '新しい単価で通った。値上げを渋っていたのは私だけだった。' },
        'LP001-C02': { label: '一括発注なら旧料金で受ける', result: 'まとめて発注が来た。来年の予定表が、昔の値段で埋まった。' },
      },
    },
    solo: {
      title: '見積もりは無料ですよね？',
      text: '今週は商談が五件。五社とも「まずはお見積もりを」。見積書を書いていたら、今日の納品が夜中になった。',
      choices: {
        'LP001-C01': { label: '料金表を先に送る', result: '見積もりの依頼が減った。久しぶりに、昼間に納品できた。' },
        'LP001-C02': { label: '大口だけ個別に見積もる', result: '夜中に書いた見積もりで大口の契約が決まった。翌朝五時に「もう起きてますよね？」と来た。' },
      },
    },
  },
  LP002: {
    below: 1, title: 'そろそろ営業を一人雇う？',
    text: '契約更新のたびに、同じ顧客から「担当者の方はお元気ですか」と聞かれる。毎年、私だ。',
    art: 'assets/events/FD004.png',
    choices: {
      'LP002-C01': { label: '創業者だけで回せる件数に絞る', result: '営業を減らした。来年も自分が担当する。' },
      'LP002-C02': { label: '営業担当を募集する', result: '担当者が増えた。顧客から「本当にいたんですね」と返事が来た。' },
    },
  },
};

// Plans cover the advertised period, with an early stop when cash or a milestone demands attention.
const LATER_LIFE_PLANS = Object.fromEntries([
  ['LP001', '見積もりが私の承認待ち', '商談は月曜にまとまった。金曜の今も見積書が出ていない。私の受信箱で「至急」が三通、仲良く並んでいた。', 'LC101',
    ['現場に価格と納期の決裁を任せる', '少額の決裁を渡した。最初に空いたのは、自分の朝の予定だった。', 1.01, 1.01, 9],
    ['自分が大口の契約を取り続ける', '大口契約が増えた。見積もりに添付する連絡先は、ずっと自分だった。', 1.08, 1.05, -6]],
  ['LP002', '契約更新で新規営業が止まる', '既存の顧客だけでも更新月は忙しい。新しい販路の計画書には、更新の仕事が一行も入っていない。', 'OR002',
    ['顧客を絞り、固定費を抑える', '新規の営業先を絞った。縮めた予定表の横に、毎月の入金は残った。', 1, 0.97, 11],
    ['新市場の営業担当を募る', '新しい商談が入った。採用の稟議にも、自分の名前が戻った。', 1.1, 1.07, -5, 'expand']],
  ['LP003', '新製品が来期に間に合わない', '株主は来期の数字を聞いている。製品チームの見積もりは、翌々期からしか売れない。', 'IP003',
    ['予想を下げ研究開発を続ける', '開発は続けた。業績予想のページだけ先に書き直した。', 1.06, 1.06, 4],
    ['四半期で売れる機能に絞る', '今期に売れる機能だけ通った。次の製品名はまだ議事録にない。', 1.12, 1.03, -7]],
  ['LP004', '上場してから招待が増えた会議', '決算のたびに追加で呼ばれる。誰が事業を回しているのか、取材では社長の名前しか出ない。', 'IP003',
    ['部門責任者を説明の場に出す', '質問の回答がその場で揃うようになった。取材写真には知らない顔が増えた。', 1.05, 1.03, 9],
    ['投資家対応も決裁も自分で担う', '発表日の空きがなくなった。翌日の社内会議には全部出た。', 1.09, 1.05, -9]],
  ['LP005', '顧問契約は週二日', '顧問先の代表に助言はできる。署名する権限も、毎日出勤する義務も契約に入っていない。', 'AD001',
    ['顧問先を絞り週二日で続ける', '契約書に休みの曜日も書いた。残った時間は自分のものになった。', 1, 1, 10],
    ['創業者の紹介や商談に時間を使う', '投資家を紹介した。先方からは、自分がピッチしていた頃と同じ返信が来た。', 1, 1, 2]],
  ['LP006', '顧問先から起業家の紹介依頼', '顧問先から新しい創業者の紹介を頼まれる。自分の名前で出すか、次はまた自分で始めるか。', 'AD001',
    ['顧問として創業者を紹介する', '資料を三社につないだ。自分の持分表は静かなままだった。', 1, 1, 7],
    ['顧問を辞めて再び起業する', '引き継ぎの翌朝、会社名を調べるところからやり直した。', 1, 1, -4, 'restart']],
  ['LP007', '雇われ社長の任期を決める', '株主から契約更新の条件が届いた。次の投資案より先に、いつまで代表を続けるかを書く欄がある。', 'AD002',
    ['任期を決め責任者に任せる', '任期と分担を明記した。会議に出る人が、肩書きより先に決まった。', 1, 1, 8],
    ['契約を更新し、新事業も見る', '契約の署名欄は一行。月次報告の項目は二ページ増えた。', 1, 1, -5]],
  ['LP008', '社長の任期満了、次は起業？', 'CEO契約の更新日が近い。経営を頼まれた会社には、自分の次の事業案を話していない。', 'AD002',
    ['任期を更新し事業を絞る', '株主と対象事業を決めた。今度は任期中に終わる仕事だけ予定に載せた。', 1, 1, 7],
    ['任期を終えて起業する', '予算の承認を待つ日々が終わった。最初の予算は自分の口座を見て決めた。', 1, 1, -4, 'restart']],
  ['LP009', '屋号を覚えていたのは二社', '個人で引き受けた仕事のうち、定期的に入金があるのは昔からの二社。次の数年は何に時間を使う？', 'LC103',
    ['今の仕事に絞り稼働日を減らす', '仕事は曜日で区切った。先方の連絡先に「火・木」と書かれた。', 1, 1, 8, 'keep', 3],
    ['次の起業に備え継続契約を結ぶ', '月次の入金が増えた。案件名は、今も自分の姓で呼ばれている。', 1, 1, -3, 'keep', 9]],
  ['LP010', '振込先は今も個人名義', '続けてきた案件の更新時期が来た。規模を変える代わりに、働く日を決めることもできる。', 'LC103',
    ['生活に合わせて契約を絞る', '引き受ける件数を先に伝えた。余白には、理由を書かなくてよくなった。', 1, 1, 12, 'keep', 3],
    ['製品として試してくれる客を探す', '見積もりの作業欄を一行にした。試用先から初月分の請求先が届いた。', 1, 1, 1, 'pilot', 5]],
  ['LP011', '昔の取引先から一件だけ', '仕事の整理が済んだ。知っている相手から、納期を急がない案件の連絡が届いた。', 'RC001',
    ['小さい受託で家計を立て直す', '受託から再開した。職歴より先に、口座に入金の履歴ができた。', 1, 1, 8, 'keep', 5],
    ['受託と並行して新事業を試す', '一件納めてから試作品を見せた。次の面談の話題は経歴ではなく製品だった。', 1, 1, 0, 'restart', 3]],
  ['LP012', '昔の仕事仲間から再び誘い', '働き方を変えてから、仕事を一緒に続けたいという連絡が来た。今度は終了日も自分で書ける。', 'LC106',
    ['曜日を決め今の仕事を続ける', '仕事を受ける日を決めた。空いている曜日を埋めるための営業はしなかった。', 1, 1, 11, 'keep', 3],
    ['頼まれた案件をまとめて受ける', '残りの案件を受けた。請求書の枚数と、出かけられなかった日が増えた。', 1, 1, -3, 'keep', 8]],
].map(([id, title, text, art, ...plans]) => [id, {
  title, text, art: 'assets/events/' + art + '.png',
  smallTeam: SMALL_TEAM_PLANS[id],
  choices: plans.map(([label, result, revenueFactor, costFactor, delta, action = 'keep', reservePerMonth], index) => ({
    id: id + '-C0' + (index + 1), label, result, revenueFactor, costFactor, delta, action, reservePerMonth,
    personIncome: 0, personExpense: 0, capital: 0, customerBonus: 0,
    usesCurrentAccounts: true,
  })),
}]));
