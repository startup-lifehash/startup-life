"""Check event headlines and real font layout without truncation, and play both small-team pricing paths."""
from contextlib import nullcontext
import os

from playwright.sync_api import sync_playwright
from phase1 import local_site


def check(page):
    page.evaluate("""() => {
      const s = profile(42);
      s.screen = 'ending';
      s.career = 'FOUNDER';
      startPhase2(s);
      const registries = [PHASE2_DATA,GROWTH_DATA,OUTCOME_DATA,LISTING_DATA,RETIREMENT_DATA,
        RECOVERY_DATA,CAREER_LIFE_DATA,HARD_THINGS_DATA,VARIETY_DATA].map(data => data.events);
      registries.push(CAPITAL_EVENTS,BUSINESS_PATHS,LIFE_STORIES,{RE001:SECOND_START},FOUNDER_STORIES,REUNIONS,ORIGIN_EVENTS,FUND_EXIT,OPERATING_DECISIONS,SATIRE_EVENTS,PRESSURE_EVENTS,
        SCALE_EVENTS,BREAKS,CALLBACKS,PLAN_FOLLOWUPS,LATER_LIFE_PLANS);
      const labels = new Set();
      const titles = new Set();
      function collect(choices) {
        for (const c of choices) {
          labels.add(c.label);
          if (c.action === 'fund') labels.add(phase2ChoiceLabel(s,c));
        }
      }
      for (const id of registries.flatMap(Object.keys)) {
        const event = phase2EventById(id);
        titles.add(event.title);
        collect(event.choices);
        if (event.smallTeam?.title) titles.add(event.smallTeam.title);
        if (event.smallTeam?.repeatClient) collect(Object.values(event.smallTeam.repeatClient.choices));
        if (event.smallTeam) for (const employees of [0,1]) {
          collect(phase2CompanyEvent(event,{employees}).choices);
        }
      }
      for (const event of [CHARACTER_EVENTS.investor,...SEED_MEETINGS]) {
        titles.add(event.title);
        collect(event.choices);
      }
      for (const data of Object.values(ORIGIN_LAUNCH)) {
        titles.add(data.title);
        collect(data.options);
      }
      for (const data of Object.values(ORIGIN_RENEWAL)) {
        titles.add(data.title);
        if (data.directTitle) titles.add(data.directTitle);
        if (data.agencyTitle) titles.add(data.agencyTitle);
      }
      for (const data of Object.values(ORIGIN_RENEWAL)) data.labels.forEach(v => labels.add(v));
      for (const variants of Object.values(CAMPUS)) for(const [title] of Object.values(variants)) titles.add(title);
      for(const [title,,a,b] of Object.values(COMPANY_OFFERS).flat()) {
        titles.add(title);labels.add(a[0]);labels.add(b[0]);
      }
      Object.values(WEEKEND_TITLES).flat().forEach(title=>titles.add(title));
      for(const [title,,keep,,cut] of Object.values(SCALE_FOLLOWUPS)){
        titles.add(title);labels.add(keep);labels.add(cut);
      }
      ['再建後、また資金難','追加資金も底をつく','投資委員会、また来月'].forEach(t=>titles.add(t));
      ['採算の合う案件だけ残す','出資を待たず受託を取る','使われない機能を切る'].forEach(l=>labels.add(l));
      const ad=earlyCompanyFollowup({phase2:{history:[{eventId:'CO001',choiceId:'CO001-C01'}]}},'CO001');
      titles.add(ad.title);collect(ad.choices);
      for (const employees of [0,15]) {
        const repeat=cashFollowup({company:{employees}},phase2EventById('CO002'),[{choiceId:'CO002-C01'}]);
        titles.add(repeat.title);collect(repeat.choices);
      }
      Object.values(WEEKEND_CALL).flat().forEach(([,label])=>labels.add(label));
      for (const choiceId of Object.keys(PATH_FOLLOWUPS)) {
        const next = pathFollowup([{eventId:choiceId.split('-')[0],choiceId}], GROWTH_DATA.events.GR002.choices);
        titles.add(next.title);
        collect(next.choices);
      }
      titles.add(ALUMNI_PILOT[0]);
      for(const event of DATA.Events) titles.add(event.title);
      for (const choiceId of ['LG001-C01','LG007-C01','SU009-C01','SU005-C01','SU010-C01',null]) {
        const job = profile(2);
        Object.assign(job,{career:'EMPLOYEE',screen:'ending',employer:choiceId?.startsWith('SU') ? 'スタートアップ' : '大手・外資系企業'});
        startPhase2(job);
        if (choiceId) job.phase2.history.push({choiceId,eventId:choiceId.slice(0,5),eventOutcome:'win'});
        const exit = jobExitPrompt(job);
        if (exit) {
          titles.add(exit.title);
          collect(exit.choices);
        }
        const launch = employmentLaunchEvent(job);
        titles.add(launch.title);
        collect(launch.choices);
      }
      titles.add('二人で創業、営業はどっち？');
      collect(employmentLaunchEvent(s).choices);
      const student = DATA.Events.map(e => eventOptions(s,e,false,false)).join('') +
        eventOptions(s,eventMap.get('ST009'),true,false);
      const buttons = [...labels].map(label =>
        '<button class="phase2-choice"><span>' + esc(label) + '</span></button>').join('');
      app.innerHTML = '<section class="panel event"><div class="event-content">' + student +
        '</div></section>' + illustratedPhase2Event({id:'LP001',title:'',text:''}, buttons);
      const heading = app.querySelector('.phase2-event-content h2');
      heading.replaceWith(...[...titles].map(title => {
        const h = heading.cloneNode(false);
        h.textContent = title;
        return h;
      }));
    }""")
    for width in (320, 355, 356, 375, 390, 430):
        page.set_viewport_size({"width": width, "height": 820})
        count, bad, headings, wraps = page.evaluate("""async () => {
          await document.fonts.ready;
          const spans = [...app.querySelectorAll('.options button span')];
          const bad = spans.filter(span => {
            const range = document.createRange();
            range.selectNodeContents(span);
            const rects = [...range.getClientRects()];
            const b = span.closest('button');
            const box = b.getBoundingClientRect();
            return !rects.length || rects.some(r => Math.abs(r.top - rects[0].top)>4 ||
              r.left < box.left || r.right > box.right) || b.scrollWidth > b.clientWidth;
          });
          const headings = [...app.querySelectorAll('.phase2-event-content h2')];
          const wraps = headings.filter(h => h.scrollWidth > h.clientWidth ||
            h.offsetHeight > parseFloat(getComputedStyle(h).lineHeight) + 1);
          return [spans.length, bad.map(span => span.textContent), headings.length, wraps.map(h => h.textContent)];
        }""")
        assert count > 500 and not bad, (width, count, bad)
        assert headings >= 227 and not wraps, (width, headings, wraps)
        print(width, 'px', count, 'labels and', headings, 'headlines OK')

    page.evaluate("""() => {
      const original = phase2Event;
      try {
        const office=profile(42);
        office.screen='ending'; office.career='FOUNDER'; startPhase2(office);
        Object.assign(office.company,{employees:6,cash:5000,monthlyRevenue:600,monthlyExpense:380,
          stage:'STABLE',retentionConfirmed:true});
        office.months+=48;
        phase2Event=()=>FOUNDER_STORIES.FS003;
        if(!phase2EventView(office).includes('事務所ごと借りる')) throw Error('Office choice');
        choosePhase2(office,'FS003-C01');
        const rent=office.phase2.history.at(-1);
        const result=companyResult(office,rent);
        if(!result.includes('臨時収支') || !result.includes(rent.lifeResult)) throw Error('Lease result');
        office.months+=12;
        if(nextFounderStory(office,'team')?.id!=='FS015') throw Error('Lease renewal');
        const prior = [{choiceId:'CO001-C02'}, {choiceId:'GR002-C03'}];
        const plan = history => phase2CompanyEvent(LATER_LIFE_PLANS.LP001,{employees:0},history);
        if (plan(prior).title !== '単価だけ、あの頃のまま' ||
            plan([...prior,{company:{closing:true}}]).title !== '見積もりは無料ですよね？') throw Error('Venture boundary');
        for (const employees of [0,1,2]) for (const n of [1,2]) {
          const s = profile(42);
          s.screen='ending'; s.career='FOUNDER'; startPhase2(s);
          Object.assign(s.company,{employees,cash:4000,monthlyRevenue:100,monthlyExpense:30,
            stage:'STABLE',retentionConfirmed:true});
          s.months+=120;
          s.phase2.history.push({eventId:'FD003',choiceId:'FD003-C01',month:1},
            {eventId:'LC104',choiceId:'LC104-C01',month:s.months-12});
          if(laterLifeEventId(s)!=='LP001') throw Error('Expected price decision');
          phase2Event=game => ({id:'LP001',...phase2CompanyEvent(LATER_LIFE_PLANS.LP001,game.company)});
          const event=phase2Event(s);
          const title=['見積もりは無料ですよね？','社長に代わってください','見積もりが私の承認待ち'][employees];
          if(event.title!==title) throw Error(event.title);
          const c=event.choices[n-1];
          choosePhase2(s,c.id);
          const entry=s.phase2.history.at(-1);
          if(recordedPhase2Choice(entry).result!==c.result || entry.selectedLabel!==c.label) throw Error(c.id);
          if(laterLifeEventId(s)==='LP001') throw Error('Repeated price decision');
          s.months+=6;
          if(laterLifeEventId(s)==='PF101' || !pricingUsed(s)) throw Error('Repeated pricing topic');
          const follow=planFollowup(s,entry);
          if(n===1 && employees<2 && follow.title!=='顧客「今回だけ値引きを」') throw Error(follow.title);
          if(n===2 && follow.title!=='顧客「次から社長の携帯に」') throw Error(follow.title);
        }
        const ipo={phase2:{history:[{company:{round:'ipo'}}]},stats:{happiness:85},history:[]};
        const [title,body]=endingCopy(ipo,{reason:'ipo',company:{share:55,employees:70}});
        if(title!=='上場祝いは大盛り無料'||!body.includes('定食屋')) throw Error(title);
      } finally { phase2Event=original; }
    }""")


if __name__ == '__main__':
    base = os.getenv("STARTUP_TEST_PUBLIC")
    with (nullcontext(base) if base else local_site()) as url, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path='/usr/bin/chromium')
        page = browser.new_page(is_mobile=True, viewport={'width': 320, 'height': 820})
        page.goto(url)
        check(page)
        browser.close()
