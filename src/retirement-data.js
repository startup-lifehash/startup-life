// Synced from the project Drive sheet “17. Phase 3 引退までの進行と人生の振り返り”.
const RETIREMENT_DATA = {
  "settings": {
    "firstLifeAge": 40,
    "secondLifeAge": 50,
    "earlyRetirementAge": 60,
    "retirementAge": 65,
    "adviserPay": 18
  },
  "events": {
    "LC101": {
      "title": "会議にいなくても回る会社",
      "text": "長く続いた仕事には、初期の頃には知らなかった人たちが関わっている。次の数年、また自分が会議の真ん中に座るか、それぞれの判断を任せるか。",
      "choices": [
        {
          "id": "LC101-C01",
          "label": "チームに判断を任せ、続けられる規模を選ぶ",
          "result": "いくつかの決裁をチームに渡した。自分のいない会議からも、相談より先に決まったことが届くようになった。",
          "action": "keep",
          "personIncome": 15,
          "personExpense": 0,
          "companyRevenue": 43,
          "companyExpense": 22,
          "fundedRevenue": 460,
          "fundedExpense": 321,
          "stat": "free_time",
          "delta": 9,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "LC101-C02",
          "label": "責任を引き受け、新しい市場に挑む",
          "result": "売り方を一から試して、新しい顧客を得た。慣れた仕事に戻れば休めると思っていたが、休める日がいつかはまだ決まっていない。",
          "action": "expand",
          "personIncome": 16,
          "personExpense": 0,
          "companyRevenue": 51,
          "companyExpense": 32,
          "fundedRevenue": 520,
          "fundedExpense": 450,
          "stat": "health",
          "delta": -8,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    },
    "LC102": {
      "title": "誰かの最初の仕事",
      "text": "新人から、何年も前に自分が尋ねたのと同じ質問が来た。答えはすぐに書ける。時間をつくって仕事の進め方から伝えることもできる。",
      "choices": [
        {
          "id": "LC102-C01",
          "label": "手順だけでなく、判断の仕方も伝える",
          "result": "担当の時間を少し分けて、教える時間にした。あとで後輩が書き直した手順書を読んで、こちらが教えられることもあった。",
          "action": "keep",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "stat": "relationships",
          "delta": 9,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "LC102-C02",
          "label": "専門の仕事を深める",
          "result": "引き受ける仕事を選び、得意な技術に時間をかけた。困ったときに声をかけてくる人の顔ぶれが変わった。",
          "action": "keep",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "stat": "skill.product",
          "delta": 8,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    },
    "LC103": {
      "title": "机ひとつで、続ける",
      "text": "個人で仕事を続けてきた。誰も組織図を求めない。今度まとめて仕事を任せたいと声がかかったが、机の上には今までの顧客の予定もある。",
      "choices": [
        {
          "id": "LC103-C01",
          "label": "付き合いの長い顧客と仕事を続ける",
          "result": "仕事の数を増やさず、よく分かっている相手との取引を続けた。翌月の予定を聞くときに、休みのことも話せるようになった。",
          "action": "keep",
          "personIncome": 19,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "stat": "free_time",
          "delta": 8,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "LC103-C02",
          "label": "まとまった仕事を引き受けて経験を広げる",
          "result": "働く場所と相手が変わり、新しい分野を覚えた。予定に入れた空き時間が、移動時間に変わることが増えた。",
          "action": "keep",
          "personIncome": 22,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "stat": "health",
          "delta": -6,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    },
    "LC104": {
      "title": "十年先まで空けておく",
      "text": "年に一度だった集まりが、最近は何年かに一度になった。次の日程を決めようと言われ、仕事の予定を入れるのと同じ速さで返事ができるだろうかと思った。",
      "choices": [
        {
          "id": "LC104-C01",
          "label": "仕事と同じように、会う時間を先に取る",
          "result": "次の予定をその場で決めた。会うたびに近況を最初から説明しなくてもいいくらい、顔を合わせることが増えた。",
          "action": "keep",
          "personIncome": 16,
          "personExpense": 0,
          "companyRevenue": 36,
          "companyExpense": 19,
          "fundedRevenue": 405,
          "fundedExpense": 296,
          "stat": "relationships",
          "delta": 12,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "LC104-C02",
          "label": "引き受けた仕事に集中する",
          "result": "しばらく仕事を優先した。結果は出たが、久しぶりに会った人との会話には、知らない出来事がいくつか挟まっていた。",
          "action": "keep",
          "personIncome": 19,
          "personExpense": 0,
          "companyRevenue": 46,
          "companyExpense": 26,
          "fundedRevenue": 480,
          "fundedExpense": 370,
          "stat": "relationships",
          "delta": -9,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    },
    "LC105": {
      "title": "会社の鍵を渡す日",
      "text": "長く一緒に働いた人から、次の方針を自分で決めたいと言われた。机の上には、今も自分が預かっている鍵と引き継ぎの資料がある。",
      "choices": [
        {
          "id": "LC105-C01",
          "label": "後継者に経営を任せ、必要なときだけ助言する",
          "result": "鍵と経営の判断を渡した。取引先から来た相談を新しい責任者に転送すると、自分が出ていかなくても話が進んだ。",
          "action": "delegate",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 36,
          "companyExpense": 16,
          "fundedRevenue": 425,
          "fundedExpense": 300,
          "stat": "free_time",
          "delta": 12,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "LC105-C02",
          "label": "経営を続け、引き継げる仕事から整理する",
          "result": "責任者は続けた。手放せる仕事を毎年決めたことで、会社に行かなければ片づかないことは少しずつ減った。",
          "action": "keep",
          "personIncome": 16,
          "personExpense": 0,
          "companyRevenue": 40,
          "companyExpense": 21,
          "fundedRevenue": 456,
          "fundedExpense": 336,
          "stat": "happiness",
          "delta": 7,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    },
    "LC106": {
      "title": "これから続ける仕事",
      "text": "以前一緒に働いた人から、地域で仕事の相談会を始めたと連絡が来た。参加するなら、今までと同じように全部の予定を入れる余裕はなさそうだ。",
      "choices": [
        {
          "id": "LC106-C01",
          "label": "経験を分け合う仕事に時間を使う",
          "result": "以前ならすぐに答えを出していた相談を、相手の話から聞き始めた。帰り道に次の約束が一つ増えた。",
          "action": "keep",
          "personIncome": 17,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "stat": "relationships",
          "delta": 9,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "LC106-C02",
          "label": "慣れた仕事を続け、休みのリズムを守る",
          "result": "少しずつやることを減らし、長く続けられる形にした。帰る時間が読めることは、自分にも周りにもありがたかった。",
          "action": "keep",
          "personIncome": 17,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "stat": "health",
          "delta": 8,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    },
    "RT001": {
      "title": "手帳の次のページ",
      "text": "次の予定を入れようとして手が止まった。仕事を続けた日も、仕事を置いて帰った日も、ここまでの手帳に残っている。",
      "choices": [
        {
          "id": "RT001-C01",
          "label": "仕事を引き継ぎ、引退する",
          "result": "次の担当者へ引き継ぎ、一日の予定を空けた。仕事の連絡が鳴らない夜に、ここまでのことを思い返した。",
          "action": "retire",
          "personIncome": 0,
          "personExpense": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "stat": "free_time",
          "delta": 5,
          "capital": 0,
          "customerBonus": 0
        },
        {
          "id": "RT001-C02",
          "label": "65歳まで、今のペースで続ける",
          "result": "年度ごとに仕事の量を見直した。目の前の仕事を終えるたびに、一つずつ引き継ぎの準備も進めた。",
          "action": "keep",
          "personIncome": 16,
          "personExpense": 0,
          "companyRevenue": 39,
          "companyExpense": 18,
          "fundedRevenue": 435,
          "fundedExpense": 301,
          "stat": "happiness",
          "delta": 5,
          "capital": 0,
          "customerBonus": 0
        }
      ]
    }
  }
};
