import Link from "next/link";
import { CHECKED_ON, SIGNALS, dt } from "@/lib/fundPlan/criteria";
import StageMotion from "./StageMotion";
import "./landing.css";

/*
  자금조달계획서 진단의 첫 화면. "자금조달 진단 사이트/index.html" 의 첫 화면을 그대로 옮겼다.
  모양(landing.css)은 .fl 안에만 걸려 다른 페이지에 영향을 주지 않는다. 금액은 지어낸 가상 예시다.
*/
export default function Landing() {
  return (
    <div className="fl home on-dark" id="fundLanding">
      <header className="top">
        <div className="wrap top-in">
          <Link className="brand" href="/">세무회계 새벽</Link>
          <nav className="nav" aria-label="메뉴"><Link href="/#calculators">계산기</Link><Link href="/resources">자료실</Link><Link href="/contact">상담 문의</Link></nav>
        </div>
      </header>
      <section id="start">
        <div className="stage" id="stage">
          <div className="stage-pin">
            <picture className="st-photo" aria-hidden="true"><source media="(max-width: 880px)" srcSet="/fund-plan/dawn-m.webp" /><img src="/fund-plan/dawn.webp" alt="" fetchPriority="high" /></picture>
            <canvas id="stCanvas" aria-hidden="true"></canvas>
            <div className="st-tags" aria-hidden="true"><p className="tg tg-own">금융기관 예금액<b>150,000,000<small>원</small></b></p><p className="tg tg-gift">증여, 상속<b>100,000,000<small>원</small></b></p><p className="tg tg-bank">금융기관 대출액<b>300,000,000<small>원</small></b></p><p className="tg tg-priv">그 밖의 차입금<b>200,000,000<small>원</small></b></p></div>
            <div className="st-ring">
              <svg viewBox="0 0 400 400" role="img" aria-label="가상 예시: 매수가 780,000,000원을 나타내는 원형 그래프에 자금 합계 750,000,000원이 채워지고 30,000,000원이 비어 있는 그림">
                <defs><pattern id="stHatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="#3a1812"/><line x1="0" y1="0" x2="0" y2="9" stroke="#ff7a57" strokeWidth="4"/></pattern></defs>
                <g transform="rotate(-90 200 200)" fill="none"><circle className="sg-track" cx="200" cy="200" r="160"/><circle className="sg sg-own" cx="200" cy="200" r="160" pathLength="780"/><circle className="sg sg-gift" cx="200" cy="200" r="160" pathLength="780"/><circle className="sg sg-bank" cx="200" cy="200" r="160" pathLength="780"/><circle className="sg sg-priv" cx="200" cy="200" r="160" pathLength="780"/><circle className="sg sg-gap" cx="200" cy="200" r="160" pathLength="780"/></g>
              </svg>
              <p className="st-num"><span id="stLabel">자금 합계</span><b><span id="stNum">750,000,000</span><small>원</small></b></p>
            </div>
            <div className="st-copy">
              <h1><span className="ln"><span>자금조달계획서,</span></span><span className="ln"><span>내기 전에 <em>금액부터</em></span></span><span className="ln"><span>맞춰 보세요.</span></span></h1>
              <p className="st-lead">예금, 증여, 대출을 계획서 순서대로 입력해 보세요. 합계가 매수가와 1원까지 맞는지, 무엇을 준비해야 하는지 바로 알려 드립니다.</p>
              <div className="st-act">
                <Link className="st-btn" href="/calculator/fund-plan/check">진단 시작하기</Link>
                <Link className="st-btn line" href="/calculator/fund-plan/notice">소명 요청을 받으셨나요?</Link>
              </div>
            </div>
            <div className="st-list" aria-hidden="true">
              <p className="sl-h">계획서 순서대로 하나씩 채웁니다 (가상 예시)</p>
              <ul><li className="ls ls-own"><i></i><span className="cn">2</span><span>금융기관 예금액</span><b>150,000,000원</b></li><li className="ls ls-gift"><i></i><span className="cn">4</span><span>증여, 상속</span><b>100,000,000원</b></li><li className="ls ls-bank"><i></i><span className="cn">8</span><span>금융기관 대출액</span><b>300,000,000원</b></li><li className="ls ls-priv"><i></i><span className="cn">11</span><span>그 밖의 차입금</span><b>200,000,000원</b></li></ul>
            </div>
            <div className="st-end">
              <p className="st-tag">가상 예시입니다</p>
              <h2>30,000,000원이<br />모자랍니다.</h2>
              <p>매수가는 780,000,000원인데 자금 합계는 750,000,000원입니다. 계획서를 내기 전에 알면 모자란 돈을 어떻게 마련할지 미리 정할 수 있습니다.</p>
              <Link className="st-btn" href="/calculator/fund-plan/check?example=1">예시 결과 보기</Link>
            </div>
            <p className="st-foot"><span>입력하신 금액은 저장되지 않습니다.</span><span className="st-scroll">아래로 내려 보세요</span></p>
          </div>
        </div>

        <div className="lift">
          <div className="wrap">
            <h2 className="big-h">결과를 한 화면에서<span>확인하세요.</span></h2>
            <aside className="shot" aria-label="결과 화면 미리보기(가상 예시)">
              <div className="shot-bar"><b>5단계. 결과</b><span>가상 예시입니다</span></div>
              <div className="shot-body">
                <div className="shot-main">
                  <div className="shot-verdict"><span>합계와 매수가</span><strong>30,000,000원 모자랍니다.</strong>
                    <dl><div><dt>먼저 확인할 것</dt><dd className="c1">4</dd></div><div><dt>살펴볼 것</dt><dd className="c2">3</dd></div><div><dt>안내</dt><dd className="c3">2</dd></div></dl></div>
                  <div className="shot-ring"><svg className="h-ring" viewBox="0 0 220 220" role="img" aria-label="가상 예시: 매수가 780,000,000원 중 750,000,000원이 채워지고 30,000,000원이 모자란 원형 그림"><defs><pattern id="hatchA" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" style={{ fill: "var(--gap-a)" }}/><line x1="0" y1="0" x2="0" y2="6" style={{ stroke: "var(--gap-b)" }} strokeWidth="2"/></pattern></defs><g transform="rotate(-90 110 110)" fill="none" strokeWidth="26"><circle cx="110" cy="110" r="78" style={{ stroke: "var(--track)" }}/><circle cx="110" cy="110" r="78" pathLength="780" style={{ stroke: "var(--c-own)" }} strokeDasharray="148 780"/><circle cx="110" cy="110" r="78" pathLength="780" style={{ stroke: "var(--c-gift)" }} strokeDasharray="98 780" strokeDashoffset="-150"/><circle cx="110" cy="110" r="78" pathLength="780" style={{ stroke: "var(--c-bank)" }} strokeDasharray="298 780" strokeDashoffset="-250"/><circle cx="110" cy="110" r="78" pathLength="780" style={{ stroke: "var(--c-priv)" }} strokeDasharray="198 780" strokeDashoffset="-550"/><circle cx="110" cy="110" r="78" pathLength="780" stroke="url(#hatchA)" strokeDasharray="30 780" strokeDashoffset="-750"/></g><text x="110" y="104" textAnchor="middle" className="rs">모자람</text><text x="110" y="128" textAnchor="middle" className="rc">30,000,000원</text></svg><ul className="h-legend"><li><i style={{ background: "var(--c-own)" }}></i>예금<b>150,000,000원</b></li><li><i style={{ background: "var(--c-gift)" }}></i>증여, 상속<b>100,000,000원</b></li><li><i style={{ background: "var(--c-bank)" }}></i>금융기관 대출<b>300,000,000원</b></li><li><i style={{ background: "var(--c-priv)" }}></i>그 밖의 차입금<b>200,000,000원</b></li></ul></div>
                </div>
                <div className="shot-side">
                  <p className="shot-h">확인할 점 <b>9가지</b></p>
                  <ul className="shot-sigs">
                    <li><span className="badge b-check">확인 필요</span>자금 합계가 매수가보다 30,000,000원 모자랍니다.</li>
                    <li><span className="badge b-check">확인 필요</span>증여받은 돈 중 100,000,000원은 아직 증여세 신고를 하지 않았습니다.</li>
                    <li><span className="badge b-check">확인 필요</span>가족 등 개인에게 빌리는 200,000,000원에 차용증이 없습니다.</li>
                    <li><span className="badge b-info">안내</span>계획서를 언제까지 내야 하는지 알려 드립니다.</li>
                  </ul>
                </div>
              </div>
            </aside>
          </div>
        <div className="wrap">
          <dl className="facts">
            <div><dt>확인 항목</dt><dd><b>{SIGNALS.length}</b>가지</dd></div>
            <div><dt>입력 단계</dt><dd><b>5</b>단계</dd></div>
            <div><dt>외부로 전송되는 금액 정보</dt><dd><b>0</b>건</dd></div>
            <div><dt>법령을 마지막으로 확인한 날</dt><dd><b className="date">{dt(CHECKED_ON)}</b></dd></div>
          </dl>
          <p className="basis-date">이후 법령이나 규제지역이 바뀌었을 수 있습니다. 이름과 주민등록번호는 입력받지 않습니다.</p>
        </div>

        <div className="wrap feat rev">
          <div className="feat-copy">
            <p className="feat-no"><span className="cn">1</span>확인할 점</p>
            <h2>무엇을 준비할지,<span>근거 조문까지 보여 드립니다.</span></h2>
            <p>증여받은 돈, 가족에게 빌린 돈, 돈이 오간 날짜에서 확인할 점을 찾아 드립니다. 항목을 누르면 이유와 준비할 서류, 근거 조문을 볼 수 있습니다.</p>
          </div>
          <div className="feat-vis v-sig">
            <div className="sig-mock">
              <p className="sm-t"><span className="badge b-check">확인 필요</span>가족 등 개인에게 빌리는 200,000,000원에 차용증이 없습니다.</p>
              <p className="sm-b">자기 힘으로 재산을 샀다고 보기 어려우면 그 돈을 증여받은 것으로 추정하는 규정이 있습니다. 돈의 출처를 충분히 소명하면 이 규정은 적용되지 않습니다.</p>
              <p className="sm-h">준비할 것</p>
              <p className="sm-b">빌려준 사람 계좌에서 내 계좌로 입금된 내역을 준비하세요.</p>
              <p className="sm-h">근거</p>
              <p className="sm-law">상속세 및 증여세법 제45조 제1항, 제3항 (재산 취득자금의 증여 추정과 소명)</p>
            </div>
            <div className="sig-mock closed"><p className="sm-t"><span className="badge b-check">확인 필요</span>증여받은 돈 중 100,000,000원은 아직 증여세 신고를 하지 않았습니다.</p></div>
            <p className="vis-cap">가상 예시의 결과 화면입니다</p>
          </div>
        </div>

        <div className="wrap feat">
          <div className="feat-copy">
            <p className="feat-no"><span className="cn">2</span>초안</p>
            <h2>계획서 양식에 맞춰<span>초안을 만들어 드립니다.</span></h2>
            <p>입력하신 금액을 실제 계획서와 같은 번호로 정리해 드립니다. 옮겨 적기 전에 합계가 맞는지, 빠뜨린 칸은 없는지 확인하세요.</p>
          </div>
          <div className="feat-vis v-sheet">
            <div className="sheet-wrap">
              <div className="sheet back" aria-hidden="true"></div>
              <aside className="sheet" aria-label="결과 화면 미리보기(가상 예시)">
                <div className="sheet-head"><b>주택취득자금 조달 및 입주계획서</b><span>검토용 초안</span></div>
                <table className="sheet-tbl">
                  <tbody>
                    <tr><th className="sec" rowSpan={2} scope="rowgroup">자기<br />자금</th><td><span className="cn">2</span>금융기관 예금액</td><td className="amt">150,000,000원</td></tr>
                    <tr><td><span className="cn">4</span>증여, 상속</td><td className="amt">100,000,000원</td></tr>
                    <tr><th className="sec" rowSpan={2} scope="rowgroup">차입금<br />등</th><td><span className="cn">8</span>금융기관 대출액</td><td className="amt">300,000,000원</td></tr>
                    <tr><td><span className="cn">11</span>그 밖의 차입금</td><td className="amt">200,000,000원</td></tr>
                    <tr className="total"><td colSpan={2}><span className="cn">13</span>합계</td><td className="amt"><span className="ring">750,000,000원</span></td></tr>
                  </tbody>
                </table>
                <p className="redline">매수가 780,000,000원보다 <b>30,000,000원 모자랍니다.</b></p>
                <ul className="peek-sigs">
                  <li><span className="badge b-check">확인 필요</span>증여세를 신고하지 않은 증여가 있습니다.</li>
                  <li><span className="badge b-check">확인 필요</span>가족에게 빌리는 돈에 차용증이 없습니다.</li>
                  <li><span className="badge b-info">안내</span>계획서를 언제까지 내야 하는지 알려 드립니다.</li>
                </ul>
                <span className="stamp" aria-hidden="true">가상<br />예시</span>
              </aside>
            </div>
          </div>
        </div>

        <div className="band-dark">
          <div className="wrap">
            <h2>다섯 단계만 입력하면 됩니다.</h2>
            <ol className="flow5">
              <li><span className="cn">1</span><h3>지역과 매수가</h3><p>부동산 종류, 명의, 매수가, 지역을 입력합니다.</p></li>
              <li><span className="cn">2</span><h3>자기자금</h3><p>예금, 주식, 증여와 상속, 현금, 부동산 판 돈을 입력합니다.</p></li>
              <li><span className="cn">3</span><h3>차입금</h3><p>금융기관 대출, 임대보증금, 가족 등에게 빌린 돈을 입력합니다.</p></li>
              <li><span className="cn">4</span><h3>소득과 입주</h3><p>돈을 어떻게 모았는지, 매도인에게 어떻게 지급할지, 누가 입주할지 입력합니다.</p></li>
              <li><span className="cn">5</span><h3>결과</h3><p>합계, 확인할 점, 첨부서류, 계획서 초안을 한 번에 확인합니다.</p></li>
            </ol>
          </div>
        </div>

        <div className="wrap">
          <div className="cta big-cta">
            <div><h2>지금 아는 금액만 입력해 보셔도 됩니다.</h2><p>입력하신 금액은 저장되지 않으며, 화면을 닫으면 사라집니다.</p></div>
            <div className="cta-actions"><Link className="btn primary big" href="/calculator/fund-plan/check">진단 시작하기</Link><Link className="btn ghost big" href="/calculator/fund-plan/check?example=1">예시 결과 보기</Link></div>
          </div>
        </div>
        </div>
      </section>
      <StageMotion />
    </div>
  );
}
