"""Check crisis availability, branching and accounting using the game's normal event API."""

import argparse

from playwright.sync_api import expect, sync_playwright

from phase1 import local_site


def check_hard_things(page):
    counts = page.evaluate("""() => {
      const tally = {};
      for (let seed = 1; seed <= 1000; seed++) {
        const s = profile(seed);
        s.career = 'FOUNDER';
        s.studentStatus = '卒業予定';
        s.screen = 'ending';
        s.stats.cash = 480;
        s.flags.paid_pilot = true;
        s.flags.cofounder_agreed = seed % 2 === 0;
        startPhase2(s);
        for (let i = 0; i < 125 && !phase2Finished(s); i++) {
          const event = phase2Event(s);
          const enabled = event.choices.filter(choice => HARD_THINGS_DATA.events[event.id] ||
            !phase2Statement(s, choice.outcomes ? choice : resolvedPhase2Choice(s, event, choice)).reason);
          if (!enabled.length) throw Error('No available choice: ' + event.id);
          const priorities = {
            FD001: 0, FD002: 0, FD004: 2, GR001: 0, GR002: seed % 2, OR001: seed % 3,
            OR002: 0, GR004: seed % 2, EX001: 1, IP001: 0, IP002: 0, CO001: seed <= 700 ? 1 : 2, CO003: seed <= 700 ? undefined : 0,
          };
          const choice = event.choices[priorities[event.id]];
          const selection = event.id === 'GR003'
            ? enabled.find(option => ['series_a', 'fund'].includes(option.action)) ?? enabled[0]
            : enabled.includes(choice) ? choice : enabled[(seed + i) % enabled.length];
          const before = s.phase2.history.length;
          choosePhase2(s, selection.id);
          if (s.phase2.history.length === before && !s.company?.fundingRejected && !(selection.id==='RE001-C03' && phase2Finished(s))) {
            throw Error('Choice did not resolve: ' + selection.id);
          }
          if (HARD_THINGS_DATA.events[event.id]) {
            tally[event.id] = (tally[event.id] ?? 0) + 1;
          }
          nextPhase2(s);
        }
        if (!phase2Finished(s)) throw Error('Retirement not reached: ' + seed);
        const ids = s.phase2.history.filter(entry => HARD_THINGS_DATA.events[entry.eventId]).map(entry => entry.eventId);
        if (new Set(ids).size !== ids.length || ids.length > HARD_THINGS_DATA.settings.maxPerRun) {
          throw Error('Duplicate crisis or cap exceeded: ' + seed);
        }
        tally['count-' + ids.length] = (tally['count-' + ids.length] ?? 0) + 1;
      }
      return tally;
    }""")
    assert set(f"HT{i:03}" for i in range(1, 19)) <= counts.keys(), counts
    print("OK 700プレイ＋早期調達優先300プレイが結末に到達。発生数", dict(sorted(counts.items())))

    sizes = page.evaluate("""() => {
      const candidates = (employees, cofounder, funding, fallback) => {
        const s = profile(42);
        s.career = 'FOUNDER';
        s.screen = 'ending';
        startPhase2(s);
        s.months = 40;
        s.company = {employees, cofounder, seedFunded: funding, retentionConfirmed: true};
        s.phase2.history.push({eventId: 'GR002', choiceId: 'GR002-C01', month: 30, elapsedMonths: 24});
        return [...new Set(Array.from({length: 600}, (_, i) =>
          hardThingEventId({...s, seed: i + 1}, fallback, false)))];
      };
      return {
        solo: candidates(0, null, false, "GR004"),
        four: candidates(4, null, false, "GR004"),
        five: candidates(5, null, false, "GR004"),
        small: candidates(2, null, false, 'GR004'),
        cofounder: candidates(2, 'active', false, 'GR004'),
        beforeDeparture: candidates(6, null, true, 'GR004'),
        departure: candidates(7, null, true, 'GR004'),
        beforeManagement: candidates(14, null, true, 'GR004'),
        management: candidates(15, null, true, 'GR004'),
        soloSale: candidates(2, null, false, 'EX001'),
        cofounderSale: candidates(2, 'active', false, 'EX001'),
        departedSale: candidates(2, 'departed', false, 'EX001'),
        noAuditYet: candidates(15, null, true, 'IP002'),
      };
    }""")
    assert not {"HT001", "HT007", "HT009", "HT012", "HT013", "HT015", "HT018"} & set(sizes["small"])
    assert "HT011" in sizes["small"]
    assert all("HT016" not in sizes[key] for key in ("solo", "small", "four"))
    assert "HT016" in sizes["five"]
    assert "HT001" in sizes["cofounder"]
    assert "HT007" not in sizes["beforeDeparture"] and "HT007" in sizes["departure"]
    assert "HT009" not in sizes["beforeManagement"] and "HT009" in sizes["management"]
    assert set(sizes["soloSale"]) == {None}
    assert {"HT002", "HT003"} <= set(sizes["cofounderSale"])
    assert "HT002" in sizes["departedSale"] and "HT003" not in sizes["departedSale"]
    assert "HT008" not in sizes["noAuditYet"]
    print("OK 従業員2人・人数境界・共同創業者の退任前後・外部株主と監査の条件を確認")

    rows = page.evaluate("""() => {
      const s = profile(42);
      s.career = 'FOUNDER';
      s.screen = 'ending';
      startPhase2(s);
      s.stats.cash = 700;
      s.company = {
        cash: 5000, monthlyRevenue: 80, monthlyExpense: 62, lastFounderPay: 12,
        stage: 'GROWTH', seedFunded: true, retentionConfirmed: true, ownershipPct: 60,
        debt: 0, liquidationPreference: 6000,
      };
      const rows = [];
      for (const [id, event] of Object.entries(HARD_THINGS_DATA.events)) {
        for (const choice of event.choices) {
          for (const outcome of choice.outcomes) {
            const seed = Array.from({ length: 256 }, (_, i) => i + 1).find(i =>
              hardThingChoice({ ...s, seed: i }, event, choice).outcome === outcome.outcome);
            if (!seed) throw Error('Unreachable outcome ' + id);
            const statement = phase2Statement(s, hardThingChoice({ ...s, seed }, event, choice));
            if (statement.reason || !Number.isFinite(statement.personal.after)) throw Error('Invalid accounts ' + id);
            rows.push(statement.company);
          }
        }
      }
      const sale = rows.find(company => company.sale?.preferredPayment);
      const guarantee = rows.find(company => company.personalGuarantee);
      return { count: rows.length, sale: sale.sale, guarantee, ownership: sale.ownershipBefore };
    }""")
    assert rows["count"] == 76
    assert rows["sale"]["preferredPayment"] == 6000
    assert rows["sale"]["proceeds"] == (rows["sale"]["equityValue"] - rows["sale"]["preferredPayment"]) * rows["ownership"] / 100
    assert rows["guarantee"]["personalGuarantee"] == rows["guarantee"]["debtAfter"] > 0
    print("OK 38選択肢 × 2結果が到達可能。優先分配と個人保証の会計を確認")

    chain = page.evaluate("""() => {
      const make = seed => {
        const s = profile(seed);
        s.career = 'FOUNDER';
        s.screen = 'ending';
        startPhase2(s);
        s.stats.cash = 700;
        s.company = {
          cash: 200, monthlyRevenue: 25, monthlyExpense: 240,
          stage: 'GROWTH', seedFunded: true, retentionConfirmed: true, ownershipPct: 80,
        };
        s.months = 42;
        return s;
      };
      const outcomes = new Set();
      let charged = false;
      for (let seed = 1; seed <= 300; seed++) {
        const s = make(seed);
        const e = phase2Event(s);
        if (e.id === 'HT014') {
          choosePhase2(s, 'HT014-C01');
          if (!s.company && s.stats.debt > 0) {
            nextPhase2(s);
            const recovery = phase2Event(s);
            choosePhase2(s, recovery.choices.find(c => c.action === 'restart').id);
            if (s.stats.debt <= 0) throw Error('Debt lost on restart');
            charged = true;
          }
        }
        const branch = make(seed);
        branch.company.cash = 4000;
        branch.company.employees = 2;
        branch.phase2.history.push({eventId: 'HT007', choiceId: 'HT007-C01', month: 42, eventOutcome: 'loss'});
        outcomes.add(phase2Event(branch).id);
      }
      return { charged, outcomes: [...outcomes] };
    }""")
    assert chain["charged"] and "HT012" in chain["outcomes"] and len(chain["outcomes"]) > 1
    print("OK 納品トラブルへの連鎖と、再起業後に残る個人債務を確認")

    page.evaluate("""() => {
      for (let seed = 1; seed < 300; seed++) {
        const s = profile(seed);
        s.career = 'FOUNDER';
        s.screen = 'ending';
        startPhase2(s);
        s.stats.cash = 700;
        s.company = {
          cash: 4000, monthlyRevenue: 375, monthlyExpense: 340, employees: 15,
          stage: 'GROWTH', seedFunded: true, retentionConfirmed: true, ownershipPct: 80,
        };
        s.phase2.history = [{
          eventId: 'GR002', choiceId: 'GR002-C01', month: 24, elapsedMonths: 12,
          personal: phase2PeriodStatement(s, GROWTH_DATA.events.GR002.choices[0], 12).personal, change: {},
        }];
        s.months = 30;
        if (phase2Event(s).id !== 'HT009') continue;
        state = s;
        render();
        return;
      }
      throw Error('No seed for workplace harassment event');
    }""")
    expect(page.get_by_role("heading", name="人事がハラスメント相談を放置")).to_be_visible()
    expect(page.get_by_text("社員はすでに労働局に相談している。", exact=False)).to_be_visible()
    expect(page.locator("[data-phase2-choice]")).to_have_count(3)
    page.wait_for_function("document.querySelector('.illustrated-event .event-scene img')?.naturalWidth === 480")
    assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
    page.locator('[data-phase2-choice="HT009-C02"]').click()
    assert page.evaluate("state.phase2.history.at(-1).eventId === 'HT009'")
    print("OK 390pxのブラウザで相談の本文、挿絵、選択と結果の表示を確認")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--chromium")
    args = parser.parse_args()
    with local_site() as url, sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=args.chromium)
        try:
            page = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.goto(url)
            check_hard_things(page)
            assert not errors, errors
        finally:
            browser.close()
