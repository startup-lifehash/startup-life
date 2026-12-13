// Synced from the project Drive sheet “19. イベントの分岐と挿絵”.
const VARIETY_DATA = {
  "settings": {
    "employeeMinMonths": 12,
    "businessMinMonths": 36,
    "fallbackWeight": 2,
    "recentEvents": 2,
    "maxAppearances": 2,
    "experienceBonus": 12
  },
  "events": {
    "WV001": {
      "fallback": "WK003",
      "weight": 4,
      "title": "昇進資料に、別の名前",
      "text": "部長が役員会に出す資料を送ってきた。3カ月かけた改善案の表紙には、あなたの名前の上に課長の名前が貼ってある。修正の締切は今日の17時。",
      "priorChoices": [
        "WK004-C02"
      ],
      "experienceNote": "社外の試験導入で得た数字を添えられる。",
      "choices": [
        {
          "id": "WV001-C01",
          "label": "修正履歴を添え、役員にも送る",
          "result": "表紙が連名になった。発表は課長が担当し、質問の時間だけ名前を呼ばれた。",
          "stat": "reputation",
          "delta": 2,
          "action": "keep",
          "capital": 0,
          "personIncome": 0,
          "personExpense": 0,
          "customerBonus": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "outcomes": [
            {
              "outcome": "win",
              "weight": 35,
              "result": "修正履歴を見た役員に呼ばれ、次の改善会議で自分が説明することになった。課長は最前列にいた。",
              "delta": 12,
              "personBonus": 0,
              "companyRevenue": 0,
              "companyExpense": 0,
              "fundedRevenue": 0,
              "fundedExpense": 0
            },
            {
              "outcome": "mixed",
              "weight": 30,
              "result": "表紙が連名になった。発表は課長が担当し、質問の時間だけ名前を呼ばれた。",
              "delta": 2,
              "personBonus": 0,
              "companyRevenue": 0,
              "companyExpense": 0,
              "fundedRevenue": 0,
              "fundedExpense": 0
            },
            {
              "outcome": "loss",
              "weight": 35,
              "result": "役員会では『連絡経路の整理』が議題に追加された。来月の改善会議から外され、修正履歴だけが残った。",
              "delta": -10,
              "personBonus": 0,
              "companyRevenue": 0,
              "companyExpense": 0,
              "fundedRevenue": 0,
              "fundedExpense": 0
            }
          ]
        },
        {
          "id": "WV001-C02",
          "label": "課長と話し、実績と担当を文中に残す",
          "result": "担当名は末尾の参考ページに入った。評価面談用にはそのページを保存した。",
          "stat": "reputation",
          "delta": 2,
          "action": "keep",
          "capital": 0,
          "personIncome": 0,
          "personExpense": 0,
          "customerBonus": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "outcomes": [
            {
              "outcome": "win",
              "weight": 22,
              "result": "主担当として役員資料に載り、評価面談でも改善前後の数字を説明できた。",
              "delta": 8,
              "personBonus": 0,
              "companyRevenue": 0,
              "companyExpense": 0,
              "fundedRevenue": 0,
              "fundedExpense": 0
            },
            {
              "outcome": "mixed",
              "weight": 58,
              "result": "担当名は末尾の参考ページに入った。評価面談用にはそのページを保存した。",
              "delta": 2,
              "personBonus": 0,
              "companyRevenue": 0,
              "companyExpense": 0,
              "fundedRevenue": 0,
              "fundedExpense": 0
            },
            {
              "outcome": "loss",
              "weight": 20,
              "result": "課長は担当を書くと約束した。配布されたのは、修正の一つ前のPDFだった。",
              "delta": -5,
              "personBonus": 0,
              "companyRevenue": 0,
              "companyExpense": 0,
              "fundedRevenue": 0,
              "fundedExpense": 0
            }
          ]
        }
      ]
    },
    "WV002": {
      "fallback": "WK003",
      "weight": 4,
      "title": "副業申請、ハンコは三つ",
      "text": "休日に以前の取引先から試作を頼まれた。就業規則では副業可能。申請書の提出先は上司、人事、あと『その他』と書いてある。",
      "priorChoices": [
        "WK003-C02",
        "WV002-C02"
      ],
      "experienceNote": "以前から小さく案件を試してきた。今回も契約範囲を説明しやすい。",
      "choices": [
        {
          "id": "WV002-C01",
          "label": "先に正式な兼業申請を出す",
          "result": "承認は間に合った。依頼主の予算は他社で消化され、次に相談する相手として連絡先だけ残った。",
          "stat": "network",
          "delta": 3,
          "action": "keep",
          "capital": 0,
          "personIncome": 0,
          "personExpense": 0,
          "customerBonus": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "outcomes": [
            {
              "outcome": "win",
              "weight": 32,
              "result": "条件を『休日・競業なし』に絞って承認が下りた。試作は有償になり、継続の相談も来た。",
              "delta": 10,
              "personBonus": 8,
              "companyRevenue": 0,
              "companyExpense": 0,
              "fundedRevenue": 0,
              "fundedExpense": 0,
              "effect": "side_business"
            },
            {
              "outcome": "mixed",
              "weight": 38,
              "result": "承認は間に合った。依頼主の予算は他社で消化され、次に相談する相手として連絡先だけ残った。",
              "delta": 3,
              "personBonus": 0,
              "companyRevenue": 0,
              "companyExpense": 0,
              "fundedRevenue": 0,
              "fundedExpense": 0,
              "effect": "side_business"
            },
            {
              "outcome": "loss",
              "weight": 30,
              "result": "『その他』の押印者が決まらず、発注期限を過ぎた。先方は別の担当者を見つけた。",
              "delta": -8,
              "personBonus": 0,
              "companyRevenue": 0,
              "companyExpense": 0,
              "fundedRevenue": 0,
              "fundedExpense": 0
            }
          ]
        },
        {
          "id": "WV002-C02",
          "label": "今は仕事を受けず、依頼内容だけ確かめる",
          "result": "先方の困り事は分かった。契約の前に社内で確認したい条件を手元に残した。",
          "stat": "network",
          "delta": 2,
          "action": "keep",
          "capital": 0,
          "personIncome": 0,
          "personExpense": 0,
          "customerBonus": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "outcomes": [
            {
              "outcome": "win",
              "weight": 20,
              "result": "先方の課題を切り分けたところ、来月も検証が要ると分かった。発注時にまず連絡をもらえることになった。",
              "delta": 8,
              "personBonus": 0,
              "companyRevenue": 0,
              "companyExpense": 0,
              "fundedRevenue": 0,
              "fundedExpense": 0
            },
            {
              "outcome": "mixed",
              "weight": 62,
              "result": "先方の困り事は分かった。契約の前に社内で確認したい条件を手元に残した。",
              "delta": 2,
              "personBonus": 0,
              "companyRevenue": 0,
              "companyExpense": 0,
              "fundedRevenue": 0,
              "fundedExpense": 0
            },
            {
              "outcome": "loss",
              "weight": 18,
              "result": "予算は今週限りだった。丁寧にヒアリングしている間に、見積もりを先に出した会社が受けた。",
              "delta": -4,
              "personBonus": 0,
              "companyRevenue": 0,
              "companyExpense": 0,
              "fundedRevenue": 0,
              "fundedExpense": 0
            }
          ]
        }
      ]
    },
    "WV003": {
      "fallback": "WK003",
      "weight": 4,
      "title": "売上予定、実績欄に入る",
      "text": "月末の会議。まだ口約束の受注が売上実績に入っていた。課長は『来月売れれば計算は合う』と言う。資料は10分後に役員へ送られる。",
      "priorChoices": [
        "WK001-C01",
        "WV001-C02"
      ],
      "experienceNote": "以前から残してきた作業記録が、数字を説明する根拠になる。",
      "choices": [
        {
          "id": "WV003-C01",
          "label": "役員向け資料を差し替える",
          "result": "差し替えた資料は通った。翌週から毎朝、各部署の『確度』を集計する仕事が増えた。",
          "stat": "reputation",
          "delta": 1,
          "action": "keep",
          "capital": 0,
          "personIncome": 0,
          "personExpense": 0,
          "customerBonus": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "outcomes": [
            {
              "outcome": "win",
              "weight": 35,
              "result": "役員が正式な発注書を求めた。来月から売上認識の確認を担当することになった。",
              "delta": 12,
              "personBonus": 0,
              "companyRevenue": 0,
              "companyExpense": 0,
              "fundedRevenue": 0,
              "fundedExpense": 0
            },
            {
              "outcome": "mixed",
              "weight": 30,
              "result": "差し替えた資料は通った。翌週から毎朝、各部署の『確度』を集計する仕事が増えた。",
              "delta": 1,
              "personBonus": 0,
              "companyRevenue": 0,
              "companyExpense": 0,
              "fundedRevenue": 0,
              "fundedExpense": 0
            },
            {
              "outcome": "loss",
              "weight": 35,
              "result": "資料は差し替わった。営業部が予算の未達をあなたの差し替えと結び付け、次の案件会議に呼ばれなくなった。",
              "delta": -12,
              "personBonus": 0,
              "companyRevenue": 0,
              "companyExpense": 0,
              "fundedRevenue": 0,
              "fundedExpense": 0
            }
          ]
        },
        {
          "id": "WV003-C02",
          "label": "見込み欄を作って課長と差を埋める",
          "result": "見込みの注記は付いた。画面共有では表が小さくて誰も注記を読まなかった。",
          "stat": "reputation",
          "delta": 2,
          "action": "keep",
          "capital": 0,
          "personIncome": 0,
          "personExpense": 0,
          "customerBonus": 0,
          "companyRevenue": 0,
          "companyExpense": 0,
          "fundedRevenue": 0,
          "fundedExpense": 0,
          "outcomes": [
            {
              "outcome": "win",
              "weight": 22,
              "result": "役員が見込みと確定を見分けられるようになった。翌月からその書式が全部署に広がった。",
              "delta": 8,
              "personBonus": 0,
              "companyRevenue": 0,
              "companyExpense": 0,
              "fundedRevenue": 0,
              "fundedExpense": 0
            },
            {
              "outcome": "mixed",
              "weight": 58,
              "result": "見込みの注記は付いた。画面共有では表が小さくて誰も注記を読まなかった。",
              "delta": 2,
              "personBonus": 0,
              "companyRevenue": 0,
              "companyExpense": 0,
              "fundedRevenue": 0,
              "fundedExpense": 0
            },
            {
              "outcome": "loss",
              "weight": 20,
              "result": "確定と見込みの合計だけが上の会議へ持って行かれた。翌週、数字の根拠を求められたのは自分だった。",
              "delta": -6,
              "personBonus": 0,
              "companyRevenue": 0,
              "companyExpense": 0,
              "fundedRevenue": 0,
              "fundedExpense": 0
            }
          ]
        }
      ]
    },
    "BV001": {
      "fallback": "GR004",
      "weight": 4,
      "title": "調達部から、37項目",
      "text": "法人向け有償トライアルの最終日。先方の購買部から、障害時の連絡網を含む37項目が届いた。金曜までに書類が揃わないと、稟議が翌四半期にずれる。",
      "priorChoices": [
        "OR002-C02",
        "GR004-C02"
      ],
      "experienceNote": "共通機能への投資が進んでいるので、運用と保守の範囲を説明しやすい。",
      "choices": [
        {
          "id": "BV001-C01",
          "label": "金曜までに全部回答して本契約を狙う",
          "result": "証跡の差し替えを条件に1部署だけ契約した。残りは次の監査を待つ。",
          "stat": "skill.management",
          "delta": 3,
          "action": "stabilize",
          "capital": 0,
          "personIncome": 0,
          "personExpense": 0,
          "customerBonus": 0,
          "companyRevenue": 19,
          "companyExpense": 12,
          "fundedRevenue": 196,
          "fundedExpense": 147,
          "outcomes": [
            {
              "outcome": "win",
              "weight": 34,
              "result": "緊急連絡先を埋めた最後の1枚で稟議が通った。1部署の試用から全社契約に切り替わった。",
              "delta": 10,
              "personBonus": 0,
              "companyRevenue": 49,
              "companyExpense": 16,
              "fundedRevenue": 330,
              "fundedExpense": 179
            },
            {
              "outcome": "mixed",
              "weight": 30,
              "result": "証跡の差し替えを条件に1部署だけ契約した。残りは次の監査を待つ。",
              "delta": 3,
              "personBonus": 0,
              "companyRevenue": 19,
              "companyExpense": 12,
              "fundedRevenue": 196,
              "fundedExpense": 147
            },
            {
              "outcome": "loss",
              "weight": 36,
              "result": "購買承認の直前で監査証跡の不足を指摘された。全社導入は翌四半期へ。審査期間中の外注費が残った。",
              "delta": -8,
              "personBonus": 0,
              "companyRevenue": 7,
              "companyExpense": 13,
              "fundedRevenue": 130,
              "fundedExpense": 190
            }
          ]
        },
        {
          "id": "BV001-C02",
          "label": "利用部署を絞った契約を先に結ぶ",
          "result": "利用部署と短期契約を結んだ。次の更新までは同じ規模で保守を続ける。",
          "stat": "skill.management",
          "delta": 3,
          "action": "stabilize",
          "capital": 0,
          "personIncome": 0,
          "personExpense": 0,
          "customerBonus": 0,
          "companyRevenue": 18,
          "companyExpense": 9,
          "fundedRevenue": 191,
          "fundedExpense": 143,
          "outcomes": [
            {
              "outcome": "win",
              "weight": 23,
              "result": "少人数なら購買審査の範囲を狭められた。利用部署がそのまま有料で導入した。",
              "delta": 7,
              "personBonus": 0,
              "companyRevenue": 32,
              "companyExpense": 10,
              "fundedRevenue": 260,
              "fundedExpense": 150
            },
            {
              "outcome": "mixed",
              "weight": 59,
              "result": "利用部署と短期契約を結んだ。次の更新までは同じ規模で保守を続ける。",
              "delta": 3,
              "personBonus": 0,
              "companyRevenue": 18,
              "companyExpense": 9,
              "fundedRevenue": 191,
              "fundedExpense": 143
            },
            {
              "outcome": "loss",
              "weight": 18,
              "result": "有料化には縮小契約でも同じ審査が必要だった。まず既存顧客の運用を守った。",
              "delta": -4,
              "personBonus": 0,
              "companyRevenue": 10,
              "companyExpense": 11,
              "fundedRevenue": 149,
              "fundedExpense": 159
            }
          ]
        }
      ]
    },
    "BV002": {
      "fallback": "GR004",
      "weight": 4,
      "title": "二千社に売れる。電話は御社へ",
      "text": "販売代理店が二千社への一斉案内を提案してきた。契約書では一次サポートも返金対応も全部こちら持ち。担当者は『販売に集中できる設計です』と説明した。",
      "priorChoices": [
        "BV001-C02",
        "OR002-C02"
      ],
      "experienceNote": "以前の交渉で、導入とサポートの範囲を先に決めた経験がある。",
      "choices": [
        {
          "id": "BV002-C01",
          "label": "販売を先に始め、問い合わせ窓口を増やす",
          "result": "契約は入った。販売時に伝わっていない仕様の確認に、毎週の定例が一つ増えた。",
          "stat": "health",
          "delta": -6,
          "action": "stabilize",
          "capital": 0,
          "personIncome": 0,
          "personExpense": 0,
          "customerBonus": 0,
          "companyRevenue": 21,
          "companyExpense": 16,
          "fundedRevenue": 225,
          "fundedExpense": 190,
          "outcomes": [
            {
              "outcome": "win",
              "weight": 36,
              "result": "案内先の数社がまとまって契約した。問い合わせは一つの窓口でさばけ、売上が伸びた。",
              "delta": 3,
              "personBonus": 0,
              "companyRevenue": 55,
              "companyExpense": 18,
              "fundedRevenue": 375,
              "fundedExpense": 215
            },
            {
              "outcome": "mixed",
              "weight": 29,
              "result": "契約は入った。販売時に伝わっていない仕様の確認に、毎週の定例が一つ増えた。",
              "delta": -6,
              "personBonus": 0,
              "companyRevenue": 21,
              "companyExpense": 16,
              "fundedRevenue": 225,
              "fundedExpense": 190
            },
            {
              "outcome": "loss",
              "weight": 35,
              "result": "案内の直後、無料デモを求める電話だけが鳴った。返金もこちらで受け、代理店経由の受注を止めた。",
              "delta": -16,
              "personBonus": 0,
              "companyRevenue": 8,
              "companyExpense": 15,
              "fundedRevenue": 158,
              "fundedExpense": 223
            }
          ]
        },
        {
          "id": "BV002-C02",
          "label": "対象を50社に絞り、分担を契約書に入れる",
          "result": "50社のうち数件が商談に進んだ。サポートの分担は守られた。",
          "stat": "health",
          "delta": 2,
          "action": "stabilize",
          "capital": 0,
          "personIncome": 0,
          "personExpense": 0,
          "customerBonus": 0,
          "companyRevenue": 21,
          "companyExpense": 11,
          "fundedRevenue": 212,
          "fundedExpense": 158,
          "outcomes": [
            {
              "outcome": "win",
              "weight": 23,
              "result": "代理店が初回説明を引き受けた。50社のうち複数が有料で使い始め、窓口の負担は増えなかった。",
              "delta": 7,
              "personBonus": 0,
              "companyRevenue": 33,
              "companyExpense": 11,
              "fundedRevenue": 277,
              "fundedExpense": 167
            },
            {
              "outcome": "mixed",
              "weight": 58,
              "result": "50社のうち数件が商談に進んだ。サポートの分担は守られた。",
              "delta": 2,
              "personBonus": 0,
              "companyRevenue": 21,
              "companyExpense": 11,
              "fundedRevenue": 212,
              "fundedExpense": 158
            },
            {
              "outcome": "loss",
              "weight": 19,
              "result": "代理店は独占販売を求め、試験契約から手を引いた。新しい問い合わせがないまま準備費が出た。",
              "delta": -4,
              "personBonus": 0,
              "companyRevenue": 11,
              "companyExpense": 12,
              "fundedRevenue": 143,
              "fundedExpense": 158
            }
          ]
        }
      ]
    },
    "BV003": {
      "fallback": "GR004",
      "weight": 4,
      "title": "次の請求書だけ、半額に",
      "text": "更新直前の顧客が、競合の見積書を広げた。『同じ価格なら更新します』というメールは、先方の利用部門にもCCされている。",
      "priorChoices": [
        "GR004-C02",
        "BV001-C02"
      ],
      "experienceNote": "取引先を分散し、サポートの範囲も分けてきた。値下げ以外の提案を持ち込める。",
      "choices": [
        {
          "id": "BV003-C01",
          "label": "値段を守り、利用部署を絞る提案をする",
          "result": "席数が減った。単価は維持できたので、空いた時間を別の顧客に回した。",
          "stat": "skill.sales",
          "delta": 4,
          "action": "stabilize",
          "capital": 0,
          "personIncome": 0,
          "personExpense": 0,
          "customerBonus": 0,
          "companyRevenue": 20,
          "companyExpense": 11,
          "fundedRevenue": 206,
          "fundedExpense": 156,
          "outcomes": [
            {
              "outcome": "win",
              "weight": 31,
              "result": "利用部署の責任者が、必要な席だけでも残したいと答えた。単価を守って更新し、別部署にも紹介された。",
              "delta": 11,
              "personBonus": 0,
              "companyRevenue": 39,
              "companyExpense": 10,
              "fundedRevenue": 320,
              "fundedExpense": 166
            },
            {
              "outcome": "mixed",
              "weight": 32,
              "result": "席数が減った。単価は維持できたので、空いた時間を別の顧客に回した。",
              "delta": 4,
              "personBonus": 0,
              "companyRevenue": 20,
              "companyExpense": 11,
              "fundedRevenue": 206,
              "fundedExpense": 156
            },
            {
              "outcome": "loss",
              "weight": 37,
              "result": "購買担当が競合へ移した。同じ用途の見込み客も値下げを条件にしていたので、残る顧客の使い方から検証をやり直す。",
              "delta": -11,
              "personBonus": 0,
              "companyRevenue": 8,
              "companyExpense": 15,
              "fundedRevenue": 132,
              "fundedExpense": 199,
              "effect": "pivot"
            }
          ]
        },
        {
          "id": "BV003-C02",
          "label": "契約期間を延ばす条件で値下げする",
          "result": "契約は続いた。割引が残ったので、追加の要望は次回更新で扱うことにした。",
          "stat": "skill.sales",
          "delta": 1,
          "action": "stabilize",
          "capital": 0,
          "personIncome": 0,
          "personExpense": 0,
          "customerBonus": 0,
          "companyRevenue": 17,
          "companyExpense": 11,
          "fundedRevenue": 192,
          "fundedExpense": 159,
          "outcomes": [
            {
              "outcome": "win",
              "weight": 22,
              "result": "年度内の一括契約と引き換えに割り引いた。サポート枠も明文化でき、想定より利益が残った。",
              "delta": 7,
              "personBonus": 0,
              "companyRevenue": 31,
              "companyExpense": 12,
              "fundedRevenue": 268,
              "fundedExpense": 170
            },
            {
              "outcome": "mixed",
              "weight": 55,
              "result": "契約は続いた。割引が残ったので、追加の要望は次回更新で扱うことにした。",
              "delta": 1,
              "personBonus": 0,
              "companyRevenue": 17,
              "companyExpense": 11,
              "fundedRevenue": 192,
              "fundedExpense": 159
            },
            {
              "outcome": "loss",
              "weight": 23,
              "result": "半額の見積もりが関連会社に回った。他社にも同じ単価を求められ、更新を取っても利益がほとんど残らない。",
              "delta": -7,
              "personBonus": 0,
              "companyRevenue": 10,
              "companyExpense": 13,
              "fundedRevenue": 161,
              "fundedExpense": 172
            }
          ]
        }
      ]
    }
  }
};
