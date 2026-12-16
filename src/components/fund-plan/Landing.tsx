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
              <svg viewBox="0 0 400 400" role="img" aria-label="가상 예시: 그래프 한 바퀴가 매수가 780,000,000원이고, 자금 합계 750,000,000원이 그래프를 채우고 30,000,000원이 빈다">
                <defs><pattern id="stHatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="#3a1812"/><line x1="0" y1="0" x2="0" y2="9" stroke="#ff7a57" strokeWidth="4"/></pattern></defs>
                <g transform="rotate(-90 200 200)" fill="none"><circle className="sg-track" cx="200" cy="200" r="160"/><circle className="sg sg-own" cx="200" cy="200" r="160" pathLength="780"/><circle className="sg sg-gift" cx="200" cy="200" r="160" pathLength="780"/><circle className="sg sg-bank" cx="200" cy="200" r="160" pathLength="780"/><circle className="sg sg-priv" cx="200" cy="200" r="160" pathLength="780"/><circle className="sg sg-gap" cx="200" cy="200" r="160" pathLength="780"/></g>
              </svg>
              <p className="st-num"><span id="stLabel">자금 합계</span><b><span id="stNum">750,000,000</span><small>원</small></b></p>
            </div>
            <div className="st-copy">
              <h1><span className="ln"><span>자금조달계획서,</span></span><span className="ln"><span>내기 전에 <em>숫자부터</em></span></span><span className="ln"><span>맞춰 봅니다.</span></span></h1>
              <p className="st-lead">흩어진 돈을 서식의 칸 순서대로 넣으면 매수가와 원 단위까지 맞는지, 무엇을 미리 준비할지 바로 보여 드립니다.</p>
              <div className="st-act">
                <Link className="st-btn" href="/calculator/fund-plan/check">진단 시작하기</Link>
                <Link className="st-btn line" href="/calculator/fund-plan/notice">소명 요청을 이미 받았습니다</Link>
              </div>
            </div>
            <div className="st-list" aria-hidden="true">
              <p className="sl-h">서식의 칸 순서대로 채웁니다 (가상 예시)</p>
              <ul><li className="ls ls-own"><i></i><span className="cn">2</span><span>금융기관 예금액</span><b>150,000,000원</b></li><li className="ls ls-gift"><i></i><span className="cn">4</span><span>증여, 상속</span><b>100,000,000원</b></li><li className="ls ls-bank"><i></i><span className="cn">8</span><span>금융기관 대출액</span><b>300,000,000원</b></li><li className="ls ls-priv"><i></i><span className="cn">11</span><span>그 밖의 차입금</span><b>200,000,000원</b></li></ul>
            </div>
            <div className="st-end">
              <p className="st-tag">가상 예시입니다</p>
              <h2>30,000,000원이<br />모자랍니다.</h2>
              <p>매수가 780,000,000원과 비교하니 30,000,000원이 비어 있습니다. 계획서를 내기 전에 찾으면 채울 방법을 생각할 시간이 있습니다.</p>
              <Link className="st-btn" href="/calculator/fund-plan/check?example=1">이 예시의 결과 보기</Link>
            </div>
            <p className="st-foot"><span>넣으신 숫자는 이 화면 안에서만 계산됩니다.</span><span className="st-scroll">아래로 내려 보세요</span></p>
          </div>
        </div>

        <div className="lift">
          <div className="wrap">
            <h2 className="big-h">결과는 한 화면에<span>모아서 보여 드립니다.</span></h2>
            <aside className="shot" aria-label="결과 화면 미리보기(가상 예시)">
              <div className="shot-bar"><b>5단계. 결과</b><span>가상 예시입니다</span></div>
              <div className="shot-body">
                <div className="shot-main">
                  <div className="shot-verdict"><span>합계와 매수가</span><strong>30,000,000원 모자랍니다.</strong>
                    <dl><div><dt>먼저 확인할 것</dt><dd className="c1">4</dd></div><div><dt>살펴볼 것</dt><dd className="c2">3</dd></div><div><dt>안내</dt><dd className="c3">2</dd></div></dl></div>
                  <div className="shot-ring"><svg className="h-ring" viewBox="0 0 220 220" role="img" aria-label="가상 예시: 매수가 780,000,000원 가운데 750,000,000원을 채워 30,000,000원이 모자라는 둥근 그림"><defs><pattern id="hatchA" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" style={{ fill: "var(--gap-a)" }}/><line x1="0" y1="0" x2="0" y2="6" style={{ stroke: "var(--gap-b)" }} strokeWidth="2"/></pattern></defs><g transform="rotate(-90 110 110)" fill="none" strokeWidth="26"><circle cx="110" cy="110" r="78" style={{ stroke: "var(--track)" }}/><circle cx="110" cy="110" r="78" pathLength="780" style={{ stroke: "var(--c-own)" }} strokeDasharray="148 780"/><circle cx="110" cy="110" r="78" pathLength="780" style={{ stroke: "var(--c-gift)" }} strokeDasharray="98 780" strokeDashoffset="-150"/><circle cx="110" cy="110" r="78" pathLength="780" style={{ stroke: "var(--c-bank)" }} strokeDasharray="298 780" strokeDashoffset="-250"/><circle cx="110" cy="110" r="78" pathLength="780" style={{ stroke: "var(--c-priv)" }} strokeDasharray="198 780" strokeDashoffset="-550"/><circle cx="110" cy="110" r="78" pathLength="780" stroke="url(#hatchA)" strokeDasharray="30 780" strokeDashoffset="-750"/></g><text x="110" y="104" textAnchor="middle" className="rs">모자람</text><text x="110" y="128" textAnchor="middle" className="rc">30,000,000원</text></svg><ul className="h-legend"><li><i style={{ background: "var(--c-own)" }}></i>예금<b>150,000,000원</b></li><li><i style={{ background: "var(--c-gift)" }}></i>증여, 상속<b>100,000,000원</b></li><li><i style={{ background: "var(--c-bank)" }}></i>금융기관 대출<b>300,000,000원</b></li><li><i style={{ background: "var(--c-priv)" }}></i>그 밖의 차입금<b>200,000,000원</b></li></ul></div>
                </div>
                <div className="shot-side">
                  <p className="shot-h">확인할 점 <b>9가지</b></p>
                  <ul className="shot-sigs">
                    <li><span className="badge b-check">확인 필요</span>자금 합계가 매수가보다 30,000,000원 모자랍니다.</li>
                    <li><span className="badge b-check">확인 필요</span>증여받은 돈 가운데 증여세 신고를 하지 않은 금액이 100,000,000원 있습니다.</li>
                    <li><span className="badge b-check">확인 필요</span>가족 등 개인에게 빌리는 돈 200,000,000원에 차용증이 없습니다.</li>
                    <li><span className="badge b-info">안내</span>계약일부터 30일이 되는 날을 알려 드립니다.</li>
                  </ul>
                </div>
              </div>
            </aside>
          </div>
        <div className="wrap">
          <dl className="facts">
            <div><dt>살펴보는 항목</dt><dd><b>{SIGNALS.length}</b>가지</dd></div>
            <div><dt>넣는 순서</dt><dd><b>5</b>단계</dd></div>
            <div><dt>서버로 보내는 숫자</dt><dd><b>0</b>건</dd></div>
            <div><dt>판정 기준을 법령 원문과 대조한 날</dt><dd><b className="date">{dt(CHECKED_ON)}</b></dd></div>
          </dl>
          <p className="basis-date">법령과 지역 지정은 바뀔 수 있습니다. 이름과 주민등록번호는 받지 않습니다.</p>
        </div>

        <div className="wrap feat rev">
          <div className="feat-copy">
            <p className="feat-no"><span className="cn">1</span>확인할 점</p>
            <h2>미리 준비할 것을,<span>근거 조문과 함께 봅니다.</span></h2>
            <p>증여, 가족에게 빌리는 돈, 날짜 순서에서 확인할 점을 찾습니다. 항목마다 왜 나왔는지, 무엇을 챙기면 되는지, 조문과 서식의 어느 부분에서 나온 것인지 펼쳐 볼 수 있습니다.</p>
          </div>
          <div className="feat-vis v-sig">
            <div className="sig-mock">
              <p className="sm-t"><span className="badge b-check">확인 필요</span>가족 등 개인에게 빌리는 돈 200,000,000원에 차용증이 없습니다.</p>
              <p className="sm-b">재산을 자기 힘으로 취득했다고 보기 어려운 경우 취득자금을 증여받은 것으로 추정하는 규정이 있고, 출처를 충분히 소명하면 적용하지 않습니다.</p>
              <p className="sm-h">준비할 것</p>
              <p className="sm-b">빌려주는 사람 계좌에서 내 계좌로 들어온 입금 내역을 챙깁니다.</p>
              <p className="sm-h">근거</p>
              <p className="sm-law">상속세 및 증여세법 제45조 제1항, 제3항 (재산 취득자금의 증여 추정과 소명)</p>
            </div>
            <div className="sig-mock closed"><p className="sm-t"><span className="badge b-check">확인 필요</span>증여받은 돈 가운데 증여세 신고를 하지 않은 금액이 100,000,000원 있습니다.</p></div>
            <p className="vis-cap">가상 예시의 결과 화면에서 옮긴 것입니다</p>
          </div>
        </div>

        <div className="wrap feat">
          <div className="feat-copy">
            <p className="feat-no"><span className="cn">2</span>초안</p>
            <h2>서식의 칸 번호 그대로,<span>검토용 초안이 나옵니다.</span></h2>
            <p>넣은 숫자를 서식의 칸 번호에 맞춰 한 장으로 정리해 드립니다. 실제 계획서에 옮겨 적기 전에 합계와 빠진 칸을 눈으로 확인하는 데 씁니다.</p>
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
                  <li><span className="badge b-check">확인 필요</span>증여세 신고를 하지 않은 증여가 있습니다.</li>
                  <li><span className="badge b-check">확인 필요</span>가족에게 빌리는 돈에 차용증이 없습니다.</li>
                  <li><span className="badge b-info">안내</span>계약일부터 30일이 되는 날을 알려 드립니다.</li>
                </ul>
                <span className="stamp" aria-hidden="true">가상<br />예시</span>
              </aside>
            </div>
          </div>
        </div>

        <div className="band-dark">
          <div className="wrap">
            <h2>서식의 칸 순서대로 다섯 단계입니다.</h2>
            <ol className="flow5">
              <li><span className="cn">1</span><h3>지역과 매수가</h3><p>사는 부동산, 명의, 매수가, 지역을 고릅니다.</p></li>
              <li><span className="cn">2</span><h3>자기자금</h3><p>예금, 주식, 증여와 상속, 현금, 부동산 처분대금을 넣습니다.</p></li>
              <li><span className="cn">3</span><h3>차입금</h3><p>금융기관 대출, 임대보증금, 그 밖에 빌리는 돈을 넣습니다.</p></li>
              <li><span className="cn">4</span><h3>소득과 입주</h3><p>돈을 모은 방법, 주는 방식, 입주 계획을 적습니다.</p></li>
              <li><span className="cn">5</span><h3>결과</h3><p>합계, 확인할 점, 붙이는 서류, 계획서 초안을 한 번에 봅니다.</p></li>
            </ol>
          </div>
        </div>

        <div className="wrap">
          <div className="cta big-cta">
            <div><h2>지금 가진 숫자로 먼저 맞춰 보세요.</h2><p>넣은 숫자는 이 화면 안에서만 계산되고, 화면을 닫으면 사라집니다.</p></div>
            <div className="cta-actions"><Link className="btn primary big" href="/calculator/fund-plan/check">진단 시작하기</Link><Link className="btn ghost big" href="/calculator/fund-plan/check?example=1">가상 예시의 결과 보기</Link></div>
          </div>
        </div>
        </div>
      </section>
      <StageMotion />
    </div>
  );
}
