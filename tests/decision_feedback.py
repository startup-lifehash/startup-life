"""Tap actual choices on narrow layouts. Supply STARTUP_TEST_PUBLIC for Pages."""
from contextlib import nullcontext
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
from phase1 import local_site, game_state

url = os.getenv("STARTUP_TEST_PUBLIC")
screenshots = os.getenv("RESULT_SHOTS")
with (nullcontext(url) if url else local_site()) as base, sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium')
    for width in (320, 390):
        page = browser.new_page(viewport={'width': width, 'height': 840}, is_mobile=True, has_touch=True,
                                reduced_motion='reduce' if width == 320 else 'no-preference')
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(base)
        page.evaluate("""() => {
          window.prepareScene = (id, grade) => {
            for (let seed=1; seed<=1200; seed++) {
              const s = profile(seed);
              if (id === 'ST006') {
                s.screen='event'; s.pending=id;
                const copy=clone(s);
                choose(copy,'ST006-C01');
                if (copy.result.grade !== grade) continue;
              } else {
                s.career='FOUNDER'; s.screen='ending'; startPhase2(s);
                Object.assign(s.company, {cash:2000, monthlyRevenue:100, monthlyExpense:50,
                  retentionConfirmed:true, employees:2, stage:'STABLE'});
                s.stats.cash=600;
                s.phase2.hasCustomer=true;
                s.months+=24;
                s.phase2.history.push({eventId:'FD003',choiceId:'FD003-C01',personal:{after:600},
                  month:s.months-20,elapsedMonths:1,company:{employees:2,employeesBefore:0}});
                if (id === 'PF001') {
                  s.stats.cash=0; s.stats.debt+=8; s.phase2.livingAdvance=8;
                }
                const event=phase2Event(s);
                if (event.id !== id || (grade && resolvedPhase2Choice(s,event,event.choices[0]).grade !== grade)) continue;
              }
              state=s; render(); return;
            }
            throw Error('No scene for '+id+' '+grade);
          };
        }""")
        for event, grade, tone in [('PF001', None, 'normal'), ('ST006', 'win', 'win'),
                                   ('GR004', 'breakthrough', 'great'), ('HT011', 'crisis', 'bad')]:
            page.evaluate('a=>prepareScene(...a)', [event, grade])
            page.evaluate("window.originalScene = document.querySelector('.event-scene')")
            art = page.locator('.event-scene img').get_attribute('src')
            attr = 'data-choice' if event == 'ST006' else 'data-phase2-choice'
            page.locator(f'[{attr}="{event}-C01"]').click()
            brief = page.locator('.turn-result')
            expect(brief).to_have_attribute('data-tone', tone)
            expect(page.locator('.event-scene img')).to_have_attribute('src', art)
            assert page.evaluate("originalScene === document.querySelector('.event-scene')")
            expect(page.locator('[data-continue]')).to_have_count(1)
            expect(page.locator('[data-choice], [data-phase2-choice]')).to_have_count(0)
            if event == 'PF001':
                expect(brief).to_contain_text('週末が消えた')
                expect(brief).to_contain_text('生活費を精算')
            if event == 'HT011':
                expect(brief).to_contain_text('安値が既存客にも流出')
            assert page.evaluate("""() => {
                const el=document.querySelector('.turn-result');
                return el.getBoundingClientRect().bottom < innerHeight && scrollY===0 &&
                  parseFloat(getComputedStyle(el.querySelector('p')).fontSize)>=16 &&
                  document.documentElement.scrollWidth===innerWidth;
            }""")
            if width == 320:
                assert brief.locator('.turn-meta b').evaluate("el => getComputedStyle(el).animationName") == 'none'
            before = game_state(page)
            page.evaluate("render()")
            assert game_state(page) == before
            expect(brief).to_have_attribute('data-tone', tone)
            if screenshots:
                page.wait_for_function("document.querySelector('.event-scene img')?.naturalWidth > 0")
                page.screenshot(path=str(Path(screenshots) / f'{event}-{width}.png'), animations='disabled')
            if event == 'PF001':
                page.wait_for_timeout(1700)
                expect(brief).to_be_visible()
                expect(page.locator('[data-action="resume"]')).to_have_count(0)
            if event == 'ST006':
                page.keyboard.press('Enter')
            elif event == 'HT011':
                page.touchscreen.tap(10, 115)
            else:
                page.locator('.event-scene').tap()
            expect(brief).to_have_count(0)
            assert len(game_state(page)['history']) == len(before['history'])
            assert page.locator('[data-choice], [data-phase2-choice]').count()
        # Start just before a real exit, including investor meetings and small-team art.
        exits = page.evaluate("""() => {
          window.beforeExit = {};
          for (let seed=1; seed<=200 && Object.keys(beforeExit).length < 4; seed++) {
            const s=profile(seed);
            s.screen='ending'; s.career='FOUNDER'; startPhase2(s);
            Object.assign(s.company,{cash:10000,employees:12,monthlyRevenue:500,monthlyExpense:200,
              retentionConfirmed:true,stage:'STABLE',cofounder:null});
            s.phase2.hasCustomer=true;
            s.months=buyerMonth(s);
            s.phase2.history.push({eventId:'OR002',choiceId:'OR002-C02',customerRenewed:true,
              month:s.months-24,elapsedMonths:12,company:{employees:12,employeesBefore:12}});
            const event=phase2Event(s);
            if (event.id==='EX001') beforeExit.sale=s;
            const t=profile(seed);
            t.career='FOUNDER'; t.screen='ending'; startPhase2(t);
            t.company.cash=100; t.stats.cash=50;
            t.months+=3; t.phase2.hasCustomer=true;
            t.phase2.history.push({eventId:'FD003',choiceId:'FD003-C01',month:t.months,elapsedMonths:1});
            if (phase2Event(t).id!=='CO001') continue;
            beforeExit.close=t;
            const offer=startsInvestorMeeting(t,phase2Event(t).choices.find(c=>c.action==='fund'));
            if (offer?.choices.some(c=>c.decision==='redirect')) beforeExit.redirect=t;
            if (!offer && recoveryRoll(t,t.months,'seed-funding')<seedDeclineChance(t,phase2Event(t).choices.find(c=>c.action==='fund'))) beforeExit.reject=t;
          }
          return Object.keys(beforeExit);
        }""")
        assert {'sale','close','redirect'} <= set(exits), exits
        for key in exits:
            page.evaluate("key => {state=clone(beforeExit[key]); render()}", key)
            choice = {'sale':'EX001-C01','close':'CO001-C04'}.get(key,'CO001-C03')
            page.locator(f'[data-phase2-choice="{choice}"]').click()
            if key == 'redirect':
                answer = page.evaluate("investorMeetingChoices(state).find(c=>c.decision==='redirect').id")
                page.locator(f'[data-investor-choice="{answer}"]').click()
            expect(page.locator('.turn-result')).to_be_visible()
            expect(page.locator('.retirement-panel')).to_have_count(0)
            if key == 'sale':
                expect(page.locator('[data-continue]')).to_have_attribute('aria-label', '結末を見る')
            page.locator('.turn-result h2').tap()
            if key=='close':
                expect(page.locator('[data-phase2-choice^="RE001"]')).to_have_count(3)
                for i in (1,2):
                    page.locator(f'[data-phase2-choice="RE001-C0{i}"]').click()
                    avatar = page.evaluate("avatarId(state)")
                    expect(page.locator('.event-scene img')).to_have_attribute('src', f'assets/events/comic/incorporated-{avatar}.png?v=cast64')
                    expect(page.locator('.founder-portrait')).to_have_count(0)
                    assert page.evaluate("state.company.ownershipPct") == (100 if i==1 else 50)
                    page.locator('[data-continue]').click()
                    expect(page.get_by_role('heading',name='二社目の最初の売上')).to_be_visible()
                    page.evaluate("() => {state=clone(beforeExit.close);render()}")
                    page.locator('[data-phase2-choice="CO001-C04"]').click()
                    page.locator('[data-continue]').click()
                page.locator('[data-phase2-choice="RE001-C03"]').click()
            if key in ('sale','close'):
                has_sprite = page.evaluate("!!JSON.parse(document.querySelector('[data-share-image]').dataset.shareImage).hero")
                expect(page.locator('.founder-portrait')).to_have_count(int(has_sprite))
                page.wait_for_function("document.querySelector('.ending-scene img').naturalWidth === 480")
                expect(page.locator('.retirement-panel')).to_be_visible()
            else:
                expect(page.locator('.illustrated-event')).to_be_visible()
        assert not errors, errors
        print(f'OK {width}px ordinary, family, contract win, lost tender, same scene, manual tap, keyboard and no resume')
        page.close()
    browser.close()
