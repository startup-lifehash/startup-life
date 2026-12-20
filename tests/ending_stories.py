"""Reproduce the two player-reported sales and check the last tap and shared result."""
import json
import os
from contextlib import nullcontext
from pathlib import Path

from playwright.sync_api import expect, sync_playwright
from phase1 import local_site


def check(page, width):
    page.evaluate("""() => {
      // Pin only the event. Use the actual draw, settlement, choice handler and ending.
      window.openScene = (id, option, outcome) => {
        const e = {id,...phase2EventById(id)};
        phase2Event = () => e;
        const c = e.choices[option-1];
        const s = profile(42);
        s.career = id==='LG003' ? 'EMPLOYEE' : 'FOUNDER';
        s.employer = id==='LG003' ? '大手・外資系企業' : '';
        s.screen = 'ending';
        startPhase2(s);
        s.stats = {cash:1400,debt:0,happiness:94};
        if (s.company) {
          s.months += 120;
          s.phase2.history.push({eventId:'FD003',choiceId:'FD003-C01',month:s.months-119,elapsedMonths:1});
          Object.assign(s.company, {stage:'STABLE',retentionConfirmed:true,monthlyExpense:0,
            monthlyRevenue:620,cash:240,employees:2,ownershipPct:100});
          if (id==='HT006') Object.assign(s.company,{liquidationPreference:3000,ownershipPct:62.44,
            cash:520,monthlyRevenue:60,monthlyExpense:30,employees:1});
        }
        if (outcome) {
          for(s.seed=1;s.seed<1000;s.seed++) if(resolvedPhase2Choice(s,e,c).outcome===outcome) break;
          if (s.seed===1000) throw Error('missing outcome');
        }
        if (id!=='LG003') {
          const target = id==='HT006' ? 2734.48 : 32882.85;
          const preview = phase2Statement(s,resolvedPhase2Choice(s,e,c));
          s.stats.cash = phase2Round(s.stats.cash+target-preview.personal.after);
        }
        state=s;
        showScreen(render);
      };
    }""")
    # The story, table and share card use the same outcome for all eight routes.
    page.evaluate("""() => {
      const base = profile(42);
      base.career='FOUNDER'; base.screen='ending'; startPhase2(base);
      for (const reason of Object.keys(LIFE_ENDINGS)) for (const age of reason==='age' ? [40,45] : [35]) {
        const s = clone(base);
        s.phase2.ending = {reason,age,company:{employees:2,cash:800,share:65,valuation:85000}};
        const company = {before:800,employeesBefore:2};
        if (reason==='sale') company.sale = {equityValue:10000,proceeds:6500};
        if (['closure','bankruptcy','voluntary'].includes(reason)) company.closing=true;
        s.phase2.history.push({eventId:'FD003',choiceId:'FD003-C01',month:30,elapsedMonths:1,company});
        const wrapper=document.createElement('div');
        wrapper.innerHTML=retirementView(s);
        const card=JSON.parse(wrapper.querySelector('[data-share-image]').dataset.shareImage);
        const label=reason==='age' ? age+'歳の決算' : LIFE_ENDINGS[reason].label;
        const text=wrapper.querySelector('[data-share-result]').dataset.shareResult;
        if (!text.includes(card.line) || !text.includes(card.title) || !text.includes('#起業家人生')) throw Error(text);
        if (card.age!==age || card.label!==label || wrapper.querySelector('h2').textContent!==label || !card.line || /成功|失敗|undefined/.test(card.line+card.title)
          || card.values.length!==4 || wrapper.querySelectorAll('.retirement-metrics dt').length!==4)
          throw Error(reason);
      }
      // The founder is part of the reunion illustration, including on the exported card.
      for (const avatar of ['man', 'woman']) {
        const s = clone(base);
        s.avatar = avatar;
        s.stats.happiness = 70;
        s.phase2.ending = {reason:'ipo',age:35,company:{employees:60,share:30,valuation:85000}};
        s.phase2.history.push(
          {eventId:'HT007',choiceId:'HT007-C01',month:40,company:{employeesBefore:12,employees:6}},
          {eventId:'IP002',choiceId:'IP002-C01',month:80,company:{round:'ipo',employees:60}});
        const panel = document.createElement('div');
        panel.innerHTML = retirementView(s);
        const card = JSON.parse(panel.querySelector('[data-share-image]').dataset.shareImage);
        if (card.artwork !== `assets/endings/comic/reunion-${avatar}.png` || card.hero ||
            panel.querySelector('.ending-scene img').dataset.art !== card.artwork ||
            panel.querySelector('.founder-portrait')) throw Error('reunion: ' + avatar);
      }
    }""")
    for event, option, outcome in [
        (e, c, result) for e in ('LG003', 'HT006') for c in (1, 2) for result in ('win', 'loss')
    ] + [('HT006', 3, 'win'), ('HT006', 3, 'loss'), ('EX001', 1, None)]:
        page.evaluate("args => openScene(...args)", [event, option, outcome])
        if event == 'LG003':
            expect(page.locator("main")).to_contain_text("売上集計")
            expect(page.locator("main")).to_contain_text("前任者")
        if event == 'HT006':
            expect(page.locator("main")).to_contain_text("本人受取見込 249.76万円")
            expect(page.locator("main")).to_contain_text("全株式 3,400万円")
        page.locator(f'[data-phase2-choice="{event}-C0{option}"]').tap()
        expect(page.locator(".turn-result")).to_be_visible()
        assert page.evaluate("document.documentElement.scrollWidth===innerWidth")
        if option == 3:
            assert page.evaluate('''!!state.company && !state.phase2.ending &&
                state.phase2.history.at(-1).deferredSale && !state.phase2.history.at(-1).company.sale''')
            continue
        if event == 'LG003' or (option == 2 and outcome == 'loss'):
            expect(page.locator(".turn-result")).to_have_attribute('data-tone', outcome)
            if event == 'HT006':
                expect(page.locator(".turn-result h2")).to_contain_text('白紙')
                assert page.evaluate('!!state.company && !state.phase2.ending')
            continue
        expect(page.locator(".turn-meta b")).to_have_text("人生の節目")
        if event == 'HT006' and option == 2:
            expect(page.locator(".turn-result")).to_contain_text('249.76万円 → 1,373.68万円')
        page.locator('[data-continue]').tap()
        expect(page.locator('.retirement-metrics dt')).to_have_text(
            ['株式売却額', '従業員数', '個人の純資産', '幸福度'])
        expect(page.locator('.retirement-panel h2')).to_have_text('会社売却')
        card = json.loads(page.locator('[data-share-image]').get_attribute('data-share-image'))
        expect(page.locator(".ending-scene img")).to_have_attribute("src", card["artwork"])
        assert len(card['values']) == 4 and card['label'] == '会社売却'
        portrait = page.locator('.retirement-panel .founder-portrait')
        if card['hero']:
            assert json.loads(portrait.get_attribute('data-founder')) == card['hero']
            page.wait_for_function('''() => {
              const canvas = document.querySelector('.retirement-panel .founder-portrait');
              return canvas.width >= canvas.clientWidth && canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data.some(v=>v);
            }''')
        else:
            expect(portrait).to_have_count(0)
            assert '/comic/' in card['artwork'] or '/stories/' in card['artwork']
            page.wait_for_function("document.querySelector('.ending-scene img').naturalWidth === 480")
        shared = page.locator('[data-share-result]').get_attribute('data-share-result')
        summary = page.locator('.ending-title').inner_text() + page.locator('.ending-line').inner_text()
        assert all(word not in summary + shared + card['label'] for word in ['成功', '失敗', '調達総額'])
        if event == 'EX001':
            avatar = page.evaluate("avatarId(state)")
            assert card['artwork'] == f'assets/endings/comic/bootstrapped-{avatar}.png'
            expect(page.locator('.ending-title')).to_have_text('ひとり株主、最後の一票')
            assert card['title'] == 'ひとり株主、最後の一票' and card['title'] in shared
            assert '満場一致' in card['line'] and '3億円' in card['line']
            variants = page.evaluate('''() => {
                const sample = (happiness, staff, parent) => {
                    const s = clone(state);
                    s.stats.happiness = happiness;
                    s.phase2.ending.company.employees = staff;
                    if (parent) s.phase2.history.splice(-1,0,{eventId:'CB005', eventOutcome:'win'});
                    return endingCopy(s);
                };
                return [sample(94,2,false), sample(25,2,false), sample(94,0,false), sample(94,2,true)];
            }''')
            assert len({title for title, _ in variants}) == 4
            assert all('3億円' in body and '億円' not in title for title, body in variants)
            assert card['values'][2][1] == '3億2,882.85万円'
            expect(page.locator('.retirement-personal small')).to_contain_text('3億円')
        elif option == 2:
            assert '5.5倍' in card['line'] and '営業' in card['title'] and '倍' not in card['title']
            assert card['values'][2][1] == '2,734.48万円'
            expect(page.locator('.retirement-personal small')).to_contain_text('1,373.68万円')
        else:
            assert ('買い手に入った' if outcome=='win' else '吸収') in summary
        assert page.evaluate("document.documentElement.scrollWidth===innerWidth")
        if os.getenv('ENDING_SHOTS') and (event == 'EX001' or option == 2):
            page.wait_for_function("document.querySelector('.ending-scene img').naturalWidth>0")
            page.screenshot(path=str(Path(os.environ['ENDING_SHOTS']) / f'{event}-{width}.png'), animations='disabled')
    print("OK", width, 'px LG003, HT006, 100% sale, proceeds, ungraded endings, sharing')


if __name__ == '__main__':
    url = os.getenv('STARTUP_TEST_PUBLIC')
    with (nullcontext(url) if url else local_site()) as base, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path='/usr/bin/chromium')
        for width in (320, 390):
            page = browser.new_page(viewport={'width':width,'height':844},is_mobile=True,has_touch=True)
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.goto(base)
            check(page, width)
            assert not errors, errors
            page.close()
        browser.close()
