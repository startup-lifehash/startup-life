"""Test audit invoices, investor deadlines and the last tap on mobile layouts."""
import os
from contextlib import nullcontext
from playwright.sync_api import sync_playwright, expect
from phase1 import local_site


def check(page):
    page.evaluate("""() => {
      window.companyAtDeadline = (seed, scale='series-b') => {
        const s=profile(seed);
        s.career='FOUNDER'; s.screen='ending'; startPhase2(s);
        s.stats.cash=350;
        const founded=s.months;
        s.months+=156;
        Object.assign(s.company, {
          stage:'GROWTH', growthScale:scale, seedFunded:true, seriesAFunded:true,
          retentionConfirmed:true, employees:110, ownershipPct:51.2, cash:55000,
          monthlyRevenue:12000, monthlyExpense:8000, lastFounderPay:30, valuation:750000
        });
        s.phase2.history.push(
          {eventId:'FD003',choiceId:'FD003-C01',month:founded+1,elapsedMonths:1},
          {eventId:'GX001',choiceId:'GX001-C02',month:founded+60,elapsedMonths:1,
           company:{round:'series_b', raised:150000}}
        );
        return s;
      };
      for (const scale of ['series-a','series-b','series-c']) {
        const s=companyAtDeadline(5,scale);
        const fee=({'series-a':600,'series-b':1500,'series-c':3000})[scale];
        const audit=phase2EventById('IP001').choices[0];
        const statement=phase2Statement(s, audit);
        if (statement.reason || statement.company.after!==55000-fee ||
            statement.company.revenue || statement.company.nextRevenue!==12000 ||
            statement.personal.after!==350 || statement.elapsedMonths!==0) throw Error(scale);
        s.company.cash=1200;
        if (!phase2Statement(s,audit).reason) throw Error('No IPO reserve');
      }
      const s=companyAtDeadline(7);
      s.months-=2;
      const op=OPERATING_DECISIONS.OP009;
      if (phase2Statement(s,resolvedPhase2Choice(s,op,op.choices[0])).elapsedMonths!==2)
        throw Error('Time jumped across deadline');
      for (const id of ['HT008','PS024','PS026','PS028']) {
        const event={id,...phase2EventById(id)};
        for (const choice of event.choices) {
          const accounts=phase2Statement(s,resolvedPhase2Choice(s,event,choice));
          if (accounts.company.after>=s.company.cash || accounts.company.nextRevenue>s.company.monthlyRevenue ||
              accounts.personal.after!==350 || accounts.elapsedMonths!==0) throw Error(choice.id);
        }
      }
      const narrow=companyAtDeadline(1);
      narrow.company.stage='STABLE';
      if (!phase2Event(narrow).choices.some(c=>c.action==='prepare_ipo')) throw Error('Stable, profitable IPO');
      narrow.company.monthlyRevenue=5000;
      const offers=phase2Event(narrow).choices;
      if (offers.some(c=>c.action!=='sell') || offers.length!==2 ||
          !(phase2Statement(narrow,offers[0]).company.sale.proceeds >
            phase2Statement(narrow,offers[1]).company.sale.proceeds)) throw Error('Bad offer pricing');
      narrow.company.cash=10;
      choosePhase2(narrow,'EX003-C04');
      if (narrow.phase2.ending.reason!=='bankruptcy') throw Error('Missed unpaid bills');
      window.openExit = next => {
        for (let i=1;i<=400;i++) {
          const s=companyAtDeadline(i);
          const t=clone(s);
          choosePhase2(t,'EX003-C03');
          nextPhase2(t);
          if (phase2Event(t).id!==next) continue;
          state=s;
          render();
          return;
        }
        throw Error('Unreachable '+next);
      };
    }""")
    for followup in ("EX004", "HT008"):
        page.evaluate("next => openExit(next)", followup)
        button = page.locator('[data-phase2-choice="EX003-C03"]')
        expect(page.locator(".phase2-event-content")).to_contain_text("監査費 1,500万円")
        expect(button).not_to_contain_text("監査費")
        button.tap()
        expect(page.locator(".turn-result")).to_contain_text("監査関連費 -1,500万円")
        assert page.evaluate("state.company.cash===53500 && state.stats.cash===350")
        assert page.evaluate("document.documentElement.scrollWidth===innerWidth")
        page.locator("[data-continue]").tap()
        if followup == "HT008":
            page.locator('[data-phase2-choice="HT008-C02"]').tap()
            assert page.evaluate("state.company.cash===52750 && !state.company.ipoPrepared")
            page.locator("[data-continue]").tap()
            expect(page.locator('[data-phase2-choice="EX003-C03"]')).to_have_count(0)
            page.locator('[data-phase2-choice="EX003-C01"]').tap()
            ending = "会社売却"
        else:
            page.locator('[data-phase2-choice="EX004-C01"]').tap()
            ending = "株式上場"
        page.locator("[data-continue]").tap()
        expect(page.locator(".retirement-panel h2")).to_have_text(ending)
        assert page.evaluate("document.documentElement.scrollWidth===innerWidth")
    print("OK", page.viewport_size["width"], "px 監査費、満期、売却、上場、倒産")


if __name__ == "__main__":
    url = os.getenv("STARTUP_TEST_PUBLIC")
    with (nullcontext(url) if url else local_site()) as base, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path="/usr/bin/chromium")
        for width in (320, 390):
            page = browser.new_page(viewport={"width": width, "height": 840}, is_mobile=True, has_touch=True)
            errors = []
            page.on("pageerror", lambda err: errors.append(str(err)))
            page.goto(base)
            check(page)
            assert not errors, errors
            page.close()
        browser.close()
