"""Mobile checks for founder backgrounds, actual stakes, conditions and exit copy."""
import os
from contextlib import nullcontext
from playwright.sync_api import sync_playwright, expect
from phase1 import local_site, game_state


def check(page, width):
    for seed, title, choice in (
        (513, "父が一千万円の出資を申し出た", 1), (516, "父が一千万円の出資を申し出た", 2),
        (2, "開発も営業も私一人", 1), (12, "開発も営業も私一人", 2),
        (1088, "友人「決裁者を三人知ってる」", 1), (1094, "友人「決裁者を三人知ってる」", 2),
    ):
        page.evaluate("""seed => {
            state = profile(seed);
            state.career = 'FOUNDER';
            state.screen = 'ending';
            startPhase2(state);
            render();
        }""", seed)
        expect(page.get_by_role("heading", name=title)).to_be_visible()
        assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
        expect(page.locator("[data-phase2-choice]")).to_have_count(2)
        before = game_state(page)
        page.locator(f'[data-phase2-choice="FD003-C0{choice}"]').click()
        after = game_state(page)
        entry = after['phase2']['history'][-1]
        assert entry['origin'] == before['background']
        expect(page.locator('.turn-result')).to_contain_text(entry['lifeResult'])
        assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
        if seed == 513:
            assert after['company']['cash'] == before['company']['cash'] + 1000
            assert entry['company']['round'] == 'family'
            assert not after['company']['seedFunded']
            expect(page.locator('.turn-result')).to_contain_text('100% → 90%')
        else:
            assert after['company']['ownershipPct'] == 100
        if seed in (513, 516):
            page.evaluate("""() => {
              Object.assign(state.company,{employees:175,valuation:3625000,ownershipPct:35.31});
              state.phase2.history.push({eventId:'IP002',choiceId:'IP002-C01',month:166,elapsedMonths:1,
                company:{round:'ipo',raised:150000,after:state.company.cash}});
              finishLife(state,'ipo');
              showScreen(render);
            }""")
            page.locator("[data-continue]").click()
            expect(page.locator(".exit-value")).to_be_visible()
            assert ('一代で築いた会社' in page.locator(".ending-title").inner_text()) == (seed == 513)

    page.evaluate("""() => {
      const check = (val, label) => { if (!val) throw Error(label); };
      const game = (seed, option) => {
        const s = profile(seed);
        s.stats.cash = 500;
        s.career = 'FOUNDER';
        s.screen = 'ending';
        startPhase2(s);
        choosePhase2(s, 'FD003-C0' + option);
        s.screen = 'phase2-event';
        s.months += 36;
        Object.assign(s.company,{cash:9000, monthlyRevenue:150, monthlyExpense:60, lastFounderPay:10});
        const renewal = contractAftermath(s, {id:'GR001',...GROWTH_DATA.events.GR001});
        check(renewal.origin === s.background && renewal.choices.length === 3, 'renewal');
        s.phase2.history.push({eventId:'GR001',choiceId:'GR001-C01',month:s.months,elapsedMonths:1});
        s.company.retentionConfirmed = true;
        return s;
      };
      const tech = game(2,1);
      check(nextOriginEvent(tech,'GR002').id === 'TE003','solo');
      tech.company.seedFunded = true;
      tech.company.employees = 5;
      check(nextOriginEvent(tech,'GR002').id === 'TE001','team');
      check(!nextOriginEvent(tech,'IP002'),'audit');
      Object.assign(tech.company,{monthlyExpense:250,cash:50});
      check(!nextOriginEvent(tech,'GR002'),'cash crisis');
      const pledge = game(1088,1);
      check(!nextOriginEvent(pledge,'GR002'),'promise before B');
      const fee = game(1088,2);
      for (const s of [pledge,fee]) {
        s.phase2.history.push({eventId:'GX001',choiceId:'GX001-C02',month:s.months,company:{round:'series_b'}});
        Object.assign(s.company,{seedFunded:true,seriesAFunded:true,growthScale:'series-b',
          ownershipPct:35,employees:110,cash:200000,monthlyRevenue:8000,monthlyExpense:7300});
      }
      check(nextOriginEvent(fee,'GR002')?.id !== 'NW003','no promise');
      const e = nextOriginEvent(pledge,'GR002');
      check(e.id === 'NW003','promise at B');
      const stake = e.choices.map(c => phase2Statement(pledge, originOutcome(pledge,c)).company.ownershipAfter);
      check(stake[0]===34.65 && stake[1]===35,'share transfer');
      pledge.phase2.history.push({eventId:'NW003',choiceId:'NW003-C01',month:pledge.months});
      check(!nextOriginEvent(pledge,'GR002'),'repeat');
      pledge.phase2.history.push({company:{sale:{proceeds:9000}}});
      check(originEnding(pledge,{reason:'sale'})[0]==='あの晩の割り勘','sale callback');
      pledge.phase2.history.push({company:{round:'ipo'}});
      check(!originEnding(pledge,{reason:'ipo'}),'previous company');
      for (const event of Object.values(ORIGIN_EVENTS)) {
        for (const c of event.choices) {
          const outcomes = new Set();
          for (let seed=0;seed<100;seed++) {
            const s = {...fee,seed};
            const a = originOutcome(s,c);
            check(JSON.stringify(a)===JSON.stringify(originOutcome(s,c)), 'render changed draw');
            const account = phase2Statement(s,a).company;
            check(Number.isFinite(account.after) && a.headline && a.result,c.id);
            if (c.id === 'NW001-C01') check(account.employees===111,'hiring');
            outcomes.add(a.outcome);
          }
          check(outcomes.size===2,c.id);
        }
      }
    }""")
    print('OK', width, 'px profiles, funding, renewal, hiring, promise, exit, 18 options × 2 results')


if __name__ == '__main__':
    base = os.getenv('STARTUP_TEST_PUBLIC')
    with (nullcontext(base) if base else local_site()) as url, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path='/usr/bin/chromium')
        for width in (320, 390):
            page = browser.new_page(viewport={'width':width,'height':844},is_mobile=True,has_touch=True)
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.goto(url)
            check(page, width)
            assert not errors, errors
            page.close()
        browser.close()
