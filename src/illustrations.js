// Artwork is chosen only from the visible prompt and the recorded outcome.
// Looking up a picture must never advance a random draw or change a decision.
function comicArtwork(name, avatar, folder='events') {
  return `assets/${folder}/comic/${name}-${avatar}.png`;
}

const campusPictures = {
  ST002: {savings:'festival','family-home':'cards','work-contact':'intro'},
  ST005: {'family-home':'badge','work-contact':'shift-wage'},
  ST007: {savings:'lecture','work-contact':'alumna'},
};

// Keep the campus set separate. Later callbacks still use the original artwork.
function studentArtwork(s, event) {
  const id = event.event_id;
  const avatar = avatarId(s);
  let subject = campusPictures[id]?.[s.background] ?? `${id}-${avatar}`;
  if (['cards', 'intro', 'badge'].includes(subject)) subject = `${subject}-${avatar}`;
  if (id === 'ST006') subject = `suit-${avatar}`;
  if (id === 'ST007') {
    // A mentor's introduction overrides the background-specific customer.
    if (s.flags.mentor_customer) subject = `invoice-${avatar}`;
    else if (event.title === ALUMNI_PILOT[0]) subject = `ST007-${avatar}`;
    else if (s.background === 'family-home') subject = `father-${avatar}`;
  }
  if (id === 'ST009' && pursuingStartup(s)) subject = `ST009-startup-${avatar}`;
  if (id === 'ST010') subject = `career-fork-${avatar}`;
  if (id === 'ST011') subject = id;
  return `assets/events/student/${subject}.webp`;
}

// Reused slots (particularly FD003 and GR003) have several distinct prompts.
// Resolve the specific situation before the more general event ID.
const promptPictures = {
  '人を雇って新規開拓する？':'rookies',
  'そろそろ営業を一人雇う？':'BR002',
  '更新の話が系列各社に広がる':'expansion',
  '更新のたびに代理店手数料':'OP001',
  '大手の条件は専任担当':'dedicated',
  '支店同士で値下げ合戦':'branches',
  '友人の次は誰を雇う？':'BR002',
  '金曜に限って商談の誘い':'LF002',
  '金曜の開発を続ける？':'BR003',
  '次の講師は誰にする？':'lecture',
  '友人との新作、次も作る？':'partners-start',
  '一人でどこまで受注する？':'solo',
  '月末に問い合わせが殺到':'hotline',
  '月末の問い合わせに人手不足':'hotline',
  '取引先がうちの製品を改名':'rebrand',
  '大手が機能の独占を希望':'CO007',
  '日曜の朝六時に父から催促':'dad-call',
  '取引先が実家に電話':'dad-call',
  '友人から二度目の紹介料？':'split',
  '見積もりの確認、全部自分宛て':'solo',
};

const portraitEvents = new Set(`
  RP002 PF001 FS014 EX001 GR004 OP001 OP002 OP006 OP007
  LG003 BR001 BR003 CO001 PL002 LF002 LC104
  family solo partners-start paid ST007
`.trim().split(/\s+/));

const storyEvents = new Set(`
  PS001 PS002 PS004 PS005 PS006 PS007 PS010 PS011 PS012 PS013 PS014 PS015 PS016
  PS017 PS018 PS019 PS020 PS021 PS022 PS023 PS024 PS025 PS028 PS032
  PL009 SA017 PL010 PL004 PL011 PL008
  FS015 FS016 FS019 FS022 FS030 FS028 GB001 GB003 FS006 FS027 LY013 FS001 FS007 FS008
  CO004 CO005 CO006 CO007 CO008 MA001 GR001 OP008 OP003 BR002 CB003 OR001
`.trim().split(/\s+/));

const sharedSubjects = {
  CB004:'expansion', CB005:'introductions', GB002:'GB001', GB004:'expansion', GB005:'FS008',
  FS004:'book', FS010:'MA001', FS020:'HT012', FS024:'HT016',
  FS029:'receipt', FS026:'LY013', FA002:'introductions', FA003:'ledger', SA022:'flowers',
  SA011:'PS011', SA012:'PS018', SA016:'receipt', SA019:'partners', SA020:'OR001',
  LY001:'ST007', LY002:'lecture', LY003:'dinner', LY004:'receipt', LY006:'paid',
  LY009:'partners-start', LY010:'parents', LY011:'partners', LY012:'lecture', LY014:'trip', LY015:'FS001',
  EX003:'EX001', OP009:'OP002', PF101:'OP001', NW002:'OP001', NW001:'introductions',
  TE002:'rebrand', TE001:'PS001', SU012:'HT012',
  PL003:'receipt', RE001:'notary', PS029:'PL010', PS031:'LC104',
};

