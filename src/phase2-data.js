// Phase 2のイベントと調整用の数値。Driveの「11. Phase 2 シード調達と事業拡大」から同期。
const PHASE2_DATA = {
  "settings": {
    "trialMonths": 6,
    "livingCost": 12,
    "largeSalary": 26,
    "startupSalary": 23,
    "defaultSalary": 23,
    "graduationMonth": 9,
    "investment": 8000,
    "preMoney": 32000,
    "founderSalary": 30,
    "initialEmploymentMonths": 36,
    "recoveryEmploymentMonths": 12
  },
  "events": {
    "WK001": {
      "title": "初出勤、最初の一カ月",
      "text": "最初の出社日。招待されたチャットは12個。どれが仕事用で、どれが雑談用かを聞ける人はまだいない。今月はどう動く？",
      "choices": [
        {
          "id": "WK001-C01",
          "label": "担当業務を覚える",
          "result": "手順書のリンクをたどった先に、ようやく現在の手順書があった。少しずつ一人で作業できるようになった。",
          "personIncome": 0,
          "personExpense": 0,
          "capital": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "stat": "skill.product",
          "delta": 3,
          "sideBusiness": false,
          "action": "keep",
          "customerBonus": 0
        },
        {
          "id": "WK001-C02",
          "label": "同期や他部署に会いに行く",
          "result": "誰に何を聞けばいいか分かってきた。名前を覚える方が、チャットの検索より早いこともある。",
          "personIncome": 0,
          "personExpense": 1,
          "capital": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "stat": "network",
          "delta": 5,
          "sideBusiness": false,
          "action": "keep",
          "customerBonus": 0
        }
      ]
    },
    "WK002": {
      "title": "定時のあとに",
      "text": "勤務の流れが見えてきた。帰宅して時間を使える先は、本業の勉強か、横で育てる小さな事業か。",
      "choices": [
        {
          "id": "WK002-C01",
          "label": "本業に集中する",
          "result": "仕事の段取りを覚え、どの会議で物事が決まるのか見えてきた。",
          "personIncome": 0,
          "personExpense": 0,
          "capital": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "stat": "skill.management",
          "delta": 4,
          "sideBusiness": false,
          "action": "keep",
          "customerBonus": 0
        },
        {
          "id": "WK002-C02",
          "label": "終業後に事業を試す",
          "result": "終業後の机でもう一つの仕事を始めた。試作品が一歩進んだ。",
          "personIncome": 0,
          "personExpense": 2,
          "capital": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "stat": "skill.product",
          "delta": 5,
          "sideBusiness": true,
          "action": "keep",
          "customerBonus": 0
        }
      ]
    },
    "FD001": {
      "title": "まだ法人のない事業",
      "text": "看板も会社の口座もない。目の前にあるのは試作品と、自分の生活費だ。最初の一カ月をどう使う？",
      "choices": [
        {
          "id": "FD001-C01",
          "label": "顧客候補に話を聞く",
          "result": "試作品を見せず、まず困りごとを聞いた。自分が考えていた課題と少し違っていた。",
          "personIncome": 0,
          "personExpense": 0,
          "capital": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "stat": "skill.sales",
          "delta": 4,
          "sideBusiness": false,
          "action": "keep",
          "customerBonus": 0
        },
        {
          "id": "FD001-C02",
          "label": "小さく有料で試す",
          "result": "個人で少額の試験導入を引き受けた。売上と作業費が同じ月に立った。",
          "personIncome": 4,
          "personExpense": 2,
          "capital": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "stat": "skill.sales",
          "delta": 5,
          "sideBusiness": false,
          "action": "pilot",
          "customerBonus": 0
        },
        {
          "id": "FD001-C03",
          "label": "短期の受託で生活費を補う",
          "result": "事業案の検証に使う時間が減った分、今月の生活費をまかなえた。",
          "personIncome": 12,
          "personExpense": 0,
          "capital": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "stat": "skill.product",
          "delta": 2,
          "sideBusiness": false,
          "action": "keep",
          "customerBonus": 0
        }
      ]
    },
    "FD002": {
      "title": "会社の口座を作る？",
      "text": "検証を続けるうちに、取引を法人で受ける案が出てきた。出資に使うお金は、いまは自分の生活費と同じ口座にある。",
      "choices": [
        {
          "id": "FD002-C01",
          "label": "自己資金を出して法人を設立する",
          "result": "自分の口座から会社の口座に出資した。最初の事業費は会社が支払った。",
          "personIncome": 0,
          "personExpense": 0,
          "capital": 10,
          "companyRevenue": 0,
          "companyExpense": 2,
          "stat": "skill.management",
          "delta": 4,
          "sideBusiness": false,
          "action": "keep",
          "customerBonus": 0
        },
        {
          "id": "FD002-C02",
          "label": "個人のまま試験導入を続ける",
          "result": "法人化を保留し、個人で小さな試験導入を続けた。対価と費用を自分の口座で管理した。",
          "personIncome": 4,
          "personExpense": 1,
          "capital": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "stat": "skill.product",
          "delta": 3,
          "sideBusiness": false,
          "action": "pilot",
          "customerBonus": 0
        },
        {
          "id": "FD002-C03",
          "label": "短期の受託で生活費を補う",
          "result": "法人化の判断を先に延ばし、個人で受けた仕事の収入を生活費に充てた。",
          "personIncome": 12,
          "personExpense": 0,
          "capital": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "stat": "skill.product",
          "delta": 2,
          "sideBusiness": false,
          "action": "keep",
          "customerBonus": 0
        }
      ]
    },
    "FD003": {
      "title": "法人の口座で初めての売上",
      "text": "会社の口座から事業費が落ちる。少し広げて売上を狙うか、手の届く顧客に絞るか。自分の生活費も別にかかる。",
      "choices": [
        {
          "id": "FD003-C01",
          "label": "試験導入の顧客を増やす",
          "result": "営業に時間を割き、新しい試験導入を得た。売上と導入費の両方が法人の口座に反映された。",
          "personIncome": 0,
          "personExpense": 0,
          "capital": 0,
          "companyRevenue": 6,
          "companyExpense": 3,
          "stat": "skill.sales",
          "delta": 5,
          "sideBusiness": false,
          "action": "keep",
          "customerBonus": 0
        },
        {
          "id": "FD003-C02",
          "label": "既存の顧客に絞って運営する",
          "result": "新規営業を抑え、費用を絞った。既存の試験導入にていねいに対応する時間が取れた。",
          "personIncome": 0,
          "personExpense": 0,
          "capital": 0,
          "companyRevenue": 3,
          "companyExpense": 1,
          "stat": "skill.product",
          "delta": 3,
          "sideBusiness": false,
          "action": "keep",
          "customerBonus": 0
        }
      ]
    },
    "WK003": {
      "title": "給料日の夜、独立を考える",
      "text": "給与が入るたびに、続けられる安心と、自由に使える時間の少なさが同時に見えてくる。これからの時間を何に使う？",
      "choices": [
        {
          "id": "WK003-C01",
          "label": "勤務を続けて蓄えを増やす",
          "result": "給料を受け取り、仕事の進め方にも余裕が出た。",
          "personIncome": 0,
          "personExpense": 0,
          "capital": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "stat": "skill.management",
          "delta": 3,
          "sideBusiness": false,
          "action": "keep",
          "customerBonus": 0
        },
        {
          "id": "WK003-C02",
          "label": "副業で有料の試験導入を試す",
          "result": "業務時間外に少額の受注を得た。独立を考えるときに相談できる顧客ができた。",
          "personIncome": 5,
          "personExpense": 2,
          "capital": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "stat": "skill.sales",
          "delta": 4,
          "sideBusiness": true,
          "action": "pilot",
          "customerBonus": 0
        },
        {
          "id": "WK003-C03",
          "label": "退職して、副業の検証に集中する",
          "result": "給与が途切れる月に入った。検証していた事業の手がかりを持って独立した。",
          "personIncome": 0,
          "personExpense": 0,
          "capital": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "stat": "skill.product",
          "delta": 3,
          "sideBusiness": false,
          "action": "independent",
          "customerBonus": 0
        }
      ]
    },
    "FD004": {
      "title": "小さな売上を育てる",
      "text": "試作品を使う人が少しずつ見えてきた。生活費を確保しながら検証を続けるか、法人にして取引を広げるか。",
      "choices": [
        {
          "id": "FD004-C01",
          "label": "個人で試験導入を増やす",
          "result": "少額の依頼を個人で引き受けた。紹介できる実績を一つ増やした。",
          "personIncome": 6,
          "personExpense": 1,
          "capital": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "stat": "skill.sales",
          "delta": 4,
          "sideBusiness": false,
          "action": "pilot",
          "customerBonus": 2
        },
        {
          "id": "FD004-C02",
          "label": "短期の受託で生活費と予備資金を補う",
          "result": "事業の開発時間を使って受託を終え、当面の生活費と少しの予備資金を確保した。",
          "personIncome": 16,
          "personExpense": 0,
          "capital": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "stat": "free_time",
          "delta": -3,
          "sideBusiness": false,
          "action": "keep",
          "customerBonus": 0
        },
        {
          "id": "FD004-C03",
          "label": "自己資金を出して法人を設立する",
          "result": "個人資金の一部を法人口座に移し、最初の事業費をそこから払った。",
          "personIncome": 0,
          "personExpense": 0,
          "capital": 10,
          "companyRevenue": 0,
          "companyExpense": 2,
          "stat": "skill.management",
          "delta": 4,
          "sideBusiness": false,
          "action": "keep",
          "customerBonus": 0
        }
      ]
    },
    "FD005": {
      "title": "請求先は決まった。売り先はまだない",
      "text": "仕事の話をした会社から返事が来た。「毎月頼みたい」と言われたのは、作っていた製品ではなく、先方の表計算を直す仕事だった。",
      "art": "assets/events/FD004.png",
      "choices": [
        {
          "id": "FD005-C01",
          "label": "毎月の保守契約を引き受ける",
          "result": "毎月の請求先が決まった。製品の開発日は、空いた日になった。",
          "personIncome": 0,
          "personExpense": 0,
          "capital": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "stat": "free_time",
          "delta": -3,
          "action": "keep",
          "customerBonus": 0,
          "reservePerMonth": 5
        },
        {
          "id": "FD005-C02",
          "label": "集計用のひな形を作り、有料で試してもらう",
          "result": "請求書の品名から「作業一式」を消した。今回は集計用のひな形に値段がついた。",
          "personIncome": 0,
          "personExpense": 0,
          "capital": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "stat": "skill.product",
          "delta": 4,
          "action": "pilot",
          "customerBonus": 0,
          "reservePerMonth": 1
        },
        {
          "id": "FD005-C03",
          "label": "小さな修正だけ受け、同じ悩みの会社を紹介してもらう",
          "result": "修正を終え、別の会社につないでもらった。次の面談は製品の話から始められる。",
          "personIncome": 0,
          "personExpense": 0,
          "capital": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "stat": "network",
          "delta": 5,
          "action": "keep",
          "customerBonus": 0,
          "reservePerMonth": 3
        }
      ]
    },
    "CO001": {
      "title": "次は、どこにお金を使う？",
      "text": "顧客を増やすには費用が先に出る。先に現金を守ったり、外部の出資者を迎えたりする道もある。",
      "choices": [
        {
          "id": "CO001-C01",
          "label": "先に広告費を使って顧客を増やす",
          "result": "見込み顧客は増えた。売上より先に広告費の支払いが来た。",
          "personIncome": 0,
          "personExpense": 0,
          "capital": 0,
          "companyRevenue": 4,
          "companyExpense": 10,
          "stat": "skill.sales",
          "delta": 6,
          "sideBusiness": false,
          "action": "keep",
          "customerBonus": 2
        },
        {
          "id": "CO001-C02",
          "label": "既存顧客に絞り、個人では受託をする",
          "result": "会社の費用を抑え、自分の生活費は別の仕事でまかなった。自由時間は減った。",
          "personIncome": 12,
          "personExpense": 0,
          "capital": 0,
          "companyRevenue": 3,
          "companyExpense": 1,
          "stat": "free_time",
          "delta": -4,
          "sideBusiness": false,
          "action": "keep",
          "customerBonus": 2
        },
        {
          "id": "CO001-C03",
          "label": "シード調達を受ける",
          "result": "出資は法人口座に入り、創業者の持株比率が下がった。次はチームや事業の拡大にどこまで資金を使うか決める。",
          "personIncome": 0,
          "personExpense": 0,
          "capital": 0,
          "companyRevenue": 3,
          "companyExpense": 6,
          "stat": "skill.management",
          "delta": 4,
          "sideBusiness": false,
          "action": "fund",
          "customerBonus": 2
        },
        {
          "id": "CO001-C04",
          "label": "支払いを清算して事業をたたむ",
          "result": "今月の営業を止め、残った資金を持株比率に応じて分けた。次の働き方を考える。",
          "personIncome": 0,
          "personExpense": 0,
          "capital": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "stat": "health",
          "delta": 4,
          "sideBusiness": false,
          "action": "close",
          "customerBonus": 0
        }
      ]
    },
    "PF001": {
      "title": "会社のカードで家賃は払えない",
      "art": "assets/events/FD004.png",
      "text": "会社の通帳は会社のもの。個人の引き落としが残高を超えた。知人から、生活費の不足分を補える継続の保守案件が来た。どこで時間をつくる？",
      "choices": [
        {
          "id": "PF001-C01", "label": "夜と週末を保守に充てる",
          "result": "家賃は払えた。カレンダーから土日の色が消えた。",
          "action": "keep", "stat": "happiness", "delta": -9, "reservePerMonth": 10,
          "personIncome": 0, "personExpense": 0, "capital": 0, "customerBonus": 0
        },
        {
          "id": "PF001-C02", "label": "自社の受注を減らし、平日に受ける",
          "result": "平日の保守で生活をつないだ。断った案件は、競合の導入事例になった。",
          "action": "keep", "stat": "happiness", "delta": 2, "reservePerMonth": 7,
          "personIncome": 0, "personExpense": 0, "capital": 0, "customerBonus": 0
        }
      ]
    },
    "CO002": {
      "title": "次の支払いが迫る",
      "text": "今の赤字が続くと、会社の現金はあとひと月もつかどうか。支出を絞る、資金を入れる、事業を閉じる。来月まで判断を延ばせない。",
      "choices": [
        {
          "id": "CO002-C01",
          "label": "費用を削り、個人では受託を増やす",
          "result": "広告を止め、今いる顧客への対応に絞った。個人の生活費は外の仕事で立て直した。",
          "personIncome": 18,
          "personExpense": 0,
          "capital": 0,
          "companyRevenue": 3,
          "companyExpense": 1,
          "stat": "free_time",
          "delta": -6,
          "sideBusiness": false,
          "action": "keep",
          "customerBonus": 2
        },
        {
          "id": "CO002-C02",
          "label": "自己資金を追加で入れる",
          "result": "自分の生活費に回せる現預金は減ったが、会社は支払いを続けられる状態になった。",
          "personIncome": 0,
          "personExpense": 0,
          "capital": 10,
          "companyRevenue": 30,
          "companyExpense": 6,
          "stat": "skill.management",
          "delta": 3,
          "sideBusiness": false,
          "action": "keep",
          "customerBonus": 2
        },
        {
          "id": "CO002-C03",
          "label": "シード調達を受ける",
          "result": "出資は法人口座に入り、創業者の持株比率が下がった。次はチームや事業の拡大にどこまで資金を使うか決める。",
          "personIncome": 0,
          "personExpense": 0,
          "capital": 0,
          "companyRevenue": 3,
          "companyExpense": 6,
          "stat": "skill.management",
          "delta": 4,
          "sideBusiness": false,
          "action": "fund",
          "customerBonus": 2
        },
        {
          "id": "CO002-C04",
          "label": "支払いを清算して事業をたたむ",
          "result": "法人の支払いを終え、残っていた資金を株主に分けた。次の収入源を探すことにした。",
          "personIncome": 0,
          "personExpense": 0,
          "capital": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "stat": "health",
          "delta": 4,
          "sideBusiness": false,
          "action": "close",
          "customerBonus": 0
        }
      ]
    },
    "RC001": {
      "title": "次の収入をどう確保する？",
      "text": "求人への応募、受託の見積もり、新しい事業の検証。三つの書類が机に並んでいる。家賃の支払いは来月もある。",
      "choices": [
        {
          "id": "RC001-C01",
          "label": "再就職して、再起業の準備をする",
          "result": "別の職場で働き始めた。毎月の収入を確保しながら、次に試す事業の準備を進める。",
          "personIncome": 0,
          "personExpense": 0,
          "capital": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "stat": "skill.management",
          "delta": 3,
          "sideBusiness": false,
          "action": "reemploy",
          "customerBonus": 0
        },
        {
          "id": "RC001-C02",
          "label": "受託をしながら小さく再起業する",
          "result": "個人で受託を引き受け、生活費を確保しながら新しい事業の検証を始めた。",
          "personIncome": 18,
          "personExpense": 0,
          "capital": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "stat": "skill.product",
          "delta": 3,
          "sideBusiness": false,
          "action": "restart",
          "customerBonus": 0
        }
      ]
    },
    "CO003": {
      "title": "シード資金を、どこに張る？",
      "text": "チームを組めるだけの資金が入った。市場を先に取りに行くか、小さなチームで検証を重ねるか。資金が持つ期間と、事業の伸び方が変わる。",
      "choices": [
        {
          "id": "CO003-C01",
          "label": "営業と開発をまとめて採用する",
          "staffTarget": 20,
          "result": "営業と開発の仲間が増え、顧客開拓の速度が上がった。人件費と販路への投資が先に出る。",
          "personIncome": 0,
          "personExpense": 0,
          "capital": 0,
          "companyRevenue": 210,
          "companyExpense": 430,
          "stat": "skill.sales",
          "delta": 6,
          "sideBusiness": false,
          "action": "keep",
          "customerBonus": 20
        },
        {
          "id": "CO003-C02",
          "label": "少数の経験者を採用する",
          "staffTarget": 8,
          "result": "採用を絞り、見えている顧客課題に集中した。改善が進み、次の打ち手を考える時間を残せた。",
          "personIncome": 0,
          "personExpense": 0,
          "capital": 0,
          "companyRevenue": 170,
          "companyExpense": 180,
          "stat": "skill.product",
          "delta": 6,
          "sideBusiness": false,
          "action": "keep",
          "customerBonus": 20
        },
        {
          "id": "CO003-C03",
          "label": "株主と話し合い、事業をたたむ",
          "result": "これ以上資金を使う前に事業を止めた。残った法人資金は、持分に応じて株主に分配した。",
          "personIncome": 0,
          "personExpense": 0,
          "capital": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "stat": "health",
          "delta": 4,
          "sideBusiness": false,
          "action": "close",
          "customerBonus": 0
        }
      ]
    },
    "WK006": {
      "title": "次は、自分の事業を始める",
      "text": "働きながら貯めた資金と、現場で見つけた課題がある。退職後の最初の仕事を決めよう。小さく試して反応を見るか、受託で生活費を確保しながら検証を進めるか。",
      "art": "assets/events/FD001.png",
      "choices": [
        {
          "id": "WK006-C01",
          "label": "小さな有料の試験導入から始める",
          "result": "退職後、少額の試験導入を受けた。次に何を直すか、実際に使った相手に聞ける。",
          "personIncome": 4,
          "personExpense": 2,
          "capital": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "stat": "skill.product",
          "delta": 4,
          "sideBusiness": false,
          "action": "independent",
          "customerBonus": 0
        },
        {
          "id": "WK006-C02",
          "label": "受託で生活費を確保しながら始める",
          "result": "受託を一件引き受けた。作業時間と別に、自分の事業を検証する時間も先に確保した。",
          "personIncome": 16,
          "personExpense": 0,
          "capital": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "stat": "skill.management",
          "delta": 3,
          "sideBusiness": false,
          "action": "independent",
          "customerBonus": 0
        }
      ]
    }
  }
};
