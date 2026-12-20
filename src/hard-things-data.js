// Synced from Drive “21. 起業ルートのハードシングス 18件”.　HT006の文言は資料45。
const HARD_THINGS_DATA = {
  "settings": {
    "maxPerRun": 5,
    "cooldownMonths": 8,
    "earliestRoutineMonth": 12,
    "routineChance": 67,
    "anchorChance": 68,
    "baseOutcomeChance": 55,
    "historyBonus": 17,
    "decisionMonths": 3,
    "bridgeAmount": 3000,
    "rescueAmount": 3000,
    "bankLoan": 2000,
    "optionDilution": 5,
    "standardPreferenceMultiple": 1,
    "strictPreferenceMultiple": 2,
    "renegotiatedPreferenceRatio": 40
  },
  "events": {
    "HT001": {
      "category": "共同創業者",
      "gate": "routine",
      "title": "送別会の翌朝、最大顧客が解約",
      "text": "共同創業者が退任し、主要な取引先の引き継ぎは済んだはずだった。翌朝、最大顧客が解約の手続きとデータの引き渡しを求めてきた。元共同創業者の新会社は、もう導入日を押さえていた。",
      "helps": [
        "GR004-C02",
        "OR002-C02"
      ],
      "hurts": [
        "GR004-C01",
        "OR002-C01"
      ],
      "note": "取引先との契約窓口や販路をどう広げたかが、今回の交渉に響く。",
      "choices": [
        {
          "id": "HT001-C01",
          "label": "契約範囲を絞って引き留める",
          "outcomes": [
            {
              "outcome": "win",
              "result": "顧客は一部の契約を残した。新会社へ移す範囲も、先方から書面で届いた。",
              "effect": "recover"
            },
            {
              "outcome": "loss",
              "result": "値下げの見積もりは、新会社との交渉に使われた。こちらには解約届だけが届いた。",
              "effect": "strain"
            }
          ]
        },
        {
          "id": "HT001-C02",
          "label": "引き継ぎを済ませ他の客を探す",
          "outcomes": [
            {
              "outcome": "win",
              "result": "以前から話していた二社で、標準機能の契約が決まった。取引先一覧の一行目が変わった。",
              "effect": "scale"
            },
            {
              "outcome": "loss",
              "result": "紹介先は来期まで動けない。今期に入る予定だった売上は、そのまま消えた。",
              "effect": "strain"
            }
          ]
        }
      ]
    },
    "HT002": {
      "category": "共同創業者",
      "gate": "acquisition",
      "title": "創業時のCTOが一億円を請求",
      "text": "買い手がソースコードの権利証明を求めた。法人設立前のコードに譲渡契約がない。創業時のCTOから、譲渡の対価として1億円と書かれた請求書が届いた。",
      "helps": [
        "GR003-C02"
      ],
      "hurts": [
        "GR002-C01"
      ],
      "note": "以前に開発や運用の整理へ時間を取ったかが、切り分けと交渉に響く。",
      "choices": [
        {
          "id": "HT002-C01",
          "label": "譲渡か利用許諾の条件を交渉する",
          "outcomes": [
            {
              "outcome": "win",
              "result": "創業時のCTOが利用許諾に同意した。買い手も契約の条件に入れ、審査を再開した。",
              "effect": "offer"
            },
            {
              "outcome": "loss",
              "result": "創業時のCTOが独占利用を譲らなかった。買い手は、次の審査日程を出さなかった。",
              "effect": "loseOffer"
            }
          ]
        },
        {
          "id": "HT002-C02",
          "label": "権利が曖昧な部分を作り直す",
          "outcomes": [
            {
              "outcome": "win",
              "result": "範囲を絞って作り直した。買い手は新しい版で審査を再開した。",
              "effect": "offer"
            },
            {
              "outcome": "loss",
              "result": "作り直しは間に合わなかった。買い手が手を引き、旧版を前提にした更新も一件落ちた。",
              "effect": "loseOffer"
            }
          ]
        }
      ]
    },
    "HT003": {
      "category": "共同創業者",
      "gate": "acquisition",
      "title": "共同創業者が買い手と密約",
      "text": "買収契約には、共同創業者の署名欄が空いている。買い手と本人が先に交わした覚書には、売却後の役員就任と報酬が書かれていた。ほかの株主への説明資料には載っていない。",
      "helps": [
        "OR001-C01"
      ],
      "hurts": [
        "OR001-C02"
      ],
      "note": "以前の権限分担が、相手とどこまで条件をそろえられるかに響く。",
      "choices": [
        {
          "id": "HT003-C01",
          "label": "個別条件を公開し全員で交渉",
          "outcomes": [
            {
              "outcome": "win",
              "result": "役員待遇を含めた条件が全株主に開示された。署名は条件をそろえてからになった。",
              "effect": "offer"
            },
            {
              "outcome": "loss",
              "result": "別契約を公開するなら買わない、と買い手から返事が来た。先方は覚書も取り下げた。",
              "effect": "loseOffer"
            }
          ]
        },
        {
          "id": "HT003-C02",
          "label": "売却を止め、顧客対応を引き継ぐ",
          "outcomes": [
            {
              "outcome": "win",
              "result": "事業の権限と情報の引き継ぎに合意した。別の買い手が概要資料を取り寄せた。",
              "effect": "offer"
            },
            {
              "outcome": "loss",
              "result": "共同創業者は退任した。売却資料と一緒に、担当していた案件も止まった。",
              "effect": "loseOffer"
            }
          ]
        }
      ]
    },
    "HT004": {
      "category": "投資家・株主",
      "gate": "rescue",
      "title": "救済出資の条件は社長退任",
      "text": "筆頭株主から救済出資の条件が届いた。添付ファイルは二つ。出資契約書と、あなたの氏名が入力済みの代表取締役辞任届。",
      "helps": [
        "GR002-C02",
        "OR001-C03"
      ],
      "hurts": [
        "GR002-C01",
        "OR001-C02"
      ],
      "note": "固定費と拡大の方針が、引き継ぎや資金集めの余地を左右する。",
      "choices": [
        {
          "id": "HT004-C01",
          "label": "退任を受け事業の存続を交渉",
          "outcomes": [
            {
              "outcome": "win",
              "result": "出資が実行され、主要部門は継続した。新CEOの就任メールは全員宛てだった。",
              "effect": "rescue"
            },
            {
              "outcome": "loss",
              "result": "救済資金は入った。新経営陣が残したのは一部門だけで、あなたには引き継ぎ日だけ知らされた。",
              "effect": "rescueShrink"
            }
          ]
        },
        {
          "id": "HT004-C02",
          "label": "経営を続け、他の出資先を探す",
          "outcomes": [
            {
              "outcome": "win",
              "result": "取引先が前払いに応じた。事業は小さくなったが、議事録の代表欄は同じ名前で済んだ。",
              "effect": "shrink"
            },
            {
              "outcome": "loss",
              "result": "株主の提示期限までに資金は集まらなかった。最後に押した社印は、事業を閉じる書類に使った。",
              "effect": "close"
            }
          ]
        }
      ]
    },
    "HT005": {
      "category": "投資家・株主",
      "gate": "funding",
      "title": "振込日に発覚、投資担当が退職",
      "text": "リード投資家の担当者に連絡すると、退職済みと自動返信が来た。後任は出資の話を最初から確認したいという。リードを待っていた他の投資家も保留。採用の内定通知は発送済みだ。",
      "helps": [
        "GR003-C02"
      ],
      "hurts": [
        "CO003-C01",
        "GR002-C01"
      ],
      "note": "採用を急いだかどうかで、入金延期の影響が変わる。",
      "choices": [
        {
          "id": "HT005-C01",
          "label": "小さめのつなぎ出資を交渉する",
          "outcomes": [
            {
              "outcome": "win",
              "result": "別の投資家が一部を引き受けた。先に支払う優先分配の条件はついたが、チームは残せた。",
              "effect": "bridge"
            },
            {
              "outcome": "loss",
              "result": "出資は入った。新株と優先分配の条件は厳しく、次回の調達先まで先方の承認事項になった。",
              "effect": "bridgeHard"
            }
          ]
        },
        {
          "id": "HT005-C02",
          "label": "拡大を止め既存契約に集中する",
          "outcomes": [
            {
              "outcome": "win",
              "result": "既存顧客への納品を優先し、黒字で回る範囲を残した。内定者には早めに連絡できた。",
              "effect": "steady"
            },
            {
              "outcome": "loss",
              "result": "採用予定者は競合に入社した。納品が遅れ、拡大の根拠にしていた案件も一つ消えた。",
              "effect": "strain"
            }
          ]
        }
      ]
    },
    "HT006": {
      "category": "投資家・株主",
      "gate": "preference",
      "title": "会社を売ったら、私にいくら？",
      "text": "以前の契約で、売却代金はまず投資家へ。残りを持分で分ける。友人はもう「今夜はおごりだね」と店を押さえた。",
      "helps": [
        "OR001-C01",
        "OR002-C02"
      ],
      "hurts": [
        "OR001-C02"
      ],
      "note": "事業を誰に任せてきたかや、他に販路があるかが交渉に響く。",
      "choices": [
        {
          "id": "HT006-C01",
          "label": "今の条件で会社を売る",
          "outcomes": [
            {
              "outcome": "win",
              "result": "売却成立。サービスは買い手が引き継いだ。取り分は当初のまま。友人に店のコースを聞いた。",
              "effect": "sale"
            },
            {
              "outcome": "loss",
              "result": "売却は成立したが、サービスは買い手の製品に統合された。自分の取り分も増えなかった。",
              "effect": "saleBreakup"
            }
          ]
        },
        {
          "id": "HT006-C02",
          "label": "自分の取り分を再交渉する",
          "outcomes": [
            {
              "outcome": "win",
              "result": "投資家が先に受け取る額を6割減らすことに同意。売却も成立した。友人にはまだ黙っておこう。",
              "effect": "saleDeal"
            },
            {
              "outcome": "loss",
              "result": "投資家が譲らず、買い手も撤退。売却は白紙に。店の予約だけがキャンセル不可だった。",
              "effect": "loseOffer"
            }
          ]
        },
        {
          "id": "HT006-C03",
          "label": "売らずに経営を続ける",
          "outcomes": [
            {
              "outcome": "win",
              "result": "買収を断った。投資家も続投に賛成。友人が店を予約し直した。今度は割り勘だ。",
              "effect": "stay"
            },
            {
              "outcome": "loss",
              "result": "売却を断った。投資家から来期の計画を求められた。提出期限は今夜の予約時刻だ。",
              "effect": "stayLate"
            }
          ]
        }
      ]
    },
    "HT007": {
      "category": "従業員・組織",
      "gate": "expansion",
      "title": "主力メンバーが一斉に退職届",
      "text": "主要メンバーの退職届がまとめて届いた。退職日は全員同じ。引き継ぎ表には担当案件と日付があり、来週納品の案件だけ引き継ぎ先が空欄だった。",
      "helps": [
        "OR001-C01",
        "GR003-C02"
      ],
      "hurts": [
        "OR001-C02",
        "CO003-C01"
      ],
      "note": "仕事を分担してきたか、採用を急いできたかが、納品への影響を変える。",
      "choices": [
        {
          "id": "HT007-C01",
          "label": "引き継ぎ期間を交渉する",
          "outcomes": [
            {
              "outcome": "win",
              "result": "期間を延ばすことに合意し、担当交代の前に納品が済んだ。翌月からは別の名前で運用する。",
              "effect": "recover"
            },
            {
              "outcome": "loss",
              "result": "引き継ぎは契約どおりの日数で終わった。顧客には未完成のものを見せることになった。",
              "effect": "strain"
            }
          ]
        },
        {
          "id": "HT007-C02",
          "label": "新規受注を止め納品に集中する",
          "outcomes": [
            {
              "outcome": "win",
              "result": "残ったチームが主要案件を引き取った。予定表からは新規案件より先に、週末の当番が消えた。",
              "effect": "shrink"
            },
            {
              "outcome": "loss",
              "result": "対応する案件を絞ったが、納品日は動かなかった。取引先からの返信に法務が加わった。",
              "effect": "strain"
            }
          ]
        }
      ]
    },
    "HT008": {
      "category": "従業員・組織",
      "gate": "ipo",
      "title": "受注前の案件がもう売上に",
      "text": "上場申請前、監査法人から顧客への確認結果が届いた。売上計上済みの案件について、先方はまだ比較検討中だという。営業表彰の発表資料には、案件名まで入っている。",
      "helps": [
        "OR001-C01"
      ],
      "hurts": [
        "OR001-C02",
        "GR002-C01"
      ],
      "note": "決裁と現場の分担が、数字の確認に響く。",
      "choices": [
        {
          "id": "HT008-C01",
          "label": "申請を止め過年度分も訂正する",
          "outcomes": [
            {
              "outcome": "win",
              "result": "過年度の数字は訂正できた。監査は再開したが、上場日程の入った配布資料は回収された。",
              "effect": "ipoContinue"
            },
            {
              "outcome": "loss",
              "result": "訂正範囲が前期まで広がった。監査法人の追加資料リストと一緒に、出資保留の連絡が来た。",
              "effect": "ipoCancel"
            }
          ]
        },
        {
          "id": "HT008-C02",
          "label": "上場を撤回し監査体制を見直す",
          "outcomes": [
            {
              "outcome": "win",
              "result": "計上と受注の責任者を分けた。見込み客を売上から外すと、営業表彰の対象がいなくなった。",
              "effect": "shrink"
            },
            {
              "outcome": "loss",
              "result": "不正計上の影響が続き、営業部門と主要顧客を失った。今期の計画は更新されなかった。",
              "effect": "ipoCancel"
            }
          ]
        }
      ]
    },
    "HT009": {
      "category": "従業員・組織",
      "gate": "expansion",
      "title": "人事がハラスメント相談を放置",
      "text": "複数のマネージャーに関するパワハラとセクハラの相談が、半年間、人事で止まっていた。社員はすでに労働局に相談している。該当部門の責任者は、先週「組織づくりへの貢献」で表彰された。",
      "helps": [
        "GR003-C02"
      ],
      "hurts": [
        "OR001-C02",
        "CO003-C01"
      ],
      "note": "採用と決裁を急いできた経緯も、独立した調査の対象になる。",
      "choices": [
        {
          "id": "HT009-C01",
          "label": "管理職を外し外部調査を頼む",
          "outcomes": [
            {
              "outcome": "win",
              "result": "社員の保護と調査を進めた。代行者が業務を引き継ぎ、調査に協力する社員が増えた。",
              "effect": "recover"
            },
            {
              "outcome": "loss",
              "result": "社員の保護と調査は始めた。代わりの責任者を確保できず、主力部門の納品が止まり始めた。",
              "effect": "strain"
            }
          ]
        },
        {
          "id": "HT009-C02",
          "label": "自分も含め第三者に調査を依頼",
          "outcomes": [
            {
              "outcome": "win",
              "result": "委員会の報告を受け、相談経路と管理職の評価を作り直した。報告書は経営会議を通さず共有された。",
              "effect": "steady"
            },
            {
              "outcome": "loss",
              "result": "委員会が、経営陣による監督の不備も認定した。取締役会は後任を決め、あなたは経営の第一線を退いた。",
              "effect": "stepDown"
            }
          ]
        },
        {
          "id": "HT009-C03",
          "label": "退任し調査と再建を後任に託す",
          "outcomes": [
            {
              "outcome": "win",
              "result": "独立調査と社員の保護が続き、新体制で部門の運営が戻った。",
              "effect": "stepDown"
            },
            {
              "outcome": "loss",
              "result": "独立調査は継続したが、新体制でも人員が戻らず部門は縮小した。",
              "effect": "stepDownShrink"
            }
          ]
        }
      ]
    },
    "HT010": {
      "category": "顧客・取引先",
      "gate": "customer",
      "title": "大口客が技術者を引き抜きに",
      "text": "最大顧客が来年から内製に切り替える。共有された移行計画の担当欄に、自社のエンジニアの名前があった。本人には、すでに転職の誘いが来ている。",
      "helps": [
        "GR004-C02",
        "OR002-C02"
      ],
      "hurts": [
        "GR004-C01",
        "OR002-C01"
      ],
      "note": "専用案件への依存度で、顧客を失った場合の余地が変わる。",
      "choices": [
        {
          "id": "HT010-C01",
          "label": "移行支援を有償で引き受ける",
          "outcomes": [
            {
              "outcome": "win",
              "result": "移行支援の契約で、別の販路を育てる時間を買えた。担当エンジニアも残った。",
              "effect": "recover"
            },
            {
              "outcome": "loss",
              "result": "移行支援は予定より早く終わった。最後の定例には、転職した元社員が先方として出席した。",
              "effect": "strain"
            }
          ]
        },
        {
          "id": "HT010-C02",
          "label": "専用開発を止め標準機能に絞る",
          "outcomes": [
            {
              "outcome": "win",
              "result": "小口の更新が積み上がった。最大顧客の名前を外しても、売上の表は一行で済まなくなった。",
              "effect": "steady"
            },
            {
              "outcome": "loss",
              "result": "見込み客が切り替える時期は来期だった。専用契約が消えた今期の穴は埋まらなかった。",
              "effect": "strain"
            }
          ]
        }
      ]
    },
    "HT011": {
      "category": "顧客・取引先",
      "gate": "routine",
      "title": "うちの提案書で競合も入札",
      "text": "無償で作った試作品の提案資料が、購買部の公募仕様に引用されていた。社内用に残した誤字も同じだった。競合も、条件を満たせば参加できる。",
      "helps": [
        "GR004-C02",
        "OR002-C02"
      ],
      "hurts": [
        "GR004-C01"
      ],
      "note": "共通で売れる製品を作ってきたかが、次の販路に響く。",
      "choices": [
        {
          "id": "HT011-C01",
          "label": "実績と運用まで含めて入札する",
          "outcomes": [
            {
              "outcome": "win",
              "result": "試験導入時の対応実績が評価され、運用も含めて受注した。次回の検証は有償になった。",
              "effect": "scale"
            },
            {
              "outcome": "loss",
              "result": "競合の見積もりが安かった。購買部から、仕様作成への協力に礼が届いた。",
              "effect": "strain"
            }
          ]
        },
        {
          "id": "HT011-C02",
          "label": "試作を標準化し他業界に売る",
          "outcomes": [
            {
              "outcome": "win",
              "result": "別の業界で試験導入が決まった。今度の契約書は、試作品を作る前に交わした。",
              "effect": "steady"
            },
            {
              "outcome": "loss",
              "result": "他社にも相談したが、欲しがられたのは元の顧客専用の仕様だった。検証費は戻らなかった。",
              "effect": "strain"
            }
          ]
        }
      ]
    },
    "HT012": {
      "category": "顧客・取引先",
      "gate": "claim",
      "title": "損害賠償請求額、3億円",
      "text": "大型案件の納品期限を過ぎた。客先の窓口は法律事務所に変わり、届いた請求額は3億円。契約を取った営業責任者は退職済みで、共有フォルダに残っているのは受注時の集合写真だけだった。",
      "helps": [
        "GR003-C03"
      ],
      "hurts": [
        "GR002-C01",
        "CO003-C01"
      ],
      "note": "受注を絞っていたか、納期を急いで売っていたかが、交渉に響く。",
      "choices": [
        {
          "id": "HT012-C01",
          "label": "納品し直す範囲と補償を交渉する",
          "outcomes": [
            {
              "outcome": "win",
              "result": "納品と補償の範囲を合意した。先方の担当欄に、法律事務所以外の名前が戻った。",
              "effect": "recover"
            },
            {
              "outcome": "loss",
              "result": "補償の交渉は長引いた。顧客は他社へ移り、追加の作業費だけが残った。",
              "effect": "claim"
            }
          ]
        },
        {
          "id": "HT012-C02",
          "label": "弁護士と契約解除と和解を交渉",
          "outcomes": [
            {
              "outcome": "win",
              "result": "負担を限定して合意し、稼働するチームを残せた。翌月から案件の決裁に契約審査が加わった。",
              "effect": "shrink"
            },
            {
              "outcome": "loss",
              "result": "合意に至らず、営業先にも紛争が伝わった。銀行からは追加の資金計画を求められた。",
              "effect": "claim"
            }
          ]
        }
      ]
    },
    "HT013": {
      "category": "投資家・株主",
      "gate": "investor",
      "title": "うちの大株主が競合にも出資",
      "text": "競合がシリーズBで15億円を調達した。リードは、あなたの会社の筆頭外部株主。先週、顧客別売上を提出した担当者から「担当チームは分かれています」と連絡が来た。",
      "helps": [
        "GR002-C02",
        "OR002-C02"
      ],
      "hurts": [
        "CO003-C01"
      ],
      "note": "一社の出資が止まっても続けられる体制かが、交渉に響く。",
      "choices": [
        {
          "id": "HT013-C01",
          "label": "情報管理を改め別の出資者へ",
          "outcomes": [
            {
              "outcome": "win",
              "result": "報告範囲を見直し、新しい投資家も紹介された。次の面談には、競合と同じ担当者がいなかった。",
              "effect": "steady"
            },
            {
              "outcome": "loss",
              "result": "情報管理の見直しには同意した。次の出資の話は、競合の追加調達の発表より後に回された。",
              "effect": "strain"
            }
          ]
        },
        {
          "id": "HT013-C02",
          "label": "優先分配つきで追加出資を頼む",
          "outcomes": [
            {
              "outcome": "win",
              "result": "追加出資が入り、独立した開発チームを維持できた。条件には売却時の優先分配が入った。",
              "effect": "bridge"
            },
            {
              "outcome": "loss",
              "result": "追加出資は通った。優先分配に加え、次の会議の議題には競合との経営統合が入っていた。",
              "effect": "bridgeHard"
            }
          ]
        }
      ]
    },
    "HT014": {
      "category": "個人の債務",
      "gate": "cash",
      "title": "銀行が社長の個人保証を要求",
      "text": "銀行が融資の条件を提示した。法人名は入力済み。もう一枚、会社が返せない分を個人で負担する書類がある。銀行員は押印する箇所に付箋を貼った。",
      "helps": [
        "GR002-C02",
        "GR003-C03"
      ],
      "hurts": [
        "GR002-C01"
      ],
      "note": "固定費を抑えてきたかが、資金の猶予に響く。",
      "choices": [
        {
          "id": "HT014-C01",
          "label": "個人保証を付けて事業を続ける",
          "outcomes": [
            {
              "outcome": "win",
              "result": "融資で納品まで持ちこたえた。銀行と返済計画を組み、保証は残った。",
              "effect": "bank"
            },
            {
              "outcome": "loss",
              "result": "融資は実行されたが、受注が戻らず事業を閉じた。法人で返しきれなかった分の通知が自宅に届いた。",
              "effect": "bankFail"
            }
          ]
        },
        {
          "id": "HT014-C02",
          "label": "保証を断り、事業を小さくする",
          "outcomes": [
            {
              "outcome": "win",
              "result": "固定費を切り、更新が見込める顧客だけ残した。事業を続けるのに必要な売上が減った。",
              "effect": "shrink"
            },
            {
              "outcome": "loss",
              "result": "縮小後の数字でも事業を続けられず、清算を選んだ。銀行への個人保証は付けなかった。",
              "effect": "close"
            }
          ]
        }
      ]
    },
    "HT015": {
      "category": "従業員・組織",
      "gate": "options",
      "title": "社員「約束の株はまだ？」",
      "text": "初期メンバーは、採用時に株式報酬の約束を受けていた。管理部の確認では、付与予定者の一覧はある。付与の手続きは一度も行われていない。",
      "helps": [
        "OR001-C01"
      ],
      "hurts": [
        "CO003-C01",
        "GR002-C01"
      ],
      "note": "採用を急いできた時期と、評価や決裁を任せた範囲が合意に響く。",
      "choices": [
        {
          "id": "HT015-C01",
          "label": "約束どおりの付与を株主に交渉",
          "outcomes": [
            {
              "outcome": "win",
              "result": "株主が付与枠を承認した。創業者の持分は下がったが、初期メンバーは残った。",
              "effect": "option"
            },
            {
              "outcome": "loss",
              "result": "株主は過去の条件での付与を認めなかった。古参社員が、同じ日付で面談を申し込んできた。",
              "effect": "strain"
            }
          ]
        },
        {
          "id": "HT015-C02",
          "label": "自分の保有株で補償を申し出る",
          "outcomes": [
            {
              "outcome": "win",
              "result": "創業者の持株の一部を移し、初期メンバーと合意した。採用資料から「予定」の文字が消えた。",
              "effect": "option"
            },
            {
              "outcome": "loss",
              "result": "対象範囲が狭いとして合意に至らなかった。入社時の採用資料が社外にも掲載された。",
              "effect": "strain"
            }
          ]
        }
      ]
    },
    "HT016": {
      "category": "プロダクト・市場",
      "gate": "routine",
      "title": "記者の電話で知る情報漏えい",
      "text": "取引先の顧客情報が他社から見える状態だった。障害通知は数日前に社内に届いていた。まとまった経緯を聞いたのは、記者から取材の電話が来たときだった。",
      "helps": [
        "GR003-C02"
      ],
      "hurts": [
        "OR001-C02",
        "CO003-C01"
      ],
      "note": "現場で障害を拾う体制や決裁の集中が、発覚後の対応に響く。",
      "choices": [
        {
          "id": "HT016-C01",
          "label": "機能を止め全顧客に通知する",
          "outcomes": [
            {
              "outcome": "win",
              "result": "調査中の範囲も伝え、顧客に状況を更新した。主要顧客は機能の再開を待ってくれた。",
              "effect": "recover"
            },
            {
              "outcome": "loss",
              "result": "第一報のあと、主要顧客が契約を一時停止した。復旧予定より先に、返金の受付を開いた。",
              "effect": "strain"
            }
          ]
        },
        {
          "id": "HT016-C02",
          "label": "影響を調べ対象顧客に順次連絡",
          "outcomes": [
            {
              "outcome": "win",
              "result": "影響範囲を特定し、対象機能を止めて報告と連絡を済ませた。再発防止の確認後、契約が再開した。",
              "effect": "steady"
            },
            {
              "outcome": "loss",
              "result": "想定より対象が広かった。追加連絡が続き、対応の遅れが取引先の審査に響いた。",
              "effect": "strain"
            }
          ]
        }
      ]
    },
    "HT017": {
      "category": "プロダクト・市場",
      "gate": "routine",
      "title": "自動化の裏で毎朝三人が手作業",
      "text": "営業資料には自動化率99％。残りの1％を処理する当番表には、毎朝三人の名前がある。導入が決まれば、来月の処理件数は十倍になる。",
      "helps": [
        "GR003-C02",
        "GR003-C03"
      ],
      "hurts": [
        "GR002-C01"
      ],
      "note": "受注と日々の運用にどちらから手を入れたかが、導入に響く。",
      "choices": [
        {
          "id": "HT017-C01",
          "label": "手作業の範囲を明かし導入を絞る",
          "outcomes": [
            {
              "outcome": "win",
              "result": "人の作業を見積もりに入れて契約した。先方の稟議では、当番がいることが評価された。",
              "effect": "steady"
            },
            {
              "outcome": "loss",
              "result": "処理できる件数を出した翌日、先方は自動化率の高い会社に見積もりを頼んだ。",
              "effect": "strain"
            }
          ]
        },
        {
          "id": "HT017-C02",
          "label": "限定導入と処理改善を並行する",
          "outcomes": [
            {
              "outcome": "win",
              "result": "対象を限定した間に処理が追いついた。来月の当番表は、営業資料に載せられる人数になった。",
              "effect": "scale"
            },
            {
              "outcome": "loss",
              "result": "処理が間に合わず、返金を案内した。営業資料の数字だけは昨日の版と同じだった。",
              "effect": "strain"
            }
          ]
        }
      ]
    },
    "HT018": {
      "category": "プロダクト・市場",
      "gate": "routine",
      "title": "主力機能が公式版で無料に",
      "text": "依存先のプラットフォームが、自社の主力とほぼ同じ機能を無料で公開した。更新を控えた顧客から公式版のリンクが届いた。投資家からは「差別化について整理しましょう」と連絡が来た。",
      "helps": [
        "GR004-C02",
        "OR002-C02"
      ],
      "hurts": [
        "OR002-C01",
        "GR004-C01"
      ],
      "note": "共通機能の開発実績が、次の販路に響く。",
      "choices": [
        {
          "id": "HT018-C01",
          "label": "別の環境へ移し、独自機能を売る",
          "outcomes": [
            {
              "outcome": "win",
              "result": "公式版にない運用機能で更新が決まった。売上表に、特定プラットフォーム以外の列ができた。",
              "effect": "scale"
            },
            {
              "outcome": "loss",
              "result": "移行が間に合わなかった。更新予定の顧客は、無料版を試した月にそのまま移った。",
              "effect": "strain"
            }
          ]
        },
        {
          "id": "HT018-C02",
          "label": "機能を絞り、導入支援を売る",
          "outcomes": [
            {
              "outcome": "win",
              "result": "公式機能の設定を代行した。修理の手間が減り、会社に利益が残った。",
              "effect": "steady"
            },
            {
              "outcome": "loss",
              "result": "顧客も同じ機能を自社で導入できた。相談は増えたが、保守契約は減った。",
              "effect": "strain"
            }
          ]
        }
      ]
    }
  },
  "effects": {
    "steady": {
      "revenue": 1.04,
      "expense": 0.93,
      "oneOff": 0,
      "delta": 4
    },
    "recover": {
      "revenue": 0.92,
      "expense": 0.92,
      "oneOff": 0,
      "delta": 1
    },
    "scale": {
      "revenue": 1.17,
      "expense": 1.04,
      "oneOff": 0,
      "delta": 4
    },
    "strain": {
      "revenue": 0.58,
      "expense": 0.91,
      "oneOff": 0,
      "delta": -6
    },
    "shrink": {
      "revenue": 0.66,
      "expense": 0.53,
      "oneOff": 0,
      "delta": -3
    },
    "stay": { "revenue": 1, "expense": 1, "oneOff": 0, "delta": 4 },
    "stayLate": { "revenue": 1, "expense": 1, "oneOff": 0, "delta": -4 },
    "offer": {
      "revenue": 0.93,
      "expense": 0.88,
      "oneOff": 0,
      "delta": 1
    },
    "loseOffer": {
      "revenue": 0.79,
      "expense": 0.9,
      "oneOff": 0,
      "delta": -6
    },
    "sale": {
      "revenue": 0,
      "expense": 0,
      "oneOff": 0,
      "delta": -2
    },
    "saleDeal": {
      "revenue": 0,
      "expense": 0,
      "oneOff": 0,
      "delta": 3
    },
    "bridge": {
      "revenue": 1.01,
      "expense": 0.94,
      "oneOff": 0,
      "delta": 1
    },
    "bridgeHard": {
      "revenue": 0.73,
      "expense": 0.99,
      "oneOff": 0,
      "delta": -6
    },
    "rescue": {
      "revenue": 0.93,
      "expense": 0.79,
      "oneOff": 0,
      "delta": -3
    },
    "rescueShrink": {
      "revenue": 0.55,
      "expense": 0.58,
      "oneOff": 0,
      "delta": -7
    },
    "close": {
      "revenue": 0,
      "expense": 0,
      "oneOff": 0,
      "delta": -12
    },
    "bank": {
      "revenue": 0.95,
      "expense": 0.86,
      "oneOff": 0,
      "delta": -2
    },
    "bankFail": {
      "revenue": 0,
      "expense": 0,
      "oneOff": 0,
      "delta": -13
    },
    "stepDown": {
      "revenue": 0.93,
      "expense": 0.77,
      "oneOff": 0,
      "delta": -7
    },
    "stepDownShrink": {
      "revenue": 0.55,
      "expense": 0.53,
      "oneOff": 0,
      "delta": -9
    },
    "ipoContinue": {
      "revenue": 0.92,
      "expense": 0.83,
      "oneOff": 0,
      "delta": 0
    },
    "ipoCancel": {
      "revenue": 0.75,
      "expense": 0.67,
      "oneOff": 0,
      "delta": -6
    },
    "option": {
      "revenue": 1.02,
      "expense": 0.94,
      "oneOff": 0,
      "delta": 2
    },
    "claim": {
      "revenue": 0.52,
      "expense": 1.03,
      "oneOff": 0,
      "delta": -8
    },
    "saleBreakup": {
      "revenue": 0,
      "expense": 0,
      "oneOff": 0,
      "delta": -10
    }
  }
};