function storyArtwork(subject) {
  return `assets/events/stories/${subject}.png`;
}

// Match actual job events, not other stories that reuse the older comic artwork.
const workplacePortraits = new Set(['LG003','LG004','SU009','large','startup','incorporated','solo','duo','dad-contract','small-change',
  'seed','series_a','series_b','series_c','timezone',
]);
const workplaceScenes = new Set([
  'LG001','LG002','LG005','LG006','LG007','LG008','WV001','WV002','WV003',
  'SU001','SU002','SU003','SU004','SU005','SU006','SU007','SU008','SU010','SU011','SU012',
  'WK003','WK004','WK006',
  'VC001','SA006','SA007','SA008','SA009','FS017','FS018','GX001','GX002',
  'CB001','PS008','PS009',
  'HT001','HT002','HT003','HT004','HT005','HT006','HT007','HT008','HT009',
  'HT010','HT011','HT012','HT013','HT014','HT015','HT016','HT017','HT018',
]);

// The same event ID can refer to different offers depending on earlier decisions.
const workplacePrompts = {
  '海外拠点の朝礼は深夜2時':'timezone',
  '新人研修は誰の仕事？':'training',
  '競合のチームが転職希望':'lateral',
  '投資家から幹部候補が来た':'executive',
  '3億円で採用を増やす？':'expansion',
  '新入社員が全員「一人目」':'first-sales',
  '「軽微な変更」がシート14枚':'small-change',
  '自動販売の裏で電話が鳴る':'auto-support',
  '契約更新に父が口を出す':'dad-contract',
  '退職届の提出期限':'deadline',
  '相棒「退職日、いつにする？」':'partner',
  '投資家「もう会社作った？」':'backer',
  '保守の仕事で独立する？':'support',
  '前職から最初の発注書':'order',
  '退職日に同僚と会社を作る':'colleague',
  'ボツ企画に取引先が興味':'rejected',
  '退職日にアプリの相談が来た':'fax',
  '父が一千万円の出資を申し出た':'family',
  '友人「客を三社紹介するよ」':'friends',
  '開発も営業も私一人':'solo',
  '二人で創業、営業はどっち？':'duo',
  '二社目の最初の売上':'second',
  '実演はできた。見積書がない':'noquote',
};

function workArtwork(name, avatar) {
  const suffix = workplacePortraits.has(name) ? '-' + avatar : '';
  return `assets/events/work/${name}${suffix}.webp`;
}

function eventArtwork(id, art, avatar, title) {
  const subject = workplacePrompts[title] ?? id;
  if (workplacePrompts[title] || workplacePortraits.has(id) || workplaceScenes.has(id)) {
    return workArtwork(subject, avatar);
  }
  if (id === 'LY005') return 'assets/events/RP009.png';
  if (id === 'SA017' && avatar === 'woman') return 'assets/events/RP010.png';
  const name = promptPictures[title] ?? sharedSubjects[id] ?? id;
  if (portraitEvents.has(name)) return comicArtwork(name, avatar);
  if (name === 'dad-call' || name === 'split') return comicArtwork(name, avatar, 'endings');
  if (storyEvents.has(name) || name !== id) return storyArtwork(name);
  return art ?? `assets/events/${id}.png`;
}

// Match the founder's share of the sale, not just the price in the headline.
function salePicture(sale) {
  return sale && (sale.proceeds <= 0 || sale.proceeds < sale.equityValue * .1) ? 'short-sale' : 'sale';
}

