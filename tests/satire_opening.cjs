// Run with Node. Pass a checkout path and --report-only to measure the previous release.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = process.argv.slice(2).find(arg => !arg.startsWith('--')) ?? path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const rules = Array.from(html.matchAll(/<script src="(src\/[^?]+)\?/g), match =>
  fs.readFileSync(path.join(root, match[1]), 'utf8')
).join('\n');
const data = html.match(/id="game-data" type="application\/json">([^\n]+)<\/script>/)[1];
const inline = html.split('<script>')[1].split('validate();\n')[0];
const document = { getElementById: () => ({ textContent: data }), querySelector: () => ({}) };
const context = vm.createContext({ document, console, assert, traceEnabled: Boolean(process.env.STARTUP_TEST_TRACES), assetExists: file => fs.existsSync(path.join(root,file)), reportOnly: process.argv.includes('--report-only') });

vm.runInContext(rules + '\n' + inline + '\n(' + measure.toString() + ')()', context);

function measure() {
  if (!reportOnly) {
    const registries = [PHASE2_DATA, GROWTH_DATA, OUTCOME_DATA, LISTING_DATA, RETIREMENT_DATA,
      RECOVERY_DATA, CAREER_LIFE_DATA, HARD_THINGS_DATA, VARIETY_DATA].map(data => data.events);
    registries.push(CAPITAL_EVENTS,BUSINESS_PATHS,LIFE_STORIES,{RE001:SECOND_START},FOUNDER_STORIES,REUNIONS,ORIGIN_EVENTS, FUND_EXIT, OPERATING_DECISIONS, SATIRE_EVENTS, PRESSURE_EVENTS, SCALE_EVENTS, BREAKS, CALLBACKS, PLAN_FOLLOWUPS, LATER_LIFE_PLANS);
    const ids = registries.flatMap(registry => Object.keys(registry));
    assert.equal(new Set(ids).size, ids.length);
    for (const id of ids) {
      const event = phase2EventById(id);
      assert.ok(event.title && event.text && event.choices.length, id);
      assert.equal(new Set(event.choices.map(c => c.id)).size, event.choices.length, id);
      assert.ok(assetExists(event.art || 'assets/events/' + id + '.png'), id);
    }
    for (const meeting of [CHARACTER_EVENTS.investor, ...SEED_MEETINGS]) {
      assert.ok(assetExists(meeting.art) && meeting.choices.every(c => c.label && c.result), meeting.id);
    }
    for (const e of Object.values(LIFE_ENDINGS)) assert.ok(assetExists('assets/endings/' + e.art + '.png'));
    for (const [id, event] of Object.entries(REUNIONS)) {
      assert.equal(event.art, 'assets/events/' + id + '.png', id);
    }
    for (const avatar of ['man','woman']) {
      const shot = company => decisionArtwork({entry:{company}, art:'question'}, avatar);
      for (const {id, title, art} of [CHARACTER_EVENTS.investor, ...SEED_MEETINGS]) {
        const file = eventArtwork(id, art, avatar, title);
        assert.equal(file, workArtwork(id, avatar));
        assert.ok(assetExists(file), file);
      }
      for (const id of ids) {
        const event = phase2EventById(id);
        const file = eventArtwork(id, event.art, avatar, event.title);
        assert.match(file, /^assets\/events\/work\/.+\.webp$/, id);
        assert.ok(assetExists(file), id + ' ' + file);
      }
      for (const id of ['LG001','LG002','LG003','LG004','SU001','SU002','SU003','SU004','SU009','SU010']) {
        const suffix = ['LG003','LG004','SU009'].includes(id) ? '-' + avatar : '';
        const art = eventArtwork(id, null, avatar, phase2EventById(id).title);
        assert.equal(art, 'assets/events/work/' + id + suffix + '.webp');
        assert.equal(decisionArtwork({entry:{eventId:id},art},avatar), art);
        assert.doesNotMatch(phase2Scene(art, {avatar}), /founder-portrait/);
      }
      for (const [background, subjects] of Object.entries({
        'family-home':[`cards-${avatar}`,`badge-${avatar}`,`father-${avatar}`],
        'work-contact':[`intro-${avatar}`,'shift-wage','alumna'],
        savings:['festival',`ST005-${avatar}`,'lecture'],
      })) {
        const s = profile(1088,background);
        s.avatar = avatar;
        for (const event of DATA.Events) {
          const scene = campusScene(s, event);
          const file = studentArtwork(s, scene);
          const id = scene.event_id;
          const expected = {ST002:subjects[0], ST005:subjects[1], ST006:`suit-${avatar}`, ST010:`career-fork-${avatar}`, ST011:'ST011',
            ST007:scene.title === ALUMNI_PILOT[0] ? `ST007-${avatar}` : subjects[2]};
          assert.equal(file, `assets/events/student/${expected[id] ?? id+'-'+avatar}.webp`);
          assert.ok(assetExists(file), file);
        }
        s.flags.mentor_customer = true;
        const sceneArt = id => studentArtwork(s, campusScene(s, eventMap.get(id)));
        s.history = [{event:'ST002'}, {event:'ST006'}];
        assert.equal(sceneArt('ST006'), `assets/events/student/suit-${avatar}.webp`);
        s.history = [];
        const invoice = sceneArt('ST007');
        assert.equal(invoice, `assets/events/student/invoice-${avatar}.webp`);
        assert.ok(assetExists(invoice), invoice);
        s.history.push({outcome:'ST001-C03-O01'});
        const before = JSON.stringify(s);
        const call = sceneArt('ST009');
        assert.equal(call, `assets/events/student/ST009-startup-${avatar}.webp`);
        assert.ok(assetExists(call), call);
        assert.equal(JSON.stringify(s), before);
        s.history.push({outcome:'ST006-C02-O01'});
        assert.equal(sceneArt('ST009'), `assets/events/student/ST009-${avatar}.webp`);
      }
      assert.equal(eventArtwork('LY001', null, avatar), workArtwork('LY001'));
      assert.equal(eventArtwork('WK006', null, avatar, '退職日にアプリの相談が来た'), 'assets/events/work/fax.webp');
      // A shared event ID must not reveal hires or other outcomes in advance.
      for (const [id,title,filename] of [
        ['GR001','契約更新に父が口を出す','dad-contract-'+avatar],
        ['GR002','自動販売の裏で電話が鳴る','auto-support'],
        ['GR003','新入社員が全員「一人目」','first-sales'],
        ['GR004','「軽微な変更」がシート14枚','small-change-'+avatar],
      ]) {
        const art = 'assets/events/work/'+filename+'.webp';
        assert.equal(eventArtwork(id, null, avatar, title), art);
        assert.notEqual(eventArtwork(id, null, avatar, phase2EventById(id).title), art);
      }
      for (const [title, subject] of Object.entries(workplacePrompts)) {
        const art = eventArtwork('WK003', null, avatar, title);
        assert.equal(art, workArtwork(subject,avatar), title);
        assert.ok(assetExists(art), art);
        assert.equal(decisionArtwork({art,entry:{}},avatar), art);
      }
      for (const name of [...workplacePortraits, ...workplaceScenes, 'seedfamily']) {
        const art = workArtwork(name,avatar);
        assert.ok(assetExists(art),art);
        assert.doesNotMatch(phase2Scene(art,{avatar}), /founder-portrait/);
      }
      for (const title of epilogueFrames.keys()) {
        const file = endingArtwork(title, 'age', avatar);
        assert.match(file, /^assets\/events\/work\/.+\.webp$/, title);
        assert.ok(assetExists(file), title + ' ' + file);
      }
      for (const reason of Object.keys(LIFE_ENDINGS)) {
        const file = endingArtwork('', reason, avatar);
        assert.equal(file, reason === 'ipo' ? workArtwork('ceremony', avatar) : `assets/events/work/z${reason}-${avatar}.webp`);
        assert.ok(assetExists(file),file);
      }
      for (const proceeds of [0, 80, 1000]) {
        const sale = {proceeds, equityValue:1000};
        const file = shot({sale});
        assert.equal(file, `assets/events/work/z${proceeds < 100 ? 'short-sale' : 'sale'}-${avatar}.webp`);
        assert.equal(endingArtwork('', 'sale', avatar, sale), file);
        assert.ok(assetExists(file),file);
      }
      for (const round of ['seed','series_a','series_b','series_c','down']) {
        const art = shot({round,raised:10000});
        assert.equal(art, round === 'series_b' ? workArtwork('holders', avatar) : 'assets/events/work/'+round+(round==='down'?'':'-'+avatar)+'.webp');
        assert.ok(assetExists(art),art);
        assert.equal(shot({round,raised:0}), 'question');
      }
      for (const id of ['CB001','PS008','PS009',...Object.keys(HARD_THINGS_DATA.events)]) {
        const event = phase2EventById(id);
        const art = eventArtwork(id, event.art, avatar, event.title);
        assert.equal(art, id === 'HT007' ? workArtwork('walkout', avatar) : 'assets/events/work/'+id+'.webp');
        assert.equal(decisionArtwork({entry:{eventId:id}, art}, avatar), art);
      }
      for (const id of ['RP002','FS020','FS024','PL009','IP001','EX001']) {
        const art = eventArtwork(id, null, avatar);
        assert.equal(art, workArtwork(id));
        assert.equal(decisionArtwork({entry:{eventId:id}, art}, avatar), art);
      }
      for (const name of Object.values(laterScenes)) assert.ok(assetExists(workArtwork(name, avatar)),name);
      assert.equal(eventArtwork('FD003', null, avatar, '開発も営業も私一人'), workArtwork('office', avatar));
      const hiring = (before, after, choiceId='CO003-C01') => decisionArtwork({
        entry:{choiceId,company:{employeesBefore:before,employees:after}},art:'question'
      },avatar);
      assert.equal(hiring(2,10),workArtwork('copier-desk',avatar));
      assert.equal(endingArtwork('最後まで離れなかった一社','closure',avatar),'assets/events/work/copier.webp');
      assert.equal(hiring(2,9),'question');
      assert.equal(hiring(10,10),'question');
      assert.equal(hiring(2,10,'CO003-C02'),'question');
      assert.equal(shot({round:'family',raised:1000}), 'assets/events/work/seedfamily.webp');
      assert.equal(shot({round:'ipo',employees:3}), workArtwork('ceremony',avatar));
      assert.equal(shot({round:'ipo',employees:4}), workArtwork('ceremony',avatar));
      assert.equal(decisionArtwork({entry:{formation:{}}}, avatar), workArtwork('incorporated',avatar));
      assert.equal(decisionArtwork({art:'rejected'}, avatar), 'rejected');
      for (const title of ['上場祝いは二次会から','同窓会は経費で']) {
        const file = endingArtwork(title, 'age', avatar);
        assert.equal(file, `assets/events/work/zreunion-${avatar}.webp`);
        assert.ok(assetExists(file),file);
      }
      assert.match(phase2Scene('assets/events/RP003.png', {avatar}), /founder-portrait/);
    }
    for (const [title, name] of Object.entries({
      '投資家の育て方':'mother', '一番高く売れた残業':'overtime',
      '元上司の人事評価':'review', '売った翌日に初課金':'first-payment', '個人保証だけ現役':'guarantee',
      '無断転載の常連':'forwarded', '残ったのは予約だけ':'reservation', 'ひとり株主、最後の一票':'bootstrapped',
      '最後まで残った約束':'promise', '昔の私に稟議を却下された':'rules', '市場が小さすぎたおかげ':'rival',
    })) {
      const file = endingArtwork(title, 'age', 'woman');
      assert.equal(file, workArtwork(name==='bootstrapped'?'zbootstrapped':name,'woman'), title);
      assert.ok(assetExists(file),file);
    }
    for (const background of ['savings', 'family-home', 'work-contact']) {
      const expected = {
        savings:['アプリを売り込む','就職先を紹介してもらう','たこ焼きを焼きに戻る'],
        'family-home':['社長の顔で事業を語る','出資先の面接を頼む','父から名刺を取り上げる'],
        'work-contact':['投資家に試作品を見せる','登壇者の会社に応募する','仲間と求人票を見比べる'],
      }[background];
      for (const [i, choice] of choicesFor('ST002').entries()) {
        const s = profile(123, background);
        s.screen = 'event';
        s.pending = 'ST002';
        const scene = campusScene(s, eventMap.get(s.pending));
        const options = eventOptions(s, scene, false, false);
        assert.ok(options.includes('<span>' + expected[i] + '</span>'));
        const before = {...s.stats};
        choose(s, choice.choice_id);
        const entry = s.history.at(-1);
        assert.equal(entry.choice, expected[i]);
        assert.equal(entry.outcome, choice.choice_id + '-O01');
        assert.equal(entry.elapsed, 1);
        assert.equal(!!s.flags.event_network, i===0);
        assert.equal(!!s.flags.job_startup, i===1);
        assert.deepEqual(s.stats,{...before,happiness:before.happiness+(i===2 ? 4 : 0)});
        assert.ok(entry.headline && studentResult(entry).includes(entry.headline));
        assert.ok(entry.text && studentResult(entry).includes(entry.text));
        if (background==='savings') {
          assert.doesNotMatch(options + studentResult(entry), /登壇者|懇親会|就活イベント/);
          if (i===2) assert.match(entry.headline,/42番/);
        }
        if (i===0) assert.ok(pressureEventWithContext(s,'PS005',{}).text.startsWith(scene.contact));
      }
      for (const mentor of [false, true]) {
        for (const choice of choicesFor('ST007')) {
          const s = profile(123, background);
          s.screen = 'event';
          s.pending = 'ST007';
          s.flags.mentor_customer = mentor;
          const scene = campusScene(s, eventMap.get(s.pending));
          const beforeArt = studentArtwork(s, scene);
          const lecture = background === 'savings' && !mentor;
          const labels = mentor ? ['月3万円で請求する','お試しは無料にする','他社にも予算を聞く'] :
            lecture ? ['有料版を出す','無料で改善を続ける','他の研究室にも広める'] : null;
          const label = labels ? labels[choice.display_order-1] : choice.label;
          assert.equal(scene.description.includes('誰も顔を上げない'), lecture);
          assert.equal(scene.title === '初めての請求、いくら？', mentor);
          assert.equal(scene.description.includes('もう47枚目'), mentor);
          assert.ok(eventOptions(s, scene, false, false).includes('<span>' + label + '</span>'));
          const cash = s.stats.cash;
          choose(s, choice.choice_id);
          if (mentor) assert.equal(s.stats.cash - cash, choice.choice_id === 'ST007-C01' ? 3 : 0);
          assert.equal(s.history.at(-1).choice, label);
          assert.equal(s.history.at(-1).title, scene.title);
          assert.equal(studentArtwork(s, campusScene(s, eventMap.get('ST007'))), beforeArt);
          assert.equal(s.result.outcome, choice.choice_id + '-O01');
        }
      }
    }
    // A callback carries new dialogue but keeps each financial option intact.
    const growth = GROWTH_DATA.events.GR002.choices;
    const labelsSeen = new Set(), resultsSeen = new Set();
    for (const choiceId of Object.keys(PATH_FOLLOWUPS)) {
      const eventId = choiceId.split('-')[0];
      const follow = pathFollowup([{eventId,choiceId}],growth);
      assert.equal(follow.choices.length,growth.length);
      for (const [i,option] of follow.choices.entries()) {
        const {label,headline,result,...terms} = option;
        const {label:oldLabel,result:oldResult,...original} = growth[i];
        assert.deepEqual(terms,original);
        assert.ok(headline && label && result);
        labelsSeen.add(label);
        resultsSeen.add(result);
      }
      assert.equal(pathFollowup([{eventId,choiceId},{resolvedAction:'pivot'}],growth),null);
    }
    assert.equal(labelsSeen.size,18);
    assert.equal(resultsSeen.size,18);
    const paidStudent = profile(123,'savings');
    paidStudent.flags.paid_pilot = true;
    paidStudent.pending = 'ST003';
    paidStudent.screen = 'event';
    choose(paidStudent,'ST003-C02');
    assert.equal(paidStudent.result.choice,'次の一件を一緒に取る');
    assert.match(paidStudent.result.text,/営業/);
    const plan = eventArtwork('PL002',null,'woman','「一緒に住まない？」');
    assert.equal(plan,workArtwork('floorplan'));
    for (const [choiceId,expected] of [['PL002-C01',workArtwork('PL002')],['PL002-C02',plan]]) {
      assert.equal(decisionArtwork({entry:{choiceId},art:plan},'woman'),expected);
    }
    for (const [title,name] of Object.entries({
      '自宅から会社を追い出した':'supper','元主将との朝練、再開':'track','土曜の電話は釣りの誘い':'fishing',
      '誕生日休暇、三分':'birthday','いちばん高いキャンセル料':'flight','流出先から入金':'textbook',
      '休日当番からの戦力外通告':'support-call',
    })) assert.equal(endingArtwork(title,'age','woman'),workArtwork(name));
    const contacts = profile(1088,'work-contact');
    const campus = id => campusScene(contacts,eventMap.get(id));
    assert.match(campus('ST002').description,/背中を押された/);
    const interview = campusScene(profile(1088,'family-home'),eventMap.get('ST005'));
    assert.equal(interview.title,'面接前に、もう社員証');
    assert.match(interview.description,/履歴書を出す前に、社員証/);
    assert.match(campus('ST005').title,/バイト/);
    const alumni = new Set();
    for (let seed=1; seed<=32; seed++) {
      const student=profile(seed,'work-contact');
      const rng=student.rng;
      const scene=campusScene(student,eventMap.get('ST007'));
      assert.equal(campusScene(student,eventMap.get('ST007')).title,scene.title);
      assert.equal(student.rng,rng);
      const art = studentArtwork(student, scene);
      const file = scene.title === ALUMNI_PILOT[0] ? 'ST007-' + avatarId(student) : 'alumna';
      assert.equal(art, 'assets/events/student/' + file + '.webp');
      assert.ok(assetExists(art), art);
      alumni.add(scene.title);
    }
    assert.deepEqual(alumni,new Set(['OB訪問が商談に','大学のOGから初注文？']));
    contacts.flags.mentor_customer=true;
    const {replies, ...invoice} = campus('ST007');
    assert.deepEqual(invoice,eventMap.get('ST007'));
    assert.equal(Object.keys(replies).length,3);
    assert.match(ORIGIN_LAUNCH['work-contact'].text,/サークル/);
    assert.match(ORIGIN_EVENTS.NW003.text,/元会計係/);
    assert.match(LIFE_STORIES.LY004.title,/部活/);
    const onJob=profile(2);
    Object.assign(onJob,{career:'EMPLOYEE',employer:'大手・外資系企業',screen:'ending'});
    startPhase2(onJob);
    for (const choiceId of ['LG001-C01','LG001-C02']) for (const eventOutcome of ['win','loss']) {
      onJob.phase2.history=[{eventId:'LG001',choiceId,eventOutcome}];
      assert.equal(employmentLaunchEvent(onJob).text.includes('注文アプリ'),choiceId==='LG001-C01' && eventOutcome==='win');
    }
    console.log('Registered events',ids.length);
    const youth = profile(25);
    youth.career='FOUNDER';
    youth.screen='ending';
    youth.flags.cofounder_agreed=true;
    startPhase2(youth);
    assert.equal(youth.company.ownershipPct,50);
    youth.months+=8*12-1;
    for (const reason of ['sale','ipo','closure','bankruptcy','age']) assert.ok(!retryAvailable(youth,reason,{}));
    for (const reason of ['voluntary','oust']) assert.ok(retryAvailable(youth,reason,{}));
    assert.ok(retryAvailable(youth,'departure',{hardThingEffect:'rescue'}));
    assert.ok(!retryAvailable(youth,'departure',{choiceId:'HT009-C03',hardThingEffect:'stepDown'}));
    youth.phase2.history.push({eventId:'RE001'});
    assert.ok(!retryAvailable(youth,'voluntary',{}));
    youth.phase2.history.pop();
    youth.months++;
    assert.ok(!retryAvailable(youth,'voluntary',{}));
    assert.ok(!retryAvailable(youth,'oust',{}));
    youth.company.monthlyRevenue=100;
    youth.company.monthlyExpense=90;
    for(const origin of Object.keys(WEEKEND_CALL)) for(const choiceId of ['FD003-C01','FD003-C02']) {
      youth.phase2.history=[{eventId:'FD003',origin,choiceId}];
      const event=weekendCall(youth,{id:'LF002',...LISTING_DATA.events.LF002});
      assert.ok(event.choices[1].weekend);
      assert.equal(event.choices[0].label,LISTING_DATA.events.LF002.choices[0].label);
    }
    for(const event of Object.values(LIFE_STORIES)) for(const choice of event.choices) {
      const results=new Set();
      for(let seed=1;seed<=100;seed++) {
        youth.seed=seed;
        const response=lifeStoryOutcome(youth,event,choice);
        results.add(response.outcome);
        const effect=(response.outcome==='win'?choice.win:choice.loss)[3]??{};
        assert.equal(response.storyCash,effect.cash??0);
        assert.equal(response.personBonus,effect.bonus??0);
      }
      assert.equal(results.size,2,choice.id);
    }
    console.log('Retry boundaries, 6 background callbacks, 30 life choices x 2 results OK');
  }
  const studentPriorities = new Set(['ST001-C03', 'ST009-C03', 'ST007-C01', 'ST003-C01']);
  const founderPriorities = new Set([
    'FD001-C02', 'FD002-C01', 'FD004-C03', 'CO001-C03', 'CO003-C01', 'GR001-C01', 'GR002-C01',
    'GR004-C02', 'GX001-C01', 'GX002-C01', 'IP001-C01', 'IP002-C01', 'EX003-C03', 'EX004-C01', 'EX001-C02', 'RK003-C02',
  ]);

  function play(seed, growth) {
    const s = profile(seed);
    const rng = { rng: seed ^ 345267 };
    nextEvent(s);
    while (s.career === 'STUDENT') {
      const choices = choicesFor(s.pending);
      const preferred = growth && choices.find(choice => studentPriorities.has(choice.choice_id));
      choose(s, (preferred || pick(rng, choices)).choice_id);
      nextEvent(s);
    }
    startPhase2(s);
    let repeat = 0;
    let prior = null;
    let priorForced = null;
    const counts = { breaks: 0, pressure: 0, privatePressure: 0, hardThings: 0, fd004Repeat: 0, forcedRepeat: 0 };
    for (let attempt = 0; attempt < 145 && !phase2Finished(s); attempt++) {
      const event = phase2Event(s);
      if (!reportOnly && s.phase2.route === 'founder') assert.ok(s.company, 'Founder without a company: ' + seed);
      assert.deepEqual(Object.keys(s.stats).sort(), ["cash", "debt", "happiness"]);
      assert.ok(Object.values(s.stats).every(Number.isFinite));
      if (!reportOnly && (['HT004', 'HT014'].includes(event.id) || event.title === PHASE2_DATA.events.CO002.title)) {
        const runway = phase2Runway(s.company);
        assert.ok(runway !== null && runway <= 1, 'False corporate emergency ' + event.id);
      }
      const allowed = event.choices.filter(choice => !phase2Statement(s, resolvedPhase2Choice(s, event, choice)).reason);
      assert.ok(allowed.length, `No choices: seed ${seed}, ${event.id}`);
      if (!reportOnly && REUNIONS[event.id]) {
        assert.ok(event.eligible(reunionFacts(s)),event.id);
        assert.ok(!s.phase2.history.some(e=>REUNIONS[e.eventId]));
        assert.ok((phase2Runway(s.company)??Infinity)>=6 && !s.company.ipoPrepared);
        assert.equal(allowed.length,2);
        assert.equal(phase2Event(s).id,event.id);
      }
      if (!reportOnly && event.id==='RE001') {
        assert.equal(allowed.length,3,seed);
        assert.ok(phase2AgeMonths(s)<360 && !s.company);
        assert.ok(!s.phase2.history.some(e=>e.eventId==='RE001'));
      }
      const seriesAChoice = s.company?.seriesAFunded ? 'GR003-C02' : 'GR003-C05';
      const preferred = growth && allowed.find(choice => founderPriorities.has(choice.id) || choice.id === seriesAChoice);
      const choice = preferred || pick(rng, allowed);
      const current = s.company;
      const venture = phase2CompanyHistory(s.phase2.history);
      const runway = current && phase2Runway(current);
      const team = phase2Employees(current);
      const longTerm = /^LP00[1-4]$/.test(event.id);
      const check = (key, condition) => {
        if (!condition) return;
        counts[key] = 1;
        if (!reportOnly) assert.fail(key + ' seed ' + seed + ' at ' + event.id);
      };
      if (!reportOnly && longTerm) assert.ok(ventureMonths(s) >= 72);
      check('premature', longTerm && (!current.retentionConfirmed || s.months-current.foundedAt < 36));
      check('repeatPlan', longTerm && venture.some(e => e.eventId === event.id));
      if (!reportOnly && /^PF10[12]$/.test(event.id)) assert.ok(!venture.some(e => e.eventId === event.id));
      check('forcedHire', event.id === 'GR004' && !team && allowed.length === 2 && allowed.every(c =>
        phase2Statement(s, resolvedPhase2Choice(s, event, c)).company.employees > 0));
      check('oldInvestor', event.id === 'FD003' && !!s.phase2.investorMeeting);
      check('phantomLoss', event.id === 'GB002' && !venture.some(e => e.eventId === 'RK001' ||
        e.choiceId === 'HT011-C01' && e.eventOutcome === 'loss' || e.choiceId === 'PS009-C03' && e.eventOutcome === 'loss'));
      check('lateCelebration', event.id === 'SA021' && venture.at(-1)?.company?.round !== 'ipo');
      check('prematureTeam', event.id === 'GB005' && team < 3);
      check('ghostPartner', event.id === 'FD003' && current.cofounder === 'active' && s.flags.cofounder_unaligned && !s.flags.cofounder_agreed);
      if (event.id.startsWith('CB')) counts.callback = 1;
      if (event.id === 'FD003' && s.phase2.history.some(e => e.company?.sale || e.company?.closing || e.company?.departure)) counts.restart = 1;
      if (!reportOnly && CAPITAL_EVENTS[event.id]) {
        assert.ok(current.retentionConfirmed && !current.seedFunded && current.monthlyRevenue > 0);
        assert.ok(!venture.some(e => CAPITAL_EVENTS[e.eventId] || e.eventId === 'RK002'));
        assert.ok(ventureMonths(s) >= 12 && (runway ?? Infinity) >= 3);
        assert.equal(allowed.length, 2);
        if (event.id === 'MA001') {
          assert.ok(current.cash >= 300 && phase2OperatingBalance(current)>0 && team<=12);
          assert.ok(ventureMonths(s)>=24);
        }
      }
      if (!reportOnly && ['SA007','SA008'].includes(event.id)) {
        assert.ok(current.seedFunded && satireEligible(s,event));
      }
      const expectedLabel = !reportOnly && phase2ChoiceLabel(s, choice);
      const before = s.phase2.history.length;
      resolvePhase2Choice(s, choice.id);
      if (pendingInvestorMeeting(s)) finishInvestorMeeting(s, pick(rng, investorMeetingChoices(s)).id);
      if (s.phase2.history.length > before) {
        repeat = event.id === prior ? repeat + 1 : 1;
        prior = event.id;
        if (event.id === 'FD004' && repeat === 3) counts.fd004Repeat++;
        const forced = event.id === 'FD004' && allowed.length === 1 ? choice.id : null;
        if (forced && forced === priorForced) counts.forcedRepeat++;
        priorForced = forced;
        if (event.id.startsWith('GB')) counts.breaks++;
        const latest = s.phase2.history[before];
        if (!reportOnly && CAPITAL_EVENTS[latest.eventId]) {
          const ledger = latest.company;
          assert.equal(latest.elapsedMonths, 1);
          assert.equal(ledger.after, phase2Round(ledger.before + ledger.raised + ledger.revenue -
            ledger.expense - ledger.founderPay - ledger.debtPaid + (ledger.storyCash ?? 0)));
          if (latest.eventId === 'MA001') {
            const buy = latest.choiceId === 'MA001-C01';
            assert.equal(ledger.storyCash ?? 0, buy ? -150 : 0);
            assert.equal(ledger.employees, team + (buy ? 3 : 0));
            assert.ok(ledger.expense >= organicWages(ledger.employees));
          }
          if (ledger.raised) assert.ok(ledger.round === 'seed' && ledger.ownershipAfter < ledger.ownershipBefore);
          else assert.equal(ledger.ownershipAfter, ledger.ownershipBefore);
        }
        if (!reportOnly && latest.eventId==='RE001') {
          assert.equal(s.company.ownershipPct,choice.id==='RE001-C02'?50:100);
          assert.equal(s.company.employees,0);
          assert.ok(!s.company.seedFunded && !s.phase2.hasCustomer && !s.phase2.retry);
        }
        if (!reportOnly && !latest.investorChoiceId) assert.equal(latest.selectedLabel, expectedLabel);
        check('bigJump', longTerm && !current.retentionConfirmed && latest.month-latest.elapsedMonths-current.foundedAt <= 12 && latest.elapsedMonths >= 36);
        if (latest.company?.closing) {
          counts.closure = 1;
          if (latest.company.before <= 0) counts.emptyAtClose = 1;
          if (runway != null && runway <= 1) counts.shortAtClose = 1;
          else counts.otherClose = 1;
        }
        if (latest.company?.round === 'ipo') counts.ipo = 1;
        if (latest.company?.departure) counts.departure = 1;
        if (latest.company?.sale) counts.saleAge ??= Math.floor(phase2AgeMonths(s) / 12);
        if (s.company && !s.company.seedFunded) counts.peak = Math.max(counts.peak ?? 0, phase2Employees(s.company));
        if (!reportOnly && event.id === 'HT016') assert.ok(latest.company.employeesBefore >= 5);
        if (HARD_THINGS_DATA.events[event.id]) counts.hardThings++;
        const pressure = PRESSURE_EVENTS[event.id];
        if (pressure) {
          counts.pressure++;
          if (pressure.prerequisite === 'private') counts.privatePressure++;
        }
      }
      nextPhase2(s);
    }
    assert.ok(phase2Finished(s), `Seed ${seed} did not finish`);
    if (reportOnly && !s.phase2.ending?.company && typeof endingFacts === 'function') {
      counts.choices = s.phase2.history.length;
      counts.falseGuarantee = 0;
      return counts;
    }
    const ending = s.phase2.ending;
    const last = s.phase2.history.at(-1);
    assert.equal(ending.reason, companyEndingReason(last) ?? 'age');
    assert.equal(s.screen, 'phase2-complete');
    const snapshot = JSON.stringify(s);
    nextPhase2(s);
    resolvePhase2Choice(s, last.choiceId);
    finishInvestorMeeting(s, 'CO004-C01');
    assert.equal(JSON.stringify(s), snapshot);
    counts.seriesB = s.phase2.history.some(e => e.company?.round === 'series_b');
    if (!reportOnly && counts.seriesB) {
      assert.notEqual(ending.reason, 'age', seed);
    }
    counts.endingReason = ending.reason;
    counts.background = s.background;
    counts.originTurns = s.phase2.history.filter(e => e.origin).length;
    if (!reportOnly) {
      const extra = s.phase2.history.filter(e => ORIGIN_EVENTS[e.eventId]);
      assert.ok(extra.length <= 1 && counts.originTurns <= 3);
      assert.ok(s.phase2.history.every(e => !e.origin || e.origin === s.background));
      const start = s.phase2.history.find(e => e.eventId === 'FD003');
      if (extra[0]?.eventId === 'NW003') {
        assert.equal(start.choiceId,'FD003-C01');
        assert.ok(counts.seriesB);
      }
      if (extra[0]?.eventId === 'FA001') assert.equal(start.company.round,'family');
      if (extra[0]?.eventId === 'TE001') assert.ok(extra[0].company.employeesBefore >= 5);
    }
    counts.storyTitle = endingCopy(s)[0];
    counts.falseGuarantee = Number(counts.storyTitle === '個人保証だけ現役' && !phase2GuaranteeBalance(s));
    counts.timeline = endingTimeline(s);
    counts.path = s.phase2.history.map(e => [e.eventId, e.choiceId, e.eventOutcome]);
    assert.ok(counts.timeline.length <= 5);
    assert.equal(new Set(counts.timeline.map(e => e.id)).size, counts.timeline.length);
    if (!reportOnly) {
      assert.ok(ending.age <= EXIT_LIMIT_AGE);
      assert.ok(!/還暦|60歳/.test(endingCopy(s).join('')));
      assert.ok(s.phase2.history.filter(e => PRICE_AND_APPROVAL.has(e.eventId)).length <= 1, seed);
      for (let i=1; i<counts.timeline.length; i++) {
        const gap = counts.timeline[i].age - counts.timeline[i-1].age;
        assert.ok(gap >= 0 && gap <= 9, seed + ' timeline ' + JSON.stringify(counts.timeline));
      }
      assert.equal(counts.timeline.filter(t => t.title === '法人を設立した').length, 1);
      assert.equal(counts.timeline.at(-1).index, s.phase2.history.length - 1, seed);
      assert.ok(counts.timeline.every(t => t.choice === (t.student ? s.history.find(h=>h.event===t.id).choice : s.phase2.history[t.index].selectedLabel) && t.result));
      assert.notEqual(last.eventId, 'GR005');
      assert.ok(s.history.filter(e => e.event === 'ST006').length <= 1, seed);
      assert.ok(s.phase2.history.filter(e => ['OR002','GR004'].includes(e.eventId)).length <= 1, seed);
      assert.ok(s.phase2.history.filter(e => e.eventId === 'HT011').length <= 1, seed);
      if (ending.reason === 'bankruptcy') {
        assert.equal(last.company.founderPayout, 0);
        assert.equal(last.personal.distribution, 0);
      }
      const played = new Set();
      for (const entry of s.phase2.history) {
        if (entry.company?.closing || entry.company?.sale || entry.company?.departure) played.clear();
        if (!FOUNDER_STORIES[entry.eventId]) continue;
        assert.ok(!played.has(entry.eventId),entry.eventId);
        played.add(entry.eventId);
      }
      const copy = endingCopy(s);
      assert.doesNotMatch(copy[0], /[0-9](?:億|万|人|倍|％|%)/);
      assert.ok(copy.every(line => line && !/成功|失敗|undefined|NaN/.test(line)), copy.join(' '));
      if (ending.company.employees === 0) assert.ok(!copy[1].includes('全員のカレンダー'));
      let automatic = 0;
      for (const e of s.phase2.history) {
        if (FOUNDER_STORIES[e.eventId]) {
          assert.equal(recordedPhase2Choice(e).result,e.lifeResult);
          assert.ok(e.headline && e.storySlot);
        }
        if (e.grade) {
          assert.ok(e.headline && RESULT_GRADES.includes(e.grade), e.choiceId);
          assert.equal(recordedPhase2Choice(e).result, e.lifeResult, e.choiceId);
          if (['GR004','OR002'].includes(e.eventId)) assert.equal(e.customerRenewed, e.eventOutcome === 'win');
        }
        automatic = e.eventId === 'GR005' ? automatic + e.elapsedMonths : 0;
        // Mature companies still check the ledger every quarter during quiet years.
        if (e.eventId === 'GR005') assert.ok(e.elapsedMonths <= 3 && e.company.after >= 0);
        assert.ok(automatic <= (e.month - s.phase2.history[0].month < 120 ? 12 : 48) && e.elapsedMonths <= 36, seed + ' ' + e.eventId);
        assert.ok(e.personal.after >= 0, seed + ' ' + e.choiceId);
      }
    }
    counts.choices = counts.path.filter(([id]) => id !== 'GR005').length;
    counts.competitor = counts.path.some(([id]) => id === 'HT011');
    counts.largeDecision = counts.path.some(([id]) => ['GR004','OR002'].includes(id));
    counts.graded = [...s.history, ...s.phase2.history].filter(e => e.grade).length;
    counts.totalTurns = counts.choices + s.history.length;
    if (!reportOnly) {
      assert.ok(s.history.length <= 5);
      assert.ok(!counts.path.some(([id]) => ['OP003','OP005','OP007'].includes(id)));
    }
    counts.autoMonths = s.phase2.history.filter(e => e.eventId === 'GR005').reduce((sum, e) => sum + e.elapsedMonths, 0);
    return counts;
  }

  if (!reportOnly) {
    const s = profile(1);
    s.flags.paid_pilot = true;
    s.flags.cofounder_agreed = true;
    assert.ok(milestoneContext(s, 'ST008').includes('有料'));
    assert.ok(!eventMap.get('ST008').description.includes('社名の候補だけ'));
    delete s.flags.paid_pilot;
    delete s.flags.cofounder_agreed;
    s.career = 'FOUNDER';
    s.screen = 'ending';
    startPhase2(s);
    for (const [debt, history, balance] of [[240, [], 0], [50, [50], 50], [290, [50], 50],
      [0, [50], 0], [125, [50, 75], 125]]) {
      s.stats.debt = debt;
      s.phase2.history = history.map(personalGuarantee => ({company: {closing: true, personalGuarantee}}));
      assert.equal(phase2GuaranteeBalance(s), balance);
    }
    assert.ok(s.company);
    assert.equal(phase2Event(s).id, 'FD003');
    s.company = { cash: 8000, employees: 0, monthlyRevenue: 25, monthlyExpense: 10, ownershipPct: 100 };
    s.stats.cash = -1;
    assert.notEqual(phase2Event(s).id, 'PF001');
    for (const id of ['GR002', 'GR004', 'LP002']) {
      const event = phase2CompanyEvent(phase2EventById(id), s.company);
      assert.ok(event.teamCopy);
      const hire = event.choices.find(c => c.action === 'expand');
      assert.equal(phase2StaffAfter(s, event, hire), 1);
    }
    assert.equal(phase2Runway({...s.company, growthScale: 'seed', employees: 10,
      monthlyRevenue: 500, monthlyExpense: 500, cash: 100}), 1);
  }

  if (!reportOnly) {
    const s = profile(42);
    s.career = 'EMPLOYEE';
    s.employer = 'スタートアップ';
    s.screen = 'ending';
    s.stats.cash = 150;
    startPhase2(s);
    const won = choiceId => ({ eventId: choiceId.split('-')[0], choiceId, eventOutcome: 'win', month: s.months });
    s.phase2.history.push(won('SU009-C01'), won('SU010-C01'), won('SU005-C01'));
    s.phase2.history[0].elapsedMonths = 1;
    s.months += 36;
    assert.equal(phase2Event(s).title, '前職から最初の発注書');
    choosePhase2(s, 'WK006-C02');
    assert.equal(s.phase2.history.at(-1).formation.initialOrders, 35);
    assert.equal(s.phase2.history.at(-1).personal.salary, 0);
    assert.ok(s.company.cash === 65);
    assert.equal(s.company.cofounder, 'active');
    assert.equal(s.company.employees, 0);
    assert.equal(s.company.monthlyRevenue, 0);
    assert.equal(seedDeclineChance(s, {action: 'fund'}), 8);
    s.phase2.history.push({...won('CO002-C04'), company: {closing: true}});
    assert.ok(!Object.values(startupPromises(s)).some(Boolean));
    assert.equal(seedDeclineChance(s, {action: 'fund'}), 20);
  }

  if (!reportOnly) {
    const count = {};
    const candidate = { action: 'fund' };
    for (const avatar of ['woman', 'man']) {
      for (const mentor of [false, true]) {
        const draws = Array.from({ length: 1000 }, (_, seed) => {
          const s = profile(Math.imul(seed, 2654435761) >>> 0);
          s.career = 'FOUNDER';
          s.screen = 'ending';
          s.avatar = avatar;
          s.flags.mentor_investor = mentor;
          s.flags.paid_pilot = true;
          startPhase2(s);
          return startsInvestorMeeting(s, candidate)?.id ?? 'normal';
        });
        const tally = Object.fromEntries([...new Set(draws)].map(id => [id, draws.filter(x => x === id).length]));
        assert.equal(Object.keys(tally).length, 6);
        assert.ok(tally.normal > 650 && tally.normal < 750);
        assert.ok(tally.CO004 < 45);
        console.log(avatar, mentor, tally);
        if (Object.keys(count).length) assert.deepEqual(tally, count);
        else Object.assign(count, tally);
      }
    }

    for (const choiceId of ['CO004-C03', 'CO005-C02', 'CO006-C02', 'CO007-C01', 'CO008-C02']) {
      const s = profile(42);
      s.career = 'FOUNDER';
      s.screen = 'ending';
      s.flags.paid_pilot = true;
      startPhase2(s);
      s.company.foundedAt -= 1;
      s.company.monthlyRevenue = 0;
      s.phase2.history.push(...['FD001-C01', 'FD002-C01', 'FD003-C01'].map(id => ({
        eventId: id.split('-')[0], choiceId: id, month: s.months,
      })));
      s.seed = Array.from({ length: 100 }, (_, i) => i + 1).find(seed =>
        phase2Event({ ...s, seed }).id === 'CO001' &&
        recoveryRoll({ ...s, seed }, s.months, 'seed-funding') > 90);
      const event = investorEventById(choiceId.slice(0, 5));
      s.phase2.investorMeeting = { eventId: event.id, fundingChoiceId: 'CO001-C03' };
      finishInvestorMeeting(s, choiceId);
      const last = s.phase2.history.at(-1);
      if (choiceId === 'CO004-C03') assert.equal(last.choiceId, 'FD003-C01');
      else if (choiceId === 'CO006-C02') {
        assert.equal(last.company.raised, 0);
        assert.equal(last.company.revenue, 30);
        assert.equal(s.company.monthlyRevenue, 0);
      } else {
        assert.equal(last.company.raised, choiceId === 'CO005-C02' ? 4000 : 8000);
        assert.equal(Boolean(s.company.exclusiveUntil), choiceId === 'CO007-C01');
        assert.equal(Boolean(s.company.investorBoardSeat), choiceId === 'CO008-C02');
      }
    }
  }

  if (!reportOnly) {
    const s = profile(42);
    s.career = 'FOUNDER';
    s.screen = 'ending';
    startPhase2(s);
    Object.assign(s.company, { cash: 5000, monthlyRevenue: 500, monthlyExpense: 390, employees: 5 });
    for (const event of Object.values(BREAKS)) {
      for (const choice of event.choices) {
        const seen = new Set();
        for (let seed = 1; seed <= 200; seed++) {
          const resolved = breakOutcome({...s, seed}, choice);
          assert.ok(resolved.delta > 0);
          seen.add(resolved.outcome);
        }
        assert.deepEqual([...seen].sort(), ['modest', 'win']);
      }
    }
    const expand = phase2EventById('GR002').choices[0];
    const shrink = phase2EventById('GR003').choices.find(c => c.id === 'GR003-C03');
    assert.equal(phase2Statement(s, expand).company.employees, 7);
    assert.equal(phase2Statement(s, shrink).company.employees, 3);
    s.company.stage = 'STABLE';
    s.company.retentionConfirmed = true;
    s.phase2.history.push({eventId:'OR002', month:s.months+36, elapsedMonths:36});
    const window = buyerMonth(s);
    s.months = window - 1;
    assert.notEqual(outcomeEventId(s), 'EX001');
    s.months++;
    assert.equal(outcomeEventId(s), 'EX001');
  }

  if (!reportOnly) {
    for (const pause of [false, true]) {
      for (let seed = 1; seed <= 1000; seed++) {
        const s = profile(seed);
        nextEvent(s);
        while (s.career === 'STUDENT') {
          if (s.pending === 'ST003' && s.flags.paid_pilot) {
            assert.ok(!eventOptions(s, eventMap.get('ST003')).includes('まだ顧客も売上もない'));
          }
          const n = s.pending === 'ST001' || (pause && s.pending === 'ST008') ? 3 : 1;
          choose(s, choicesFor(s.pending)[n - 1].choice_id);
          nextEvent(s);
        }
        startPhase2(s);
        if (s.flags.startup_paused) assert.ok(!s.company?.cofounder);
      }
    }
    console.log('Student continuity: 2 x 1000');
    const s = profile(101);
    s.career = 'FOUNDER';
    s.screen = 'ending';
    startPhase2(s);
    s.phase2.hasCustomer = true;
    s.months += 18;
    Object.assign(s.company,{monthlyRevenue:100,monthlyExpense:60,employees:1,cash:500});
    for (const [id, event] of Object.entries(CALLBACKS)) {
      assert.ok(!callbackEligible(s,id), id + ' before cause');
      for (const choice of event.choices) {
        const outcomes = new Set();
        for (let seed = 1; seed < 100; seed++) {
          const resolved = callbackChoice({...s, seed}, choice);
          outcomes.add(resolved.outcome);
          assert.ok(!phase2Statement(s,resolved).reason);
        }
        assert.equal(outcomes.size,2);
      }
    }
    Object.assign(s.company,{cofounder:'active',investorBoardSeat:true,seedFunded:true,
      retentionConfirmed:true,familyIntroduction:true});
    s.phase2.history.push({eventId:'GR004',choiceId:'GR004-C01',month:s.months,
      customerRenewed:true,company:{employees:1,employeesBefore:0}});
    for (const id of Object.keys(CALLBACKS)) assert.ok(callbackEligible(s,id),id);
    s.phase2.history.push({eventId:'RK001',choiceId:'RK001-C01',month:s.months,
      company:{employees:0,employeesBefore:1}});
    assert.ok(!callbackEligible(s,'CB003') && !callbackEligible(s,'CB004'));
    assert.ok(!pressurePrerequisite(s,'PS002'));
    for (const exit of ['sale','closing','departure']) {
      const t = clone(s);
      t.phase2.history.push({eventId:'EX001',choiceId:'EX001-C01',month:t.months,company:{[exit]:true}});
      t.phase2.investorMeeting = {eventId:'CO006',choiceId:'CO006-C01'};
      t.phase2.harassmentSeen = true;
      t.company = null;
      phase2ApplyCareer(t,{action:'close'});
      t.months += 240;
      t.career = 'FOUNDER';
      t.phase2.route = 'founder';
      incorporate(t);
      assert.equal(ventureMonths(t),0);
      assert.equal(phase2Event(t).id,'FD003');
      assert.ok(!t.phase2.investorMeeting && !ventureFacts(t).lost);
      assert.ok(!laterLifeEventId(t) || laterLifeEventId(t) === 'LC104');
      assert.ok(Object.keys(CALLBACKS).every(id => !callbackEligible(t,id)));
      for (let seed = 1; seed < 150; seed++) assert.notEqual(startsInvestorMeeting({...t,seed},{action:'fund'})?.id,'CO004');
    }
    console.log('Venture reset and 10 callback choices x 2 outcomes OK');
  }
  if (!reportOnly) {
    const s = profile(1);
    s.flags.paid_pilot = true;
    s.flags.cofounder_agreed = true;
    assert.ok(milestoneContext(s, 'ST008').includes('有料'));
    assert.ok(!eventMap.get('ST008').description.includes('社名の候補だけ'));
    delete s.flags.paid_pilot;
    delete s.flags.cofounder_agreed;
    s.career = 'FOUNDER';
    s.screen = 'ending';
    startPhase2(s);
    s.months = PHASE2_DATA.settings.graduationMonth + (LIFE_END_AGE - GROWTH_DATA.settings.graduationAge) * 12 - 1;
    Object.assign(s.company, {
      stage:'GROWTH', cash:100000, ownershipPct:4, employees:25, liquidationPreference:100000,
      foundedAt:s.months - 144, seedFunded:true, seriesAFunded:true, retentionConfirmed:true,
      growthScale:'series-a', monthlyRevenue:6000, monthlyExpense:4500, ipoPrepared:true,
    });
    // Exercise the same settlement and click handler with a known selection at age 39y 11m.
    const selectEvent = phase2Event;
    try {
      for (const [id, reason] of [['EX001', 'sale'], ['IP002', 'ipo']]) {
        const game = clone(s);
        const choice = phase2EventById(id).choices[0];
        phase2Event = () => ({ id, ...phase2EventById(id), choices:[choice] });
        resolvePhase2Choice(game, choice.id);
        const entry = game.phase2.history.at(-1);
        assert.equal(game.phase2.ending.reason, reason);
        assert.equal(game.phase2.ending.age, 40);
        assert.equal(game.phase2.ending.company.employees, 25);
        assert.equal(game.stats.cash, entry.personal.after);
        if (reason === 'sale') {
          assert.equal(game.phase2.ending.company.share, 4);
          assert.equal(entry.company.sale.proceeds,
            phase2Round((entry.company.sale.equityValue - entry.company.sale.preferredPayment) * 0.04));
        } else {
          assert.ok(entry.company.raised > 0);
          assert.equal(entry.personal.saleProceeds ?? 0, 0);
        }
      }
    } finally {
      phase2Event = selectEvent;
    }
    for (const [teamChoice, title] of [
      [null, '顧客「来年もこの値段で」'],
      [{label:'料金表を作って見積もりを減らす',result:'料金表を送った。'}, '顧客「今回だけ値引きを」'],
    ]) {
      const event = planFollowup(s, { eventId:'LP001',choiceId:'LP001-C01',teamChoice });
      assert.equal(event.title, title);
      assert.ok(event.text.includes(teamChoice?.label ?? '現場に価格と納期の決裁を任せる'));
    }
    console.log('IPO and sale on the age limit, plan follow-up variants OK');
  }

  if (!reportOnly) {
    const s = profile(42);
    s.screen = 'ending';
    s.career = 'FOUNDER';
    startPhase2(s);
    const close = phase2EventById('CO001').choices.find(c => c.action === 'close');
    Object.assign(s.company, {cash: 300, monthlyExpense: 50, lastFounderPay: 10,
      employees: 1, debt: 60, liquidationPreference: 100, ownershipPct: 80});
    const solvent = phase2CompanyStatement(s, close, 0, 1);
    assert.equal(solvent.debtPaid, 60);
    assert.equal(solvent.priorityPayout, 100);
    assert.equal(solvent.founderPayout, 80);
    assert.equal(companyEndingReason({company:solvent,choiceId:close.id}), 'voluntary');
    s.company.cash = 25;
    const short = phase2CompanyStatement(s, close, 0, 1);
    assert.equal(short.unpaidBills, 15);
    assert.equal(short.founderPayout, 0);
    assert.equal(companyEndingReason({company:short,choiceId:close.id}), 'bankruptcy');
    s.stats.cash = 0;
    s.stats.debt = 100;
    Object.assign(s.company, {cash:30, employees:0, debt:0, monthlyExpense:0, lastFounderPay:0});
    choosePhase2(s,'FD003-C02');
    const balance = s.phase2.livingAdvance;
    assert.ok(balance > 0 && s.stats.cash === 0 && s.stats.debt === 100 + balance);
    nextPhase2(s);
    assert.equal(phase2Event(s).id, 'PF001');
    for (const c of phase2Event(s).choices) {
      const game = clone(s);
      choosePhase2(game,c.id);
      assert.equal(game.phase2.livingAdvance,0);
      assert.equal(game.stats.debt,100);
      assert.equal(game.phase2.history.at(-1).personal.repaid,balance);
      assert.ok(game.stats.cash >= 0);
    }
    console.log('Closing priority, personal bills and both repayment paths OK');
  }

  if (!reportOnly) {
    const s = profile(42);
    s.screen = 'ending';
    s.career = 'FOUNDER';
    startPhase2(s);
    Object.assign(s.company, {monthlyRevenue:100, monthlyExpense:50, employees:2, cash:5000, retentionConfirmed:true});
    s.months += 24;
    function checkOutcomes(id, resolve) {
      const found = new Map();
      for (let seed = 1; seed <= 1200 && found.size < 4; seed++) {
        s.seed = seed;
        const decision = resolve();
        assert.deepEqual(decision, resolve(), id);
        assert.ok(decision.headline && (decision.text || decision.result), id);
        found.set(decision.grade, decision);
      }
      assert.deepEqual([...found.keys()].sort(), RESULT_GRADES.slice().sort(), id);
      return RESULT_GRADES.map(key => found.get(key));
    }
    for (const id of Object.keys(FAMILY_REPLIES)) {
      const replies = checkOutcomes(id, () => familyDecision(clone(s), id, []));
      assert.equal(replies[0].offer, 'intro');
      assert.equal(replies[3].offer, undefined);
    }
    for (const id of [...Object.keys(INCIDENT_RESULTS), 'GR004','OR002','CO003','GR001']) {
      const event = {id, ...phase2EventById(id)};
      for (const choice of event.choices.filter(c => c.action !== 'close')) {
        const results = checkOutcomes(choice.id, () => resolvedPhase2Choice(s, event, choice));
        if (['HT011','GR004','OR002'].includes(id)) {
          const sales = results.map(c => phase2Statement(s,c).company.revenue);
          assert.ok(sales.every((x,i) => !i || x < sales[i-1]), choice.id + ' ' + sales);
        }
      }
    }
    const prior = {eventId:'GR004',choiceId:'GR004-C01',month:s.months,grade:'crisis',customerRenewed:false};
    s.phase2.history.push(prior);
    assert.equal(recoveryEventId(s), 'RK001');
    assert.equal(hardThingEventId(s, 'RK001', false), null);
    assert.ok(!ventureFacts(s).largeOrder);
    assert.match(contractAftermath(s, {id:'RK001'}).text,/試作費/);
    s.phase2.history.pop();
    const tender = {eventId:'HT011',choiceId:'HT011-C01',eventOutcome:'win'};
    s.phase2.history.push(tender);
    assert.equal(tenderFollowup(s, 'GR004').id, 'OP002');
    assert.equal(tenderFollowup(s, 'CO002'), null);
    tender.choiceId = 'HT011-C02';
    assert.equal(tenderFollowup(s, 'GR002').id, 'OP006');
    tender.eventOutcome = 'loss';
    assert.equal(tenderFollowup(s, 'GR002'), null);
    console.log('Decision intensity, history and contract continuity OK');
  }
  if (!reportOnly) {
    // Hold the end state fixed and vary only the decision being recalled.
    const family = {origin:'family-home', company:{round:'family', raised:1000}};
    const seed = {company:{round:'seed', raised:3000}};
    const roundA = {company:{round:'series_a', raised:30000}};
    const trip = {choiceId:'PL007-C02', eventOutcome:'loss'};
    const option = {eventId:'HT015', choiceId:'HT015-C01', hardThingEffect:'option'};
    const stock = {...option, choiceId:'HT015-C02'};
    const meet = {eventId:'PL003', eventOutcome:'win'};
    const job = {choiceId:'CO001-C02'};
    const contract = {choiceId:'GR002-C03'};
    const terminal = {company:{closing:true, founderPayout:0}};
    const sale = {eventId:'EX001', company:{sale:{proceeds:20000, equityValue:30000}}};
    const ipo = {company:{round:'ipo'}};
    function story(reason, history, {share=90, employees=2, valuation=10000, cash=200, debt=0, bank=100, loan=0, revenue=20, happiness=64}={}) {
      const s = {history:[], stats:{cash, debt, happiness}, phase2:{history,
        ending:{reason, company:{employees, share, valuation}}}, company:{cash:bank, debt:loan, monthlyRevenue:revenue, monthlyExpense:10}};
      const before = JSON.stringify(s);
      const [title, line] = endingCopy(s);
      assert.equal(JSON.stringify(s), before);
      assert.ok(line && !/成功|失敗|undefined|NaN/.test(title + line), title);
      return title;
    }
    const walkout={eventId:'HT007',company:{employeesBefore:12,employees:6}};
    assert.equal(story('ipo',[walkout,ipo]),'上場祝いは二次会から');
    assert.equal(story('ipo',[walkout,ipo],{happiness:10}),'鐘の音より通知音');
    assert.notEqual(story('ipo',[walkout,terminal,ipo]),'上場祝いは二次会から');
    assert.equal(story('sale',[family,sale]),'父、今日からエンジェル投資家');
    assert.notEqual(story('sale',[family,terminal,sale]),'父、今日からエンジェル投資家');
    assert.equal(story('sale',[{choiceId:'NW003-C01',eventOutcome:'loss'},sale]),'友情の分母');
    const shares={eventId:'NW003',choiceId:'NW003-C01',eventOutcome:'win'};
    const absorbed={...sale,eventId:'HT006',hardThingEffect:'saleBreakup'};
    assert.equal(story('sale',[shares,absorbed]),'最後まで残った約束');
    assert.notEqual(story('sale',[shares,terminal,absorbed]),'最後まで残った約束');
    assert.equal(story('sale',[trip,sale]),'いちばん高いキャンセル料');
    assert.notEqual(story('sale',[{...trip,eventOutcome:'win'},sale]),'いちばん高いキャンセル料');
    assert.equal(story('ipo',[{...trip,choiceId:'PL004-C02'},ipo]),'最後の未決議事項');
    assert.equal(story('age',[{...trip,choiceId:'PL009-C02'}]),'写真の外の応援団');
    assert.equal(story('age',[contract,job]),'世界を変える予定だった');
    assert.notEqual(story('age',[job,terminal,contract]),'世界を変える予定だった');
    assert.equal(story('age',[job],{bank:10000}),'億万長者は法人のほう');
    for (const change of [{cash:10000},{loan:1},{revenue:10}]) {
      assert.notEqual(story('age',[job],{bank:10000,...change}),'億万長者は法人のほう');
    }
    assert.notEqual(story('age',[seed],{bank:10000}),'億万長者は法人のほう');
    assert.equal(story('bankruptcy',[family,terminal]),'実家の臨時株主総会');
    assert.equal(story('bankruptcy',[terminal],{share:100}),'資本政策だけは完璧だった');
    assert.equal(story('bankruptcy',[option,terminal]),'約束のストックオプション');
    assert.equal(story('bankruptcy',[stock,terminal]),'最後まで株主平等');
    assert.equal(story('bankruptcy',[{...stock,hardThingEffect:'strain'},terminal]),'一番短い事業計画');
    assert.equal(story('bankruptcy',[meet,terminal],{debt:201}),'人生で一番高い授業料');
    assert.notEqual(story('bankruptcy',[meet,terminal],{debt:200}),'人生で一番高い授業料');
    assert.equal(story('bankruptcy',[meet,option,{company:{closing:true,personalGuarantee:1}}],{debt:201}),'個人保証だけ現役');
    assert.equal(story('ipo',[stock,ipo]),'現物支給の仲直り');
    for (const valuation of [10000,4000000]) {
      assert.equal(story('ipo',[seed,roundA,ipo],{valuation,share:34.99}),'他人の会社を大きくした人');
      assert.notEqual(story('ipo',[seed,roundA,ipo],{valuation,share:35}),'他人の会社を大きくした人');
      assert.notEqual(story('ipo',[seed,ipo],{valuation,share:34}),'他人の会社を大きくした人');
    }
    assert.equal(story('departure',[{choiceId:'TE001-C02',eventOutcome:'win'},{hardThingEffect:'rescue'}]),'創業者依存、完全に解消');
    assert.equal(story('voluntary',[family,{company:{closing:true,founderPayout:15}}]),'父と最後の取締役会');
    assert.equal(story('voluntary',[{...terminal,choiceId:'CO003-C03'}],{employees:0}),'見覚えのあるスカウト');
    for (const id of ['RK001-C03','RK002-C03']) {
      assert.equal(story('closure',[{...terminal,choiceId:id,recoveryOutcome:id+'-B'}]),'廃業初日、いきなり受注');
      assert.notEqual(story('closure',[{...terminal,choiceId:id}]),'廃業初日、いきなり受注');
    }
    // Rare and fallback branches need direct checks in addition to organic runs.
    assert.equal(story('ipo',[{lifeSignal:'child'},ipo],{valuation:4000000}),'本日の主役、交代');
    const major = {company:{sale:{proceeds:1000000,equityValue:1500000}}};
    assert.equal(story('sale',[major]),'支店長に会えた朝');
    assert.equal(story('sale',[{...major,choiceId:'EX003-C02'}]),'最後に買ったもの');
    assert.equal(story('sale',[{...sale,choiceId:'EX004-C02'}]),'鐘の代わりにサインを');
    const zero = {company:{sale:{proceeds:0,originalProceeds:0,equityValue:500}}};
    assert.equal(story('sale',[family,trip,zero]),'お祝いだけが届いた日');
    assert.equal(story('sale',[{...zero,eventId:'HT006',hardThingEffect:'saleDeal'}]),'交渉成立、取り分はゼロ');
    assert.equal(story('sale',[family,{company:{sale:{proceeds:50,preferredPayment:800,equityValue:1000}}}]),'友人が見た額、私が見た額');
    assert.equal(story('ipo',[ipo],{share:20}),'実家が物言う株主に');
    assert.equal(story('age',[job],{employees:150}),'社長の昼休みは予約制');
    assert.equal(endingCopy({phase2:{history:[]},stats:{}},{reason:'age',company:null})[0],'明日から目標は自分で決める');
    console.log('Ending callbacks, thresholds, priority and fallback branches OK');
  }
  if (!reportOnly) {
    const s = profile(42);
    s.career = 'FOUNDER'; s.screen = 'ending'; startPhase2(s);
    s.months += 48;
    Object.assign(s.company,{cash:50000,monthlyRevenue:1200,monthlyExpense:800,employees:10});
    const events = Object.values(FOUNDER_STORIES);
    assert.equal(events.length,30);
    assert.equal(events.filter(e => e.tone === 'chance').length,15);
    const facts = founderStoryFacts(s,[]);
    for (const id of ['FS005','FS009','FS015','FS017','FS022']) {
      assert.ok(!FOUNDER_STORIES[id].eligible(facts),id);
    }
    for (const id of ['FS002','FS003','FS007','FS008','FS010','FS018','FS019','FS020','FS021']) {
      assert.ok(!FOUNDER_STORIES[id].eligible({...facts,staff:0}),id);
    }
    const shareholder = {eventId:'FS017',choiceId:'FS017-C01',eventOutcome:'win'};
    assert.match(shareholderReminder([shareholder]),/焼肉店/);
    assert.equal(shareholderReminder([shareholder,{company:{raised:4000}}]),'');
    assert.equal(shareholderReminder([shareholder,{company:{closing:true}}]),'');
    for (const [id,title] of [['FS007','休暇届は社員から'],['FS009','退職届の続き']]) {
      s.phase2.history.push({eventId:id,choiceId:id+'-C01',eventOutcome:'win'});
      assert.equal(endingCopy(s,{reason:'age',company:s.company})[0],title);
      s.phase2.history.pop();
    }
    const lease = {eventId:'FS003',choiceId:'FS003-C01',month:s.months-12};
    const rentDue = history => FOUNDER_STORIES.FS015.eligible(founderStoryFacts(s,phase2CompanyHistory(history)));
    assert.ok(rentDue([lease]));
    assert.ok(!rentDue([{...lease,choiceId:'FS003-C02'}]));
    assert.ok(!rentDue([{...lease,month:s.months-11}]));
    assert.ok(!rentDue([lease,{company:{closing:true}}]));
    assert.ok(!FOUNDER_STORIES.FS010.eligible({...facts,cash:3500,burn:900}));
    const results = new Set();
    for (const event of events) {
      assert.equal(event.choices.length,2);
      for (const option of event.choices) {
        const draws = new Set(Array.from({length:100},(_,seed) =>
          resolvedPhase2Choice({...s,seed},event,option).outcome));
        assert.equal(draws.size,2,option.id);
        for (const won of [true,false]) {
          const choice = founderStoryOutcome(s,event,option,won);
          const effect = option[won ? 'win':'loss'][3] ?? {};
          assert.ok(choice.headline && choice.result && Number.isFinite(choice.delta),option.id);
          results.add(choice.result);
          const {company,personal} = phase2PeriodStatement(s,choice,3);
          const base = phase2PeriodStatement(s,{...choice,storyCash:0},3).company;
          assert.equal(company.employees,10 + (effect.staff ?? 0));
          assert.equal(phase2Round(company.after-base.after),effect.cash ?? 0,option.id);
          assert.equal(personal.expense,effect.personal ?? 0);
          assert.equal(company.expense,base.expense);
          assert.equal(company.revenue,base.revenue);
          if (effect.staff && !effect.cost) {
            assert.equal(company.expense,3 * (800 + organicWages(company.employees) - organicWages(10)));
          }
        }
      }
    }
    assert.equal(results.size,120);
    console.log('Founder stories: 30 events, 60 choices and 120 results checked');
  }
  if (!reportOnly) {
    function companyAt(age, scale, ipoPrepared=false) {
      const s=profile(41);
      s.career='FOUNDER'; s.screen='ending'; startPhase2(s);
      s.months += age*12-phase2AgeMonths(s);
      Object.assign(s.company,{growthScale:scale,ipoPrepared,cash:20000,employees:5,
        monthlyRevenue:1200,monthlyExpense:600,retentionConfirmed:true});
      return s;
    }
    // A past rescue determines priority, not the price of a much larger business.
    const seller=companyAt(38,'series-c');
    Object.assign(seller.company,{cash:690190.75,debt:0,monthlyRevenue:19800,monthlyExpense:25900,
      valuation:2500000,employees:360,ownershipPct:39.56,liquidationPreference:3000,
      stage:'GROWTH',seriesAFunded:true,foundedAt:seller.months-180});
    const quote=saleTerms(seller.company);
    assert.equal(quote.equityValue,927790.75);
    assert.equal(quote.proceeds,phase2Round((927790.75-3000)*.3956));
    assert.equal(saleTerms(seller.company,1,40).equityValue,quote.equityValue);
    assert.equal(saleTerms(seller.company,1,40).preferredPayment,1200);
    assert.equal(saleTerms({...seller.company,debt:1000},.8).equityValue,690190.75-1000+19800*12*.8);
    const offer = {id:'HT006',...phase2EventById('HT006')};
    const decline = offer.choices.find(c=>c.id==='HT006-C03');
    for (const outcome of decline.outcomes) {
      const answer=hardThingChoice(seller,offer,decline,outcome);
      assert.ok(answer.deferredSale);
      const statement=phase2Statement(seller,answer);
      assert.ok(!statement.reason && !statement.company.sale);
      assert.equal(statement.company.ownershipAfter,seller.company.ownershipPct);
    }
    seller.phase2.history.push({eventId:'OR001',month:seller.months-24},
      {eventId:'HT006',month:seller.months-11,deferredSale:true});
    assert.equal(outcomeEventId(seller),null);
    seller.months++;
    assert.equal(outcomeEventId(seller),'EX001');
    const life=companyAt(35);
    const prior=(eventId,other={},months=12)=>({eventId,month:life.months-months,...other});
    const conditions=[
      prior('HT001'), prior('HT007',{company:{employeesBefore:10,employees:5}}),
      prior('FD003',{company:{round:'family'}}),prior('NW003',{choiceId:'NW003-C01'}),
      prior('RE001'),prior('PL001',{choiceId:'PL001-C01'}),prior('GB001'),
      prior('LY001',{choiceId:'LY001-C02'}),prior('LG003',{personal:{salary:30}}),
      prior('PL006',{lifeSignal:'child'},36),prior('HT011'),prior('CB001'),
    ];
    const previous=prior('HT004',{company:{departure:{}}},24);
    const cases=Object.values(REUNIONS);
    assert.equal(cases.length,12);
    for (const [i,event] of cases.entries()) {
      life.company.cofounder=i===0?'departed':'active';
      life.phase2.history=[];
      assert.ok(!event.eligible(reunionFacts(life)),event.id);
      life.phase2.history=i===4?[previous,conditions[i]]:[conditions[i]];
      if (i===8) while (recoveryRoll(life,0,'old-boss')>=40) life.seed++;
      assert.ok(event.eligible(reunionFacts(life)),event.id);
      for (const ch of event.choices) for (const won of [true,false]) {
        const response=founderStoryOutcome(life,event,ch,won);
        assert.ok(response.headline && response.result && Number.isFinite(response.delta));
        const ledger=phase2Statement(life,response);
        assert.ok(!ledger.reason && Number.isFinite(ledger.company.after),ch.id);
        const saved={eventId:event.id,choiceId:ch.id,lifeResult:response.result,eventOutcome:response.outcome};
        assert.equal(recordedPhase2Choice(saved).result,response.result);
        const note=reunionEnding(life,{reason:'age',company:life.company},[saved]);
        if (note) assert.ok(note.every(line=>line && !/undefined|NaN/.test(line)));
      }
      if (![5,8,9].includes(i)) {
        life.phase2.history.push(prior('CO002',{company:{closing:true}},1));
        assert.ok(!event.eligible(reunionFacts(life)),'stale company '+event.id);
      }
    }
    console.log('Reunions: 12 prerequisites, 48 outcomes and venture boundaries checked');
    const testPath=companyAt(24);
    testPath.company.employees=0;
    testPath.company.retentionConfirmed=false;
    for (const path of Object.values(BUSINESS_PATHS)) for (const ch of path.choices) {
      for (const won of [true,false]) {
        const settled=pathChoice(testPath,ch,won);
        assert.equal(settled.action,'confirm_retention');
        const ledger=phase2PeriodStatement(testPath,settled,1);
        assert.equal(ledger.company.employees,Number(ch.id==='BR002-C01'));
        assert.equal(settled.outcome,won?'win':'loss');
        assert.ok(settled.result && settled.headline && Number.isFinite(ledger.company.after));
      }
    }
    assert.ok(!BUSINESS_PATHS.BR003.eligible({funded:true}));
    assert.ok(!BUSINESS_PATHS.BR001.eligible({exclusive:true}));
    const reward=companyAt(38);
    reward.stats.happiness=90;
    for(const event of Object.values(LATE_REWARDS)) for(const ch of event.choices) {
      const won={eventId:event.id,choiceId:ch.id,eventOutcome:'win'};
      assert.equal(rewardEnding(reward,[won])[0],REWARD_ENDINGS[ch.id][0]);
      assert.equal(rewardEnding(reward,[{...won,eventOutcome:'loss'}]),null);
      assert.ok(assetExists(endingArtwork(REWARD_ENDINGS[ch.id][0],'age','man')));
    }
    reward.company.employees=0;
    reward.phase2.history=[{eventId:'BR001',choiceId:'BR001-C02'}];
    for(let i=0;i<50;i++) {
      reward.seed=i;
      const candidate=lateReward(reward,'LP002');
      if (candidate) assert.equal(candidate.id,'LY012');
      reward.company.ipoPrepared=true;
      assert.equal(lateReward(reward,'LP002'),null);
      reward.company.ipoPrepared=false;
    }
    reward.phase2.history.push({eventId:'LY012',choiceId:'LY012-C01'});
    assert.equal(lateReward(reward,'operating'),null);
    for (const scale of [undefined,'seed','series-a','series-b','series-c']) {
      const regular = !scale || scale === 'seed';
      const s = companyAt(40,scale);
      assert.equal(finishAtAgeLimit(s),regular);
      if (regular) {
        assert.equal(s.phase2.ending.age,40);
        assert.equal(s.phase2.ending.reason,'age');
      } else {
        assert.equal(lifeEndAge(s),45);
        if (scale !== 'series-a') {
          s.phase2.history.push({eventId:'GX001',choiceId:'GX001-C02',month:s.months-12,company:{round:'series_b'}});
          assert.equal(fundDeadline(s),s.months+48);
          s.months+=48;
          assert.ok(['EX003','EX004'].includes(phase2Event(s).id));
        }
      }
    }
    assert.equal(finishAtAgeLimit(companyAt(40,'seed',true)),false);
    const extended=companyAt(45,'series-a');
    assert.ok(finishAtAgeLimit(extended));
    assert.equal(extended.phase2.ending.age,45);
    const team=companyAt(31,'seed');
    const empty=founderStoryFacts(team,[]);
    const solo={...empty,staff:0,lowestPay:true};
    for (const id of ['FS025','FS026','FS028','FS030']) assert.ok(!FOUNDER_STORIES[id].eligible(solo),id);
    assert.ok(!FOUNDER_STORIES.FS027.eligible({...empty,profitable:false}));
    assert.ok(!FOUNDER_STORIES.FS026.eligible(founderStoryFacts(team,[{month:team.months-11,company:{employeesBefore:6,employees:5}}])));
    assert.ok(FOUNDER_STORIES.FS026.eligible(founderStoryFacts(team,[{month:team.months-12,company:{employeesBefore:6,employees:5}}])));
    console.log('40/45 year limits, fund maturity and founder story prerequisites OK');
  }
  const allRuns = [];
  for (const growth of [false, true]) {
    const runs = Array.from({length: 500}, (_, i) => play(Math.imul(2654435761, i + 1) >>> 0, growth));
    allRuns.push(...runs);
    const sum = (key) => runs.reduce((total, run) => total + run[key], 0);
    const lengths = runs.map(run => run.choices).sort((a, b) => a - b);
    const ages = runs.map(r => r.saleAge).filter(Boolean).sort((a,b) => a-b);
    const report = {
      ...Object.fromEntries(['premature','repeatPlan','forcedHire','oldInvestor','phantomLoss','lateCelebration','prematureTeam','ghostPartner','bigJump','closure','emptyAtClose','shortAtClose','otherClose','ipo','departure','restart','callback'].map(k => [k, runs.filter(r => r[k]).length])),
      seriesB: runs.filter(r => r.seriesB).length,
      seriesBEndings: Object.fromEntries(Object.keys(typeof LIFE_ENDINGS === 'undefined' ? {} : LIFE_ENDINGS).map(key => [key, runs.filter(r => r.seriesB && r.endingReason===key).length])),
      endings: Object.fromEntries(Object.keys(typeof LIFE_ENDINGS === 'undefined' ? {} : LIFE_ENDINGS).map(reason => [reason, runs.filter(r => r.endingReason === reason).length])),
      sold: ages.length, soldUnder30: ages.filter(a => a < 30).length, firstSaleMedian: ages[Math.floor(ages.length / 2)],
      organicTeams: runs.filter(r => r.peak >= 2).length,
      autoRuns: runs.filter(r => r.autoMonths > 0).length,
      runs: runs.length, median: (lengths[249] + lengths[250]) / 2,
      competitor: sum('competitor'), largeDecision: sum('largeDecision'), graded: sum('graded'),
      medianWithStudent: runs.map(r => r.totalTurns).sort((a,b) => a-b)[249],
      breaks: sum("breaks"), luckyRuns: runs.filter(run => run.breaks > 0).length,
      fd004Repeat: runs.filter(run => run.fd004Repeat).length,
      forcedRepeat: runs.filter(run => run.forcedRepeat).length,
      falseGuarantee: sum('falseGuarantee'), hardThings: sum('hardThings'),
      privatePressure: sum('privatePressure'), pressure: sum('pressure'),
    };
    console.log(growth ? 'growth' : 'random', report);
    if (traceEnabled) {
      const exits = Object.keys(LIFE_ENDINGS);
      console.log(JSON.stringify(Object.fromEntries(exits.map(reason => [reason, runs.filter(r => r.endingReason === reason).slice(0, 2)]))));
    }
    if (!reportOnly) {
      assert.equal(report.fd004Repeat, 0);
      assert.equal(report.forcedRepeat, 0);
      assert.equal(report.falseGuarantee, 0);
      assert.ok(report.privatePressure > 0 && report.privatePressure / report.pressure <= 0.4);
    }
  }
  console.log('Distinct ending titles', new Set(allRuns.map(r => r.storyTitle)).size);
  if (!reportOnly) {
    const ages = allRuns.filter(r => r.endingReason === 'age');
    const openings=Object.fromEntries(['GR001',...Object.keys(BUSINESS_PATHS)].map(id=>
      [id,allRuns.filter(r=>r.path.some(([key])=>id===key)).length]));
    const lastFive=ages.filter(r=>r.path.filter(([id])=>id!=='GR005').slice(-5).some(([id,,result])=>
      (LIFE_STORIES[id] || BREAKS[id]) && result==='win')).length;
    assert.ok(openings.GR001<500 && Object.values(openings).every(n=>n>=80));
    assert.ok(lastFive>ages.length*.25 && lastFive<ages.length*.75);
    assert.ok(allRuns.every(r=>r.path.filter(([id])=>LATE_REWARDS[id]).length<=1));
    for(const event of [...Object.values(BUSINESS_PATHS),...Object.values(LATE_REWARDS)]) {
      for(const choice of event.choices) for(const result of ['win','loss']) {
        assert.ok(allRuns.some(r=>r.path.some(([,id,out])=>id===choice.id && out===result)),choice.id+' '+result);
      }
    }
    console.log('Venture paths and late opportunities',{openings,lastFive,ageEndings:ages.length});
    const maxGap = r => Math.max(0,...r.timeline.slice(1).map((e,i) => e.age-r.timeline[i].age));
    console.log('Life pacing', {
      maxGap: Math.max(...allRuns.map(maxGap)),
      pricingRuns: allRuns.filter(r => r.path.some(([id]) => PRICE_AND_APPROVAL.has(id))).length,
      reachedLimit: ages.length,
    });
    const stories = allRuns.flatMap(r => r.path.map(([id]) => FOUNDER_STORIES[id]).filter(Boolean));
    const chances = stories.filter(e => e.tone === 'chance').length;
    const coverage = allRuns.filter(r => r.path.some(([id]) => FOUNDER_STORIES[id])).length;
    const distinct = new Set(stories.map(e => e.id)).size;
    console.log('Founder story openings', {coverage,distinct,chances,troubles:stories.length-chances});
    assert.ok(chances / stories.length > .44 && chances / stories.length < .56);
    assert.ok(coverage >= 600);
    assert.equal(distinct,30);
    const medianTurns = set => {
      const n = set.map(r => r.totalTurns).sort((a,b) => a-b);
      return (n[Math.floor((n.length-1)/2)] + n[Math.floor(n.length/2)]) / 2;
    };
    for (const background of Object.keys(STARTING_PROFILES.backgrounds)) {
      const runs = allRuns.filter(r => r.background === background);
      const exits = Object.fromEntries(['sale','ipo','bankruptcy'].map(key =>
        [key,runs.filter(r => r.endingReason === key).length]));
      assert.ok(Object.values(exits).every(n => n > 0),background);
      console.log(background,runs.length,exits,'origin turns', [0,1,2,3].map(n => runs.filter(r => r.originTurns === n).length),
        'median',medianTurns(runs));
    }
    console.log('Incidents',Object.fromEntries(Object.keys(ORIGIN_EVENTS).map(id =>
      [id,allRuns.filter(r => r.path.some(([e]) => id === e)).length])));
    const randomRuns = allRuns.slice(0,500);
    const reach = ids => randomRuns.filter(run=>run.path.some(([id])=>ids.includes(id))).length;
    const pitches = reach(['VC001']);
    const acquisitions = reach(['MA001']);
    const shareholders = reach(['SA007','SA008','HT013','PS025']);
    console.log('Corporate events in 500 random runs',{pitches,acquisitions,shareholders});
    assert.ok(pitches>=100 && pitches<250 && acquisitions>=25 && shareholders>=25);
    assert.ok(!reach(['WK005']) && reach(['WK004'])>0);
    const overall = medianTurns(allRuns);
    const toForty = medianTurns(allRuns.filter(run => run.endingReason === 'age'));
    console.log('Decisions including student years', {overall, toForty});
    assert.ok(overall >= 18 && overall <= 23);
    assert.ok(toForty >= 20 && toForty <= 27);
  }
}
