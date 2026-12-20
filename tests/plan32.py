from phase1 import local_site, game_state
from playwright.sync_api import sync_playwright, expect
from contextlib import nullcontext
import os

base = os.getenv("STARTUP_TEST_PUBLIC")
with (nullcontext(base) if base else local_site()) as url, sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium')
    for width in (320,390):
        page = browser.new_page(viewport={'width': width,'height': 840}, is_mobile=True)
        errors = []
        page.on('pageerror',lambda err: errors.append(str(err)))
        page.goto(url)
        page.evaluate("""() => {
          state = profile(42); state.stats.cash = 90;
          state.screen = 'ending'; state.career = 'FOUNDER';
          state.flags.paid_pilot = true; render();
        }""")
        page.get_by_role('button', name='次へ', exact=True).click()
        expect(page.get_by_role('heading',name='開発費、見積もりゼロ円')).to_be_visible()
        expect(page.locator('.phase2-accounts dt')).to_have_text(['会社の現金','従業員数','個人の純資産','幸福度'])
        assert page.locator('.wellbeing-fill').count() == 1
        assert ' / 100' not in page.locator('.phase2-accounts').inner_text()
        s = game_state(page)
        assert (s['stats']['cash'],s['company']['cash'],s['company']['employees']) == (60,30,0)
        assert page.evaluate('document.documentElement.scrollWidth===innerWidth')
        page.locator('[data-phase2-choice="FD003-C01"]').click()
        page.locator('[data-continue]').click()
        page.evaluate("""() => {
          state.screen='phase2-event';
          state.phase2.investorMeeting={eventId:'CO005',fundingChoiceId:'CO001-C03'};
          state.seed=Array.from({length:500}, (_,i)=>i).find(seed => {
            const s={...state,seed};
            return phase2Event(s).id==='CO001' && recoveryRoll(s,s.months,'seed-funding')>90;
          });
          render();
        }""")
        expect(page.get_by_role('heading',name='満額出します。半分は来年')).to_be_visible()
        page.locator('[data-investor-choice="CO005-C02"]').click()
        expect(page.get_by_role('heading',name='外部調達が決まった')).to_be_visible()
        assert game_state(page)['phase2']['history'][-1]['company']['raised']==4000
        page.get_by_role('button',name='先へ進む').click()
        recruit = page.locator('[data-phase2-choice="CO003-C01"]')
        expect(recruit).to_have_text('営業と開発を同時に募集する')
        assert '10人' not in page.locator('.options').inner_text()
        recruit.click()
        expect(page.locator('.turn-result')).to_contain_text('従業員')
        assert not errors, errors
        print(f'OK {width}px')
        page.close()
