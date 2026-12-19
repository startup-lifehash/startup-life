const LIFE_END_AGE = 60;

const LIFE_ENDINGS = {
  sale: { label: '会社売却', art: 'sale' },
  ipo: { label: '株式上場', art: 'ipo' },
  bankruptcy: { label: '法人倒産', art: 'closure' },
  closure: { label: '事業清算', art: 'closure' },
  voluntary: { label: '自主廃業', art: 'closure' },
  oust: { label: '経営権喪失', art: 'oust' },
  departure: { label: '代表退任', art: 'oust' },
  age: { label: '60歳の決算', art: 'age' },
};

function companyEndingReason(entry) {
  const company = entry?.company;
  if (company?.sale) return 'sale';
  if (company?.round === 'ipo') return 'ipo';
  if (company?.departure) return entry.hardThingEffect === 'oust' ? 'oust' : 'departure';
  if (!company?.closing) return null;
  if (['bankFail', 'close'].includes(entry.hardThingEffect)) return 'bankruptcy';
  if (company.debtAfter > 0) return 'bankruptcy';
  if (entry.choiceId === 'CO001-C04' || entry.choiceId === 'CO003-C03') return 'voluntary';
  return 'closure';
}

function finishLife(s, reason, company = s.company) {
  if (s.phase2.ending) return;
  const entry = s.phase2.history.at(-1);
  const accounts = entry?.company;
  const exitCompany = reason !== 'ipo' && companyEndingReason(entry) ? accounts : null;
  s.phase2.ending = {
    reason,
    age: Math.min(LIFE_END_AGE, Math.floor(phase2AgeMonths(s) / 12)),
    company: company || exitCompany ? {
      ageMonths: company?.foundedAt == null ? null : s.months - company.foundedAt,
      cash: exitCompany?.departure?.cash ?? exitCompany?.before ?? company?.cash,
      employees: exitCompany?.departure?.employees ?? exitCompany?.employeesBefore ?? phase2Employees(company),
      share: exitCompany?.ownershipBefore ?? company?.ownershipPct,
      valuation: company?.valuation,
    } : null,
  };
  s.screen = 'phase2-complete';
}

function finishAtAgeLimit(s) {
  if (s.phase2.ending) return true;
  if (phase2AgeMonths(s) < LIFE_END_AGE * 12) return false;
  finishLife(s, 'age');
  return true;
}

function restoreLifeEnding(s) {
  const old = s.phase2.ending;
  if (old) {
    if (old.company === undefined) {
      delete s.phase2.ending;
      const reason = companyEndingReason(s.phase2.history.at(-1)) ?? (LIFE_ENDINGS[old.reason] ? old.reason : 'age');
      finishLife(s, reason);
      s.phase2.ending.age = old.age;
    }
    s.screen = 'phase2-complete';
    return;
  }
  const reason = companyEndingReason(s.phase2.history.at(-1));
  if (reason) finishLife(s, reason);
  else if (s.career === 'RETIRED') finishLife(s, 'age');
  else finishAtAgeLimit(s);
}

function endingCopy(s, ending = s.phase2.ending) {
  const { reason, company } = ending;
  const history = s.phase2.history;
  const entry = history.at(-1);
  const sale = entry?.company?.sale;
  const low = s.stats.happiness < 35;
  const high = s.stats.happiness >= 75;
  if (reason === 'sale') {
    if (sale?.preferredPayment && sale.proceeds < sale.equityValue * 0.1) {
      return ['分配表の下のほう', '買い手は売却額を発表した。振込明細には、優先分配の後に自分の名前があった。'];
    }
    if (low) return ['未読の祝辞', '契約書にサインした。今週、初めて予定が一つ消えた。'];
    if (high && history.some(e => e.eventId === 'CB005' && e.eventOutcome === 'win')) {
      return ['次は帰省', '親に売却を報告した。「で、紹介した社長にはお礼言った？」'];
    }
    if (!history.some(e => e.company?.raised)) {
      return ['株主への報告は一通', '外部株主への報告会はなかった。入金通知は自分にも届いた。'];
    }
    return ['買収のお知らせ', '売却の発表文が公開された。社内チャットの自分の名前は、もう宛先に出ない。'];
  }
  if (reason === 'ipo') return low
    ? ['鐘を鳴らした翌朝', '開いたのは株価の画面。その隣に、最初の決算説明会の招待があった。']
    : ['上場記念日', '会社には公募の資金が入った。個人の口座には、いつもの残高が出ている。'];
  if (reason === 'oust') return ['議事録で知った退任', '議事録の「以上、全会一致」の下に、新しい代表の名前があった。'];
  if (reason === 'departure') return ['最後の決裁', '後任の名前が入った組織図に承認を出した。自分の決裁欄は、そこで消えた。'];
  if (['bankruptcy', 'closure', 'voluntary'].includes(reason)) {
    if (phase2GuaranteeBalance(s) > 0) {
      return ['個人保証だけ現役', '会社の電話は解約した。銀行からは個人の番号にかかってくる。'];
    }
    if (reason === 'bankruptcy') return ['入金予定欄は空白', '出資の見込みも資金繰り表から消えた。引き落としの日付だけが残った。'];
    if (reason === 'voluntary') return ['自分で決めた最終営業日', '終了のお知らせを出した。明日の見積もりを開かずに済んだ。'];
    return ['最後の精算書', '経理から「最終版」が届いた。今回はファイル名の後ろに数字がついていなかった。'];
  }
  if (!company) return ['最後の勤務表', '今月の予定を確認した。来月のシフトは入っていない。'];
  if (low) return ['稟議は翌営業日', 'あと一件だけと言い続けて、60歳になった。来週の決裁も、まだ自分宛てだった。'];
  if (high && company.employees <= 8) return ['定例は一本だけ', '朝の定例で来月の予定が決まった。休む日は、全員のカレンダーに入れた。'];
  return ['60歳の決算', '創業日の残高と、来月の入金予定を同じ紙に並べた。'];
}

function endingTimeline(s) {
  const history = s.phase2.history;
  const entries = history.map((entry, index) => {
    const id = entry.eventId;
    const company = entry.company;
    const founding = id === 'FD003' || entry.formation;
    const terminal = Boolean(companyEndingReason(entry));
    const negotiated = entry.investorChoiceId && investorChoiceById(entry.investorChoiceId);
    const important = founding || terminal || company?.raised || /^CB\d/.test(id) ||
      /^(GR001|RK001|HT001|HT007|HT014|PS021|LP001|LP002|PF101|PF102)$/.test(id);
    if (!important) return null;
    const choice = recordedPhase2Choice(entry);
    return {
      index, id, priority: terminal ? 6 : founding ? 5 : /^CB\d/.test(id) ? 4 : company?.raised ? 3 : 2,
      age: Math.floor((phase2AgeMonths(s) - s.months + entry.month) / 12),
      title: founding ? '法人を設立した' : entry.eventTitle ?? phase2EventById(id).title,
      choice: negotiated?.label ?? choice.label,
      result: choice.result,
    };
  }).filter(Boolean);
  const selected = new Map();
  for (const item of entries.sort((a, b) => b.priority - a.priority || b.index - a.index)) {
    if (selected.size >= 5) break;
    if (!selected.has(item.id)) selected.set(item.id, item);
  }
  return Array.from(selected.values()).sort((a, b) => a.index - b.index);
}
