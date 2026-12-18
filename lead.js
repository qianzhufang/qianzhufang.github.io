/* 收件表單：送到 /api/leads。只有後端回傳收件編號才顯示成功；失敗時保留輸入，
   相同內容重試會沿用同一個識別碼，不會重複建立。 */
const form=document.getElementById('lead-form'),status=document.getElementById('lead-status'),submit=document.getElementById('lead-submit');
const CONSENT_VERSION='2026-11-22-v2';
// 靜態主機（GitHub Pages）版：表單上的 data-endpoint 是 Google Apps Script 收件網址；沒有設定時走同站 /api/leads。
// 跨站送出用 text/plain、不帶自訂標頭，避免瀏覽器預檢被 Apps Script 擋下。
const ENDPOINT=(form.dataset&&form.dataset.endpoint)||'';
const STATIC_OFF=!ENDPOINT&&!!(form.dataset&&form.dataset.static);
const field=n=>form.elements.namedItem(n);
const val=n=>{const f=field(n);return f&&typeof f.value==='string'?f.value.trim():''};
let pending=null,busy=false;
// 送出成功後，提供一鍵把洽詢摘要帶進 LINE 官方帳號聊天室（由訪客自己按傳送；不含聯絡方式）
const LINE_OA_ID='@165qpyzy',lineBox=document.getElementById('lead-line-box'),lineLink=document.getElementById('lead-line');
function lineText(p,receipt){const cut=(s,n)=>s.length>n?s.slice(0,n)+'…':s;return ['謙築坊您好，我剛在官網送出洽詢：',['稱呼',p.name],['需求',p.projectType],['位置',p.stage],['面積',p.area],['型號',p.product],['現況',cut(p.message,300)],['收件編號',receipt]].map(r=>typeof r==='string'?r:r[1]?'・'+r[0]+'：'+r[1]:'').filter(Boolean).join('\n')}
function offerLine(p,receipt){if(!lineBox||!lineLink)return;lineLink.href='https://line.me/R/oaMessage/'+encodeURIComponent(LINE_OA_ID)+'/?'+encodeURIComponent(lineText(p,receipt));lineBox.hidden=false}
function announce(text,error=false){status.textContent=text;status.classList.toggle('is-error',error);status.focus({preventScroll:true});}
const MODES={
 phone:{type:'text',inputMode:'tel',autocomplete:'tel',placeholder:'方便聯繫的電話號碼',label:'電話號碼'},
 line:{type:'text',inputMode:'text',autocomplete:'off',placeholder:'例如 your_line_id',label:'LINE ID'},
 email:{type:'email',inputMode:'email',autocomplete:'email',placeholder:'name@example.com',label:'電子郵件'},
 instagram:{type:'text',inputMode:'text',autocomplete:'off',placeholder:'例如 @your_account',label:'Instagram 帳號'}
};
function contactMode(){const m=MODES[field('contactType').value]||MODES.phone,v=field('contactValue');v.type=m.type;v.inputMode=m.inputMode;v.autocomplete=m.autocomplete;v.placeholder=m.placeholder;const label=document.getElementById('contact-value-label');if(label)label.textContent=m.label;}
field('contactType').addEventListener('change',contactMode);
form.addEventListener('input',e=>{if(e.target.matches('input,select,textarea'))e.target.removeAttribute('aria-invalid')});
form.addEventListener('submit',async e=>{e.preventDefault();if(busy)return;if(STATIC_OFF){announce('線上收件準備中，請先改用下方的 LINE 聯絡。',true);return;}const invalid=[...form.elements].find(x=>x.willValidate&&!x.validity.valid);if(invalid){invalid.setAttribute('aria-invalid','true');announce(invalid.name==='consent'?'請先閱讀並同意資料使用說明。':'請補齊必填欄位，並確認聯絡資料格式。',true);invalid.focus();invalid.reportValidity();return;}
 const payload={name:val('name'),contactMethod:field('contactType').value,contact:val('contactValue'),projectType:field('projectType').value,product:val('product'),area:val('area'),stage:[val('space'),val('city')].filter(Boolean).join('｜'),message:val('details'),website:field('website').value,consent:field('consent').checked,consentVersion:CONSENT_VERSION};
 const fingerprint=JSON.stringify(payload);if(!pending||pending.fingerprint!==fingerprint)pending={fingerprint,key:crypto.randomUUID()};busy=true;for(const el of form.elements)el.disabled=true;form.setAttribute('aria-busy','true');if(lineBox)lineBox.hidden=true;status.textContent='正在儲存洽詢，請稍候…';status.classList.remove('is-error');
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);
 try{const response=await fetch(ENDPOINT||'/api/leads',{method:'POST',headers:ENDPOINT?{'Content-Type':'text/plain;charset=utf-8'}:{'Content-Type':'application/json','Idempotency-Key':pending.key},body:JSON.stringify({...payload,id:pending.key}),signal:controller.signal});let data;try{data=await response.json()}catch{throw new Error('暫時無法確認收件狀態。請保留原內容再試一次；相同內容重試不會重複建立。')}
 if(!response.ok){throw new Error(response.status===429?'短時間送出較多次，請稍後再試。':data.error||'未確認儲存成功，請稍後以相同內容重試。')}
 const receipt=data.receipt;if(!receipt)throw new Error('未取得收件編號，請保留原內容再試一次。');announce('已收到洽詢。收件編號：'+receipt+'\n負責人查看後會與你聯絡；這不代表已確認報價或排程。');offerLine(payload,receipt);form.reset();contactMode();pending=null;
 }catch(error){announce(error.name==='AbortError'?'連線逾時，暫時無法確認是否已收件。請保留原內容重試，相同內容不會重複建立。':error instanceof TypeError?'目前連不上收件服務，資料尚未送出。請稍後再試，或改用 LINE 聯絡。':error.message,true)}finally{clearTimeout(timer);busy=false;for(const el of form.elements)el.disabled=false;form.removeAttribute('aria-busy')}
});

submit.disabled=false;
