"""Direct founding, organic growth and lucky breaks on local or deployed mobile pages."""
from contextlib import nullcontext
import os
from playwright.sync_api import sync_playwright, expect
from phase1 import local_site, game_state

base = os.getenv('STARTUP_TEST_PUBLIC')
with (nullcontext(base) if base else local_site()) as url, sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium')
    for width in (320, 390):
        page = browser.new_page(viewport={'width': width, 'height': 840}, is_mobile=True)
        errors = []
        page.on('pageerror', lambda err: errors.append(str(err)))
        page.goto(url)
        page.evaluate("""() => {
          state = profile(42);
          state.career = 'EMPLOYEE';
          state.employer = 'スタートアップ';
          state.screen = 'ending';
          startPhase2(state);
          render();
        }""")
        assert page.evaluate("phase2Event(state).group") == "startup"
        page.locator('[data-phase2-choice]').first.click()
        page.locator('[data-continue]').click()
        page.locator('[data-phase2-choice="WK003-C03"]').click()
        s = game_state(page)
        assert s['phase2']['route'] == 'founder' and s['company']['employees'] == 0
        assert not s['phase2']['history'][-1]['personal']['salary']
        page.get_by_role('button', name='先へ進む').click()
        expect(page.get_by_role('heading', name='二人で創業、営業はどっち？')).to_be_visible()
        page.evaluate("""() => {
          window.showCase = id => {
            const s = profile(1);
            s.career = 'FOUNDER';
            s.screen = 'ending';
            startPhase2(s);
            s.phase2.hasCustomer = true;
            s.phase2.history.push({eventId:'FD003',choiceId:'FD003-C01',month:s.months+9,elapsedMonths:9});
            s.months += 9;
            const team = id === 'GB005' || id === 'GB006';
            Object.assign(s.company, {cash:5000, employees:team ? 5 : 0, monthlyRevenue:500, monthlyExpense:390,
              retentionConfirmed:team || id === 'GB004', stage:team ? 'STABLE' : 'EARLY'});
            if (id === 'CB001') s.company.cofounder = 'active';
            if (id === 'CB002') Object.assign(s.company,{investorBoardSeat:true,seedFunded:true});
            if (id === 'CB003' || id === 'CB004') {
              Object.assign(s.company,{employees:1,retentionConfirmed:true,stage:'STABLE'});
              s.phase2.history.push({eventId:'GR004',choiceId:'GR004-C01',month:s.months,
                customerRenewed:true,personal:{capital:0},company:{employees:1,employeesBefore:0}});
            }
            if (id === 'CB005') s.company.familyIntroduction = true;
            if (id === 'GB002') s.phase2.history.push({eventId:'HT011', choiceId:'HT011-C01', eventOutcome:'loss',month:s.months});
            if (id === 'GB006') Object.assign(s.company, {seedFunded:true,growthScale:'seed'});
            for (let seed=1; seed<=2000; seed++) {
              s.seed = seed;
              if (phase2Event(s).id !== id) continue;
              state = s;
              render();
              return;
            }
            throw Error('Unreachable event ' + id);
          };
        }""")
        for event in ['GR001'] + [f'GB00{i}' for i in range(1, 7)] + [f'CB00{i}' for i in range(1, 6)]:
            for i in range(1, 4 if event == 'GR001' else 3):
                page.evaluate('id => showCase(id)', event)
                page.wait_for_function("document.querySelector('.illustrated-event img')?.naturalWidth > 0")
                assert page.evaluate('document.documentElement.scrollWidth === innerWidth')
                if event == 'CB003':
                    expect(page.get_by_role('heading', name='社員が無料修正に値段をつけた')).to_be_visible()
                    expect(page.locator('.phase2-event-content')).to_contain_text('社長、毎晩タダで直してたんですか？')
                page.locator(f'[data-phase2-choice="{event}-C0{i}"]').click()
                s = game_state(page)
                assert s['phase2']['history'][-1]['eventId'] == event
                c = s['company']
                if event == 'GR001':
                    assert c['retentionConfirmed']
                    if i == 2:
                        assert c['employees'] == 1
                        expect(page.locator('#app')).to_contain_text('0人 → 1人')
                elif event.startswith('CB'):
                    entry = s['phase2']['history'][-1]
                    assert entry['eventOutcome'] in ('win', 'loss') and entry['lifeResult']
                    expect(page.locator('#app')).to_contain_text(entry['lifeResult'])
                    if event == 'CB003':
                        outcomes = [('修正費、満額で入金', '修正の仕事を失った'), ('二回目から有料で合意', '無料の一回に八十件')]
                        title = outcomes[i-1][0 if entry['eventOutcome'] == 'win' else 1]
                        expect(page.get_by_role('heading', name=title)).to_be_visible()
                elif event == 'GB005':
                    assert c['employees'] > 5
                elif i == 2:
                    assert c['monthlyRevenue'] > 500
                elif event == 'GB006':
                    assert c['monthlyExpense'] - c['lastFounderPay'] < 390
                else:
                    assert c['monthlyRevenue'] == 500 and c['cash'] > 5000
        assert not errors, errors
        print('OK', width, 'px direct founding, all renewal routes and six opportunities plus five callbacks')
        page.close()
    browser.close()
