/* Integrate the two national research batches after v2.97. Preserve unverified fields. */
window.mergeNational20261209=function(STORES){
 const batch=window.ORDERMAP_DIFF_20261209||{};
 const rep={added:0,updated:0,held:0,duplicates:0,missingUpdates:[],qaCorrections:0};
 const norm=v=>String(v||'').normalize('NFKC').replace(/[\s　・･]/g,'').toLowerCase();
 const yes=v=>v===true||v==='yes';
 const yesFlow=(x,k)=>yes(x[k])||(x.flows||[]).some(f=>yes(f[k]));
 const key=x=>[x.pref,x.name,x.address||x.city].map(norm).join('|');
 const ids=new Map(STORES.map(s=>[s.id,s]));
 const keys=new Map(STORES.map(s=>[key(s),s]));
 const urls=x=>(x.sources||[]).map(z=>typeof z==='string'?z:z.url).filter(Boolean);
 function mapped(x,hold,date){
  const f=(x.flows||[])[0]||{};
  const cls=x.orderClass||f.orderClass||'unknown';
  const kind={mobile:'smartphone',ticket:'ticket',staff:'staff',tablet:'touch',terminal:'terminal'}[cls]||'unknown';
  const label=x.orderLabel||f.orderLabel||f.note||'注文方法未確認';
  const phone=yesFlow(x,'ownSmartphoneOrder');
  const phonePay=yesFlow(x,'smartphonePayment');
  const phoneCash=yesFlow(x,'phoneOrderThenOnsiteCash');
  const friend=yesFlow(x,'lineFriendRequired');
  const lineApp=yesFlow(x,'lineAppRequired');
  const line=yesFlow(x,'lineUsedForOrder');
  const ticketCashless=yesFlow(x,'cashlessTicketMachine');
  const cashOnly=x.cashRequired==='yes'&&!phonePay&&!ticketCashless&&!(x.flows||[]).some(f=>f.cashRequired==='no'||f.cashAccepted==='no');
  const noCash=x.cashAccepted==='no'&&x.cashRequired!=='yes';
  const alternative=x.alternative||f.alternative||'unverified';
  const altYes=alternative==='yes'||/口頭.*(可|対応)|券売機でスマホ不要|店員.*注文/.test(alternative);
  const strongPhone=phone&&alternative==='no';
  const rs=urls(x);
  const notes=[...(x.notes||[]),...(x.scopeExceptions||[]),...(x.flows||[]).map(y=>(y.scope||'店内')+'：'+(y.orderLabel||y.note||'注文経路詳細')).filter(Boolean)];
  if(x.routeCoverage)notes.push('適用範囲：'+x.routeCoverage);
  if(x.cashlessTicketMachine==='unverified')notes.push('券売機のキャッシュレス対応は未確認');
  return {id:x.id,pref:x.pref,city:x.city,name:x.name,address:x.address||'',chain:'全国追加調査',
   orderType:kind,orderClass:kind,orderClassLabel:({smartphone:'📱 自分のスマホ／QR',ticket:'🎫 券売機・食券',staff:'👤 店員・口頭',touch:'🖥️ 卓上端末',terminal:'🧾 セルフ端末',unknown:'？ 注文経路未確認'})[kind],
   orderLabel:label,flow:[x.primaryScope==='takeout'?'持ち帰り':'店内利用',label],verified:date,
   sourceKind:hold?'調査保留':x.status==='confirmed'?'公式等で確認':'来店報告等',sourceLabel:rs.length?'根拠資料':'未確認',source:rs[0]||'',source2:rs[1]||'',sourceUrls:rs,
   notes,smartphoneNeed:hold?'hold':strongPhone?'required':!phone?'not-needed':altYes?'fallback':'optional-unknown',
   smartphoneNeedLabel:hold?'⏸ 調査保留':strongPhone?'⚠️ スマホ注文・代替なしの報告':!phone?'🟢 スマホ不要の注文経路':'🔵 スマホ注文あり／代替未確認',
   alternativeCode:hold?'hold':altYes?'yes':alternative==='no'?'no':'unknown',
   alternativeLabel:altYes?'✅ スマホなし代替経路あり':alternative==='no'?'⚠️ 代替なしの報告':'？ スマホなし代替未確認',
   registrationCode:friend?'line-required':lineApp?'line-app':line?'line-order':'unknown',
   registrationLabel:friend?'LINE友だち追加が必要':lineApp?'LINEアプリ要・友だち追加は未確認':line?'LINE利用あり／友だち追加は未確認':x.lineFriendRequired==='no'?'LINE友だち追加不要':'LINE登録条件未確認',
   paymentCode:cashOnly?'cash-only':noCash?'cashless-only':phonePay?'cashless-confirmed':'unknown',
   paymentLabel:cashOnly?'💴 現金必須':noCash?'🚫💴 現金不可':phonePay?'📱 スマホ内決済可':phoneCash?'📱注文後の現金精算可':ticketCashless?'💳 キャッシュレス券売機':'？ 決済方法未確認',
   cashRequired:cashOnly,phoneCashEvidence:phoneCash,walletOnly:!phone||altYes?'yes':'unknown',phoneOnly:phonePay?'yes':cashOnly?'no':'unknown',
   confidenceCode:hold?'hold':x.status==='confirmed'?'confirmed':'likely',confidenceLabel:hold?'⏸ 調査保留':x.status==='confirmed'?'✓ 資料確認':'△ 来店報告等',
   researchOnly:!!hold,researchStatus:hold?'調査保留':x.status==='confirmed'?'資料確認':'要照合',originalOrderResearch:x,sourcePref:x.pref};
 }
 function insert(x,hold,date){
  if(!x||!x.id||!x.pref||!x.name)return;
  const duplicate=ids.get(x.id)||keys.get(key(x));
  if(duplicate){rep.duplicates++;return}
  const entry=mapped(x,hold,date);STORES.push(entry);ids.set(entry.id,entry);keys.set(key(entry),entry);if(hold)rep.held++;else rep.added++;
 }
 for(const k of ['001','002']){
  const b=batch[k];if(!b)continue;
  for(const x of b.addCandidates||[])insert(x,false,b.date);
  for(const x of b.updateCandidates||[]){
   const dest=ids.get(x.baselineId||x.id)||keys.get(key(x));
   if(!dest){rep.missingUpdates.push(x.id);continue}
   const before={...dest};
   const f=(x.flows||[])[0]||{};
   const prior=dest.originalOrderResearch||{};
   const merged={...prior,...x,orderClass:x.orderClass||f.orderClass||prior.orderClass,
    orderLabel:x.orderLabel||f.orderLabel||f.note||prior.orderLabel||dest.orderLabel,
    ownSmartphoneOrder:x.ownSmartphoneOrder||f.ownSmartphoneOrder||prior.ownSmartphoneOrder,
    smartphonePayment:x.smartphonePayment||f.smartphonePayment||prior.smartphonePayment,
    lineUsedForOrder:x.lineUsedForOrder||f.lineUsedForOrder||prior.lineUsedForOrder,
    lineAppRequired:x.lineAppRequired||f.lineAppRequired||prior.lineAppRequired,
    lineFriendRequired:x.lineFriendRequired||f.lineFriendRequired||prior.lineFriendRequired,
    alternative:x.alternative||f.alternative||prior.alternative,
    phoneOrderThenOnsiteCash:x.phoneOrderThenOnsiteCash||f.phoneOrderThenOnsiteCash||prior.phoneOrderThenOnsiteCash,
    flows:x.flows||prior.flows};
   const next=mapped(merged,false,b.date);
   Object.assign(dest,next,{id:before.id,notes:[...new Set([...(before.notes||[]),...(next.notes||[])])],source:next.source||before.source});
   if(x.mapPatch)Object.assign(dest,x.mapPatch);
   ids.set(dest.id,dest);keys.set(key(dest),dest);rep.updated++;
  }
  for(const x of b.holdCandidates||[])if(x.id&&x.name&&x.pref)insert(x,true,b.date);
 }
 return rep;
};