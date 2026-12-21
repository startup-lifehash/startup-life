"""Exercise the new event pools through the same state transitions used by the UI."""
import argparse

from playwright.sync_api import expect, sync_playwright

from phase1 import local_site


def check(page):
    result = page.evaluate("""() => {
      const observed = new Set();
      const savings = {};
      const workCases = [['large', '大手・外資系企業'], ['startup', 'スタートアップ']];
      const play = (s, choice) => {
        const count = s.phase2.history.length;
        choosePhase2(s, choice.id);
        if (s.phase2.history.length === count && !s.company?.fundingRejected && !(choice.id==='RE001-C03' && phase2Finished(s))) throw Error('Blocked: ' + choice.id);
        nextPhase2(s);
      };
      for (const [group, employer] of workCases) {
        for (let seed = 1; seed <= 340; seed++) {
          const s = profile(seed);
          s.background = 'family-home';
          s.career = 'EMPLOYEE';
          s.employer = employer;
          s.screen = 'ending';
          const initial = s.stats.cash;
          startPhase2(s);
          for (let i = 0; i < 35 && s.phase2.route === 'employee'; i++) {
            const event = phase2Event(s);
            if (event.group === group) observed.add(event.id);
            if (event.group && event.group !== 'private' && event.group !== group) throw Error('Wrong workplace');
            if (event.id === 'WK006') {
              if (phase2ElapsedMonths(s) > 36) throw Error('Employment overran its limit');
              const earned = s.stats.cash - initial;
              (savings[group] ??= []).push(earned);
              play(s, event.choices[1]);
              break;
            }
            const staying = event.choices.filter(c => c.action !== 'independent');
            if (event.id === 'WK005') throw Error('Automatic department head');
            if (event.id === 'WK004' && !s.phase2.history.some(e=>e.lifeSignal==='lead' && e.eventOutcome==='win'))
              throw Error('Lead without a successful project');
            if (event.id.startsWith('WV') && group !== 'large') throw Error('Wrong manager');
            if (event.id === 'SU001' && i !== 0) throw Error('Late first day');
            if (s.phase2.history.some(e=>e.eventId===event.id)) throw Error('Repeated workplace event ' + event.id);
            const selection = staying[(i + seed) % Math.min(2, staying.length)];
            play(s, selection);
          }
          if (s.phase2.route !== 'founder') throw Error('Employment never reached entrepreneurship');
        }
      }

      const privateSeen = new Set();
      for (let seed = 1; seed <= 600; seed++) {
        const s = profile(seed);
        s.career = 'FOUNDER';
        s.screen = 'ending';
        s.stats.cash = 2500;
        s.flags.paid_pilot = true;
        startPhase2(s);
        for (let i = 0; i < 150 && !phase2Finished(s); i++) {
          const event = phase2Event(s);
          if (event.group === 'private') {
            privateSeen.add(event.id);
            if (event.condition && !s.phase2.history.some(entry => entry.lifeSignal === event.condition)) {
              throw Error('Missing personal prerequisite');
            }
          }
          const required = { HT007: 7, HT009: 15, HT015: 5 }[event.id];
          if (required && phase2Employees(s.company) < required) throw Error('Invalid staff event ' + event.id);
          const enabled = event.choices.filter(choice => HARD_THINGS_DATA.events[event.id] ||
            !phase2Statement(s, choice.outcomes ? choice : resolvedPhase2Choice(s, event, choice)).reason);
          if (!enabled.length) throw Error('No available choice: ' + event.id);
          const priority = {
            FD001: 'FD001-C02', FD002: 'FD002-C01', GR001: 'GR001-C01', GR002: seed % 2 ? 'GR002-C01' : 'GR002-C02',
            GR003: 'GR003-C01', RC001: 'RC001-C02', RT001: 'RT001-C01', PL002: 'PL002-C01', PL006: 'PL006-C01',
          }[event.id];
          play(s, enabled.find(choice => choice.id === priority) ?? enabled[(i + seed) % enabled.length]);
        }
        if (!phase2Finished(s)) throw Error('No retirement: ' + seed);
        const count = s.phase2.history.filter(entry => CAREER_LIFE_DATA.events[entry.eventId]?.group === 'private').length;
        if (count > CAREER_LIFE_DATA.settings.privateLimit) throw Error('Private event cap');
      }
      // The child event requires an earlier family choice and a separate eligible life turn.
      const reachedChildEvent = (hasChild) => {
        for (let seed = 1; seed <= 200; seed++) {
          const s = profile(seed);
          s.career = 'FOUNDER';
          s.screen = 'ending';
          startPhase2(s);
          s.months += 18 * 12;
          if (hasChild) s.phase2.history.push({ eventId: 'PL006', lifeSignal: 'child', month: s.months - 48 });
          if (careerLifeEventId(s, 'LC104') === 'PL009') return true;
        }
        return false;
      };
      if (!reachedChildEvent(true) || reachedChildEvent(false)) throw Error('Child event prerequisite');
      const budget = Object.fromEntries(Object.entries(savings).map(([k,x]) =>
        [k, Math.round(x.toSorted((a,b) => a-b)[Math.floor(x.length/2)])]));
      return { work: [...observed], private: [...privateSeen], budget };
    }""")
    assert len(result["work"]) == 20, result
    assert len(result["private"]) >= 11, result
    assert 70 <= result["budget"]["startup"] <= 120 < result["budget"]["large"] <= 210, result
    print("OK 680通りの就職と600通りの起業と子どもの後日談の条件を確認。3年の現金増加中央値（万円）", result["budget"])

    for group, employer in (("large", "大手・外資系企業"), ("startup", "スタートアップ")):
        image = page.evaluate("""([group, employer]) => {
          let s = profile(42);
          s.career = 'EMPLOYEE';
          s.employer = employer;
          s.screen = 'ending';
          startPhase2(s);
          state = s;
          render();
          const event = phase2Event(s);
          if (event.group !== group) throw Error('Workplace event missing');
          return [event.id, eventArtwork(event.id, event.art, avatarId(state), event.title)];
        }""", [group, employer])
        expect(page.get_by_text("個人の純資産", exact=True)).to_be_visible()
        expect(page.get_by_text("幸福度", exact=True)).to_be_visible()
        page.wait_for_function("""id => {
          const image = document.querySelector(".illustrated-event .event-scene img");
          return id[1].startsWith("assets/events/work/") && image?.getAttribute("src") === id[1] &&
            image.naturalWidth >= 1000 && image.naturalWidth * 7 === image.naturalHeight * 15 &&
            getComputedStyle(image).imageRendering === "auto";
        }""", arg=image)
        assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
        page.locator("[data-phase2-choice]").first.click()
        assert page.evaluate("(id) => state.phase2.history.at(-1).eventId === id", image[0])
    print("OK 320pxで勤務先ごとのイベント、手取り・幸福度と挿絵を確認")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--chromium")
    args = parser.parse_args()
    with local_site() as url, sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=args.chromium)
        try:
            page = browser.new_page(viewport={"width": 320, "height": 800}, is_mobile=True, has_touch=True)
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.goto(url)
            check(page)
            assert not errors, errors
        finally:
            browser.close()