// The epilogue and its downloadable card use the same frame. Group by subject
// so that callbacks can also share their original event artwork.
const endingPictures = {
  reunion:['上場祝いは二次会から','同窓会は経費で'],
  confess:['退職届の裏に入社日'],
  locked:['元社長のパスワード','会社を残して、席を譲った','秘密の質問、答え合わせ'],
  'dad-call':['一代で築いた会社','紹介料は帰省一回','日曜の電話は私用です','実家が物言う株主に'],
  split:['最後の決裁は私だけで','最後まで会計係','あの晩の割り勘','時価総額で割り勘'],
  receipt:['二人で頼んだ一番高いコース','負けた相手が味方になった'],
  vacation:['旅の合間に社長業','長期休暇も仕事のうち','会社は小さく、休みは長く','休暇届は社員から'],
  bootstrapped:['ひとり株主、最後の一票'],
  'first-payment':['売った翌日に初課金'],
  guarantee:['個人保証だけ現役','銀行の担当は辞めなかった','二人で始めて一人で完済へ','最後に自動化できたもの'],
  forwarded:['無断転載の常連','転送しても困らない資料'],
};
const endingStories = {
  ledger:['父、今日からエンジェル投資家','父と最後の取締役会','親へのプレゼン、最終回'],
  chair:['留守番の引き継ぎ'], copier:['最後まで離れなかった一社'], framed:['古巣の支払日'],
  debit:['最後の自動引き落とし'], notary:['二社目の報告'], flowers:['退職届の続き'], wedding:['ご祝儀の回収率'],
  lecture:['卒業してから必修科目','教授に送った英語版','学生時代の私に拍手','二社目の私に届いた手紙'],
  parents:['旅先でもうちの子自慢','父からの電話は旅行の相談'], trip:['会社案内の表紙'],
  dinner:['給料日が楽しみな社長','紹介料なしの飲み会','友人と初めての共同作業','二度目の創業記念日'],
  book:['今度は本名で出した','今度は印税が入る','同窓会の肩書きは作家','元相棒から星ひとつ'],
  competitor:['元相棒、現ライバル','最後の顧客は宿敵だった'], partners:['二人だけの株主総会','相棒の休みは私の出番'],
  introductions:['わが家の初代営業部長'], HT013:['投資家のリスク分散'], HT012:['最後の請求書は受け取る側'],
  OP003:['撤退理由に一票'], PL009:['運動会の常連','写真の外の応援団','砂場の指定席'],
  PL004:['最後の未決議事項'], PS032:['二人分の鍵、その後'], FS008:['週休三日の会社説明会'],
  PS017:['私が却下した看板商品'], PS022:['今度は解禁時間どおり'],
};
const endingCallbacks = {
  LC104:['全員の予定が合う日'], BR003:['目覚ましを捨てた月曜日','土曜日を取り戻した','売らなかった月曜日','会社を売って月曜を買った'],
  PF001:['売却後もバグ修正','上場初日もバグ修正','学生時代の作品が現役','金曜日だけの会社','仕事は週休ゼロ日'],
  paid:['流出先から入金','廃業初日、いきなり受注'],
  LF002:['電話に出たら、もう朝だった','今度の相棒は留守電','週末も営業中','いちばん高いキャンセル料','社長の代わり、募集中'],
  'partners-start':['やり直した先にいた右腕'], EX001:['買い物上手の授業料','買った会社ごと売りました'],
};
const classicEndings = {
  mother:['投資家の育て方'], overtime:['一番高く売れた残業'], review:['元上司の人事評価'],
  reservation:['最後に名前が残った場所','残ったのは予約だけ'], promise:['最後まで残った約束'],
  rules:['昔の私に稟議を却下された'], rival:['市場が小さすぎたおかげ'],
};
const classicCallbacks = {
  RP003:['父の講演料は別会計'], RP001:['元相棒の査定額'], RP010:['次の社長の公約'],
  PL006:['社長の帰宅時間'], PL010:['自宅から会社を追い出した'], PL009:['元主将との朝練、再開'],
  LF002:['土曜の電話は釣りの誘い','休日当番からの戦力外通告'], SU008:['前職の株で手に入れた休日'],
  'first-person/ST009':['世界を変える予定だった'],
};

const epilogueFrames = new Map();
for (const [subjects, picture] of [
  [endingPictures, (name, avatar) => comicArtwork(name, avatar, 'endings')],
  [endingStories, storyArtwork],
  [endingCallbacks, comicArtwork],
  [classicEndings, name => 'assets/endings/' + name + '.png'],
  [classicCallbacks, name => 'assets/events/' + name + '.png'],
]) {
  for (const [name, titles] of Object.entries(subjects)) {
    for (const title of titles) epilogueFrames.set(title, avatar => picture(name, avatar));
  }
}

function endingArtwork(title, reason, avatar, sale) {
  const frame = epilogueFrames.get(title);
  if (frame) return frame(avatar);
  return comicArtwork(reason === 'sale' ? salePicture(sale) : reason, avatar, 'endings');
}
