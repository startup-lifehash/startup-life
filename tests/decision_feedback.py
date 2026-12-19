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
        page = browser.new_page(viewport={'width': width, 'height': 840}, is_mobile=True,
                                reduced_motion='reduce' if width == 320 else 'no-preference')
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(base)
        page.evaluate("""() => {
          atTitle = false;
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
        for event, grade, tone in [('PF001', None, 'normal'), ('ST006', 'win', 'normal'),
                                   ('GR004', 'breakthrough', 'great'), ('HT011', 'crisis', 'bad')]:
            page.evaluate('a=>prepareScene(...a)', [event, grade])
            attr = 'data-choice' if event == 'ST006' else 'data-phase2-choice'
            page.locator(f'[{attr}="{event}-C01"]').click()
            brief = page.locator('.brief-result')
            expect(brief).to_have_attribute('data-tone', tone)
            expect(page.get_by_role('button', name='次へ', exact=True)).to_have_count(0)
            expect(page.get_by_role('button', name='先へ進む')).to_have_count(0)
            if event == 'PF001':
                expect(brief).to_contain_text('週末が消えた')
                expect(brief).to_contain_text('生活費を精算')
            if event == 'HT011':
                expect(brief).to_contain_text('安値が既存客にも流出')
            assert page.evaluate("""() => {
                const el=document.querySelector('.brief-result');
                return el.getBoundingClientRect().bottom < innerHeight && scrollY===0 &&
                  parseFloat(getComputedStyle(el.querySelector('p')).fontSize)>=16 &&
                  document.documentElement.scrollWidth===innerWidth;
            }""")
            if width == 320:
                assert brief.locator('.brief-header').evaluate("el => getComputedStyle(el).animationName") == 'none'
            before = game_state(page)
            page.evaluate("render()")
            assert game_state(page) == before
            expect(brief).to_have_attribute('data-tone', tone)
            if screenshots:
                page.wait_for_function("document.querySelector('.event-scene img')?.naturalWidth > 0")
                page.screenshot(path=str(Path(screenshots) / f'{event}-{width}.png'), animations='disabled')
        assert not errors, errors
        print(f'OK {width}px ordinary, family, contract win, lost tender, viewport, no extra tap')
        page.close()
    browser.close()
