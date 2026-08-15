const WORK_KEY = "luluWorkRecords";
const CALENDAR_KEY = "luluCalendarEvents";
const GROSS_TARGET = 900000;
const themeButton = document.getElementById("theme-button");
const modal = document.getElementById("work-modal");
let records = loadJson(WORK_KEY).map(normalizeRecord);
let viewDate = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

function loadJson(key){try{const v=JSON.parse(localStorage.getItem(key)||"[]");return Array.isArray(v)?v:[]}catch{return[]}}
function normalizeRecord(r){const actual=Number(r.actualPay ?? r.net ?? r.gross ?? 0)||0;return {...r,actualPay:actual}}
function saveRecords(){localStorage.setItem(WORK_KEY,JSON.stringify(records));syncCalendar()}
function dateKey(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`}
function money(v){return `${Math.round(Number(v)||0).toLocaleString()}원`}
function companyName(v){return v==="coupang"?"쿠팡":v==="kurly"?"컬리":"기타"}
function escapeHtml(value){return String(value??"").replace(/[&<>'"]/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"}[ch]))}

function applyTheme(dark){document.body.classList.toggle("dark-mode",dark);themeButton.textContent=dark?"☀ 라이트모드":"☾ 다크모드"}
themeButton.addEventListener("click",()=>{const dark=!document.body.classList.contains("dark-mode");applyTheme(dark);localStorage.setItem("luluTheme",dark?"dark":"light")});
applyTheme(localStorage.getItem("luluTheme")==="dark");

function monthRecords(){return records.filter(r=>{const d=new Date(`${r.date}T00:00:00`);return d.getFullYear()===viewDate.getFullYear()&&d.getMonth()===viewDate.getMonth()}).sort((a,b)=>b.date.localeCompare(a.date))}

function renderCalendar(){
  const y=viewDate.getFullYear(),m=viewDate.getMonth();
  document.getElementById("month-title").textContent=`${y}년 ${m+1}월`;
  const grid=document.getElementById("work-calendar");grid.innerHTML="";
  const first=new Date(y,m,1),start=new Date(y,m,1-first.getDay());
  for(let i=0;i<42;i++){
    const d=new Date(start);d.setDate(start.getDate()+i);const key=dateKey(d);
    const btn=document.createElement("button");btn.type="button";btn.className="day";
    if(d.getMonth()!==m)btn.classList.add("outside");if(key===dateKey(new Date()))btn.classList.add("today");
    btn.innerHTML=`<span class="day-number">${d.getDate()}</span><span class="day-checks" aria-hidden="true"></span>`;
    const dayRecords=records.filter(r=>r.date===key);const checks=btn.querySelector(".day-checks");
    dayRecords.slice(0,3).forEach(r=>{const s=document.createElement("i");s.className=`day-check ${r.company}`;s.textContent="✓";checks.appendChild(s)});
    btn.addEventListener("click",()=>{openAddModal(key)});grid.appendChild(btn);
  }
}

function renderSummary(){
  const list=monthRecords();
  const sum=(company=null)=>list.filter(r=>!company||r.company===company).reduce((a,r)=>a+Number(r.actualPay||0),0);
  const total=sum();const workedDays=new Set(list.map(r=>r.date)).size;
  document.getElementById("total-days").textContent=`${list.length}건`;
  document.getElementById("worked-days").textContent=`${workedDays}일`;
  document.getElementById("net-total").textContent=money(total);
  const ratio=document.getElementById("ratio-list");ratio.innerHTML="";
  ["coupang","kurly","other"].forEach(c=>{const val=sum(c);const pct=total?val/total*100:0;const row=document.createElement("div");row.className="ratio-item";row.innerHTML=`<div class="ratio-label"><span>${companyName(c)}</span><small>${money(val)} · ${pct.toFixed(1)}%</small></div><div class="ratio-track"><div class="ratio-fill ${c}" style="width:${pct}%"></div></div>`;ratio.appendChild(row)});
  renderGoal(viewDate.getFullYear(),viewDate.getMonth());
  const latest=list.find(r=>r.memo);document.getElementById("today-note").textContent=latest?`${latest.date.slice(5).replace("-",".")} · ${latest.memo}`:"근무 메모는 일정 목록에서 바로 보여요 :)";
}

function renderGoal(y,m){
  const box=document.getElementById("goal-status");const targetStart=new Date(2026,8,1);const thisMonth=new Date(y,m,1);
  if(thisMonth<targetStart){box.innerHTML=`<strong>2026년 9월부터 적용</strong><br>이번 달은 목표 달성률을 계산하지 않아요. 실입금액은 세후 기록으로만 보관합니다.`;return}
  box.innerHTML=`월 목표는 <strong>${money(GROSS_TARGET)} (세전)</strong>이에요.<br>현재 화면의 실입금액은 세후라서 목표 달성률로 환산하지 않습니다.<br>급여명세서 등 세전 증빙액을 확인할 수 있게 되면 별도로 연결할 예정이에요.`;
}

function renderList(){
  const list=monthRecords(),box=document.getElementById("record-list");document.getElementById("list-count").textContent=`${list.length}건`;box.innerHTML="";
  if(!list.length){box.innerHTML='<div class="empty-list">이번 달에 등록된 근무가 없어요.<br>오른쪽 위 ‘근무 추가’로 첫 기록을 남겨보세요.</div>';return}
  list.forEach(r=>{const b=document.createElement("button");b.type="button";b.className="record-row";const memo=r.memo||"—";b.innerHTML=`<span>${r.date.slice(5).replace("-",".")}</span><span class="company-badge ${r.company}">${companyName(r.company)}</span><span>${escapeHtml(r.shift)}</span><span>${money(r.actualPay)}</span><span class="memo-preview" title="${escapeHtml(memo)}">${escapeHtml(memo)}</span><span class="row-manage">✎ · ×</span>`;b.addEventListener("click",()=>editRecord(r.id));box.appendChild(b)});
}
function renderAll(){renderCalendar();renderSummary();renderList()}

function resetForm(date=dateKey(new Date())){document.getElementById("work-form").reset();document.getElementById("record-id").value="";document.getElementById("work-date").value=date;document.getElementById("form-title").textContent="근무 일정 추가";document.getElementById("delete-record").hidden=true}
function openModal(){modal.hidden=false;document.body.classList.add("modal-open");setTimeout(()=>document.getElementById("actual-pay").focus(),0)}
function closeModal(){modal.hidden=true;document.body.classList.remove("modal-open")}
function openAddModal(date=dateKey(new Date())){resetForm(date);openModal()}
function editRecord(id){const r=records.find(x=>x.id===id);if(!r)return;document.getElementById("record-id").value=r.id;document.getElementById("work-date").value=r.date;document.getElementById("company").value=r.company;document.getElementById("shift").value=r.shift;document.getElementById("actual-pay").value=r.actualPay;document.getElementById("work-memo").value=r.memo||"";document.getElementById("form-title").textContent="근무 일정 수정";document.getElementById("delete-record").hidden=false;openModal()}

document.getElementById("work-form").addEventListener("submit",e=>{e.preventDefault();const id=document.getElementById("record-id").value;const actualPay=Math.round(Number(document.getElementById("actual-pay").value)||0);const item={id:id||(crypto.randomUUID?crypto.randomUUID():`${Date.now()}-${Math.random()}`),date:document.getElementById("work-date").value,company:document.getElementById("company").value,shift:document.getElementById("shift").value,actualPay,memo:document.getElementById("work-memo").value.trim()};if(!item.date||actualPay<=0)return;records=id?records.map(r=>r.id===id?item:r):[...records,item];const d=new Date(`${item.date}T00:00:00`);viewDate=new Date(d.getFullYear(),d.getMonth(),1);saveRecords();closeModal();renderAll()});
document.getElementById("delete-record").addEventListener("click",()=>{const id=document.getElementById("record-id").value;if(!id||!confirm("이 근무 기록을 삭제할까요?"))return;records=records.filter(r=>r.id!==id);saveRecords();closeModal();renderAll()});
document.getElementById("reset-form").addEventListener("click",()=>resetForm(document.getElementById("work-date").value||dateKey(new Date())));
document.getElementById("add-work").addEventListener("click",()=>openAddModal());
document.querySelectorAll("[data-close-modal]").forEach(el=>el.addEventListener("click",closeModal));
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!modal.hidden)closeModal()});
document.getElementById("prev-month").addEventListener("click",()=>{viewDate=new Date(viewDate.getFullYear(),viewDate.getMonth()-1,1);renderAll()});
document.getElementById("next-month").addEventListener("click",()=>{viewDate=new Date(viewDate.getFullYear(),viewDate.getMonth()+1,1);renderAll()});
document.getElementById("today-button").addEventListener("click",()=>{const n=new Date();viewDate=new Date(n.getFullYear(),n.getMonth(),1);renderAll()});

function syncCalendar(){let events=loadJson(CALENDAR_KEY).filter(e=>!e.workRecordId);const workEvents=records.map(r=>({id:`work-${r.id}`,workRecordId:r.id,date:r.date,time:"",title:`${companyName(r.company)} ${r.shift} 근무`,memo:`실입금 ${money(r.actualPay)}${r.memo?` · ${r.memo}`:""}`,isDday:false}));localStorage.setItem(CALENDAR_KEY,JSON.stringify([...events,...workEvents]))}

saveRecords();resetForm();renderAll();
