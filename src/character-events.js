// Synced from the project Drive sheet “12. 主人公選択・先輩創業者と投資家のイベント”.
const CHARACTER_EVENTS = {
  "mentor": {
    "event": {
      "event_id": "ST011",
      "title": "先輩創業者の名刺",
      "description": "交流会の帰り際、女性創業者の先輩が声をかけてきた。「最初の一社を探してるなら、顔をつなげるよ。資金の話なら、議事録を嫌がらない人も知ってる」",
      "career_conditions": "STUDENT",
      "other_conditions": "avatar=woman AND flag.startup_interest=true",
      "weight": 100,
      "priority": 95
    },
    "art": "assets/events/ST011.png",
    "choices": [
      {
        "choice_id": "ST011-C01",
        "event_id": "ST011",
        "label": "顧客候補を紹介してもらう",
        "display_order": 1
      },
      {
        "choice_id": "ST011-C02",
        "event_id": "ST011",
        "label": "投資家を紹介してもらう",
        "display_order": 2
      },
      {
        "choice_id": "ST011-C03",
        "event_id": "ST011",
        "label": "お礼を伝え、今は自分で進める",
        "display_order": 3
      }
    ],
    "outcomes": [
      {
        "outcome_id": "ST011-C01-O01",
        "choice_id": "ST011-C01",
        "result_text": "先輩が、同じ課題に悩む会社につないでくれた。先方は試作品を見てくれるという。",
        "base_weight": 100,
        "elapsed_months": 0,
        "set_flags": "mentor_customer"
      },
      {
        "outcome_id": "ST011-C02-O01",
        "choice_id": "ST011-C02",
        "result_text": "先輩は、事業の数字で話ができる投資家を紹介してくれた。売上が立ったら、正式な面談を申し込める。",
        "base_weight": 100,
        "elapsed_months": 0,
        "set_flags": "mentor_investor"
      },
      {
        "outcome_id": "ST011-C03-O01",
        "choice_id": "ST011-C03",
        "result_text": "連絡先を交換し、今日は帰ることにした。先輩が最後に言う。「困ったら連絡して。相談は資本政策に響かないから」",
        "base_weight": 100,
        "elapsed_months": 0,
        "set_flags": ""
      }
    ]
  },
  "investor": {
    "id": "CO004",
    "title": "投資面談の帰り際",
    "text": "売上の説明をしていたのに、投資家は容姿の話を始めた。面談の最後に言う。「続きは二人きりの会食で。そういう場の方が、本音で話せるでしょ？」",
    "art": "assets/events/CO004.png",
    "choices": [
      {
        "id": "CO004-C01",
        "label": "事業の話に戻し、条件を書面で確認する",
        "result": "会食は断り、条件を書面で確認した。投資は正式な手続きでまとまった。",
        "decision": "fund"
      },
      {
        "id": "CO004-C02",
        "label": "同席者を入れて、正式な面談を申し込む",
        "result": "同席者と議事録のある面談に切り替えた。話題が売上と事業計画に戻り、出資条件がまとまった。",
        "decision": "fund"
      },
      {
        "id": "CO004-C03",
        "label": "交渉を切り上げ、別の投資家を探す",
        "result": "その場の交渉を終えた。創業者仲間から、事業の話ができる別の投資家を紹介してもらった。",
        "decision": "redirect"
      }
    ]
  }
};

const SEED_MEETINGS = [
  {
    id: 'CO005', title: '満額出します。半分は来年',
    text: '投資委員会は満額を承認した。入金予定表を見ると、半分は来年の再審査に通った場合だけだ。',
    art: 'assets/events/CO001.png',
    choices: [
      { id: 'CO005-C01', label: '一括入金の条件で交渉する', result: '一括で入金する契約にまとまった。', decision: 'fund', declineAdjustment: 10 },
      { id: 'CO005-C02', label: '先に入る半分で採用計画を組む', result: '先に入った分だけで計画を組んだ。残りは来年の審査次第だ。', decision: 'fund', partial: true },
    ],
  }, {
    id: 'CO006', title: 'リードが決まれば出します',
    text: '三社から返信が届いた。全社が二番手を希望している。投資家候補の一覧には誰も一番上に名前を書いていない。',
    art: 'assets/events/HT005.png',
    choices: [
      { id: 'CO006-C01', label: '条件を見直して一社に絞る', result: '条件を見直し、一社が主幹事を引き受けた。', decision: 'fund', lowerValuation: true },
      { id: 'CO006-C02', label: '既存顧客に前払いを相談する', result: '顧客から次回分の前金が入った。株主名簿は変わらなかった。', decision: 'advance' },
    ],
  }, {
    id: 'CO007', title: '出資条件は独占販売権',
    text: '事業会社が販路を提供すると言う。ただし一年間、同業他社とは直接契約しないことが条件だ。',
    art: 'assets/events/CO001.png',
    choices: [
      { id: 'CO007-C01', label: '独占の対象を一年間に限って合意する', result: '一年間の独占を契約に入れた。販路は増えたが、同業への直販は一年先になった。', decision: 'fund', exclusive: true },
      { id: 'CO007-C02', label: '直販を続け、別の出資者を探す', result: '独占条項は見送り、別の出資者との日程を取った。', decision: 'redirect' },
    ],
  }, {
    id: 'CO008', title: '契約書、昨日の版と違います',
    text: '署名直前の契約に、投資家が取締役を一人指名できる条項が増えていた。変更履歴には「体裁の調整」と書いてある。',
    art: 'assets/events/CO001.png',
    choices: [
      { id: 'CO008-C01', label: '差し戻して元の条件で再審査を頼む', result: '差し戻した条項は外れ、元の条件で出資が決まった。', decision: 'fund', declineAdjustment: 10 },
      { id: 'CO008-C02', label: '取締役の指名権を認める', result: '契約を結んだ。次の取締役会には、出資者が指名した取締役が出席する。', decision: 'fund', boardSeat: true },
    ],
  },
];
