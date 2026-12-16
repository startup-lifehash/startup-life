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
const inline = html.split('<script>')[1].split('validate();\nstate')[0];
const document = { getElementById: () => ({ textContent: data }), querySelector: () => ({}) };
const context = vm.createContext({ document, console, assert, reportOnly: process.argv.includes('--report-only') });

vm.runInContext(rules + '\n' + inline + '\n(' + measure.toString() + ')()', context);

function measure() {
  const studentPriorities = new Set(['ST001-C03', 'ST009-C03', 'ST007-C01', 'ST003-C01']);
  const founderPriorities = new Set([
    'FD001-C02', 'FD002-C01', 'FD004-C03', 'CO001-C03', 'CO003-C01', 'GR001-C01', 'GR002-C01',
    'GR004-C02', 'GX001-C01', 'GX002-C01', 'IP001-C01', 'IP002-C01', 'EX001-C02', 'RK003-C02',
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
      const seriesAChoice = s.company?.seriesAFunded ? 'GR003-C02' : 'GR003-C05';
      const preferred = growth && allowed.find(choice => founderPriorities.has(choice.id) || choice.id === seriesAChoice);
      const choice = preferred || pick(rng, allowed);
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
        const latest = s.phase2.history.at(-1);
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
    const facts = endingFacts(s, retirementCompany(s));
    const [title] = LIFE_TITLES.find(([, , matches]) => matches(facts));
    const hasGuarantee = s.phase2.history.some(entry => entry.company?.personalGuarantee);
    counts.falseGuarantee = Number(title === '個人保証だけ現役' && !hasGuarantee);
    counts.choices = s.phase2.history.length;
    return counts;
  }

  if (!reportOnly) {
    const s = profile(1);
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
    assert.equal(s.company.monthlyRevenue, 6);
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

  for (const growth of [false, true]) {
    const runs = Array.from({length: 500}, (_, i) => play(Math.imul(2654435761, i + 1) >>> 0, growth));
    const sum = (key) => runs.reduce((total, run) => total + run[key], 0);
    const lengths = runs.map(run => run.choices).sort((a, b) => a - b);
    const ages = runs.map(r => r.saleAge).filter(Boolean).sort((a,b) => a-b);
    const report = {
      sold: ages.length, soldUnder30: ages.filter(a => a < 30).length, firstSaleMedian: ages[Math.floor(ages.length / 2)],
      organicTeams: runs.filter(r => r.peak >= 2).length,
      runs: runs.length, median: (lengths[249] + lengths[250]) / 2,
      breaks: sum("breaks"), luckyRuns: runs.filter(run => run.breaks > 0).length,
      fd004Repeat: runs.filter(run => run.fd004Repeat).length,
      forcedRepeat: runs.filter(run => run.forcedRepeat).length,
      falseGuarantee: sum('falseGuarantee'), hardThings: sum('hardThings'),
      privatePressure: sum('privatePressure'), pressure: sum('pressure'),
    };
    console.log(growth ? 'growth' : 'random', report);
    if (!reportOnly) {
      assert.equal(report.fd004Repeat, 0);
      assert.equal(report.forcedRepeat, 0);
      assert.equal(report.falseGuarantee, 0);
      assert.ok(report.privatePressure > 0 && report.privatePressure / report.pressure <= 0.4);
    }
  }
}
