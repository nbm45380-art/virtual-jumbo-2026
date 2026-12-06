/* External research integration v2.97 — 2026-12-06.
   Original evidence data is preserved in the separately loaded source scripts.
   Unknown information must never be coerced into "no". */
window.mergeNationwideV297=function(STORES){
  const report={loaded:false,sourceAdds:0,sourceHolds:0,added:0,held:0,duplicates:0,errors:[]};
  let bulk;
  try{
    bulk=JSON.parse(window.__ORDERMAP_19RAW||'');
    if(!Array.isArray(bulk.addCandidates)||bulk.addCandidates.length!==1719) throw Error('19-prefecture candidate count mismatch');
    if(!Array.isArray(bulk.holdCandidates)||bulk.holdCandidates.length!==103) throw Error('19-prefecture hold count mismatch');
    if(!window.ORDERMAP_TOKYO_V297 || window.ORDERMAP_TOKYO_V297.addCandidates.length!==231) throw Error('Tokyo candidate count mismatch');
  }catch(e){report.errors.push(String(e));console.error('Research data not integrated:',e);return report}
  report.loaded=true;
  const tokyo=window.ORDERMAP_TOKYO_V297;
  const adds=[...bulk.addCandidates,...tokyo.addCandidates];
  const holds=[...bulk.holdCandidates,...tokyo.holdCandidates];
  report.sourceAdds=adds.length;report.sourceHolds=holds.length;
  const norm=s=>String(s||'').normalize('NFKC').replace(/[\s　・･]/g,'').toLowerCase();
  const seenIds=new Set(STORES.map(s=>s.id).filter(Boolean));
  const seenNames=new Set(STORES.map(s=>[norm(s.pref),norm(s.city),norm(s.name)].join('|')));
  const yes=v=>v===true||v==='yes';
  const unknown=v=>v===undefined||v===null||v===''||v==='unverified';
  const value=(s,d)=>unknown(s)?d:s;
  const alt=(x,hold)=>{
    if(hold)return ['hold','⏸ 調査保留'];
    if(yes(x.alternative)||/口頭.*(可|対応|可能)|券売機.*スマホなし|手書き.*注文/.test(String(x.alternative||'')))return ['yes','✅ スマホ以外の注文経路あり（範囲は詳細を確認）'];
    if(x.alternative==='no')return ['no','代替なしの報告'];
    return ['unknown','？ スマホなし代替は未確認'];
  };
  const map=(x,hold)=>{
    const tok=typeof x.order==='string';
    const order=tok?x.order:String(x.orderLabel||'注文方法未確認');
    const lower=order+' '+String(x.orderClass||'');
    let kind=tok?(
      /QR|スマホ|モバイル|LINE/.test(lower)?'smartphone':
      /券売機|食券/.test(lower)?'ticket':
      /店員|口頭/.test(lower)?'staff':'unknown'
    ):({mobile:'smartphone',ticket:'ticket',staff:'staff',tablet:'touch',terminal:'terminal'}[x.orderClass]||'unknown');
    let cashOnly=tok?/現金のみ|現金不可ではない.*現金/.test(String(x.payment||'')):
      (x.cashRequired==='yes' && x.cashlessTicketMachine!=='yes' && x.smartphonePayment!=='yes' && !(x.flows||[]).some(f=>f.smartphonePayment==='yes'||f.cashlessTicketMachine==='yes'));
    if(tok&&/現金不可/.test(String(x.payment||'')))cashOnly=false;
    const cashlessOnly=tok?/現金不可|完全キャッシュレス/.test(String(x.payment||'')):
      (x.cashAccepted==='no' && !yes(x.phoneOrderThenOnsiteCash) && !(x.flows||[]).some(f=>f.cashAccepted==='yes'));
    const phoneCash=tok?
      /スマホ.*現金|QR.*現金|スマホ注文後.*現金/.test(order+' '+String(x.payment||'')):
      (yes(x.phoneCashEvidence)||yes(x.phoneOrderThenOnsiteCash));
    const phone=tok?(/QR|スマホ|モバイル|LINE/.test(order)):
      yes(x.ownSmartphoneOrder);
    const fullyMobile=tok?(/オンライン決済|スマホ完結/.test(order+' '+String(x.payment||''))):
      (phone&&yes(x.smartphonePayment));
    const [alternativeCode,alternativeLabel]=alt(x,hold);
    const friend=yes(x.lineFriendRequired);
    const line=friend||yes(x.lineUsedForOrder)||(/LINE.*注文/.test(order));
    const researchOnly=!!hold;
    const paymentLabel=tok?(x.payment||'決済未確認'):
      (cashOnly?'💴 現金必須の報告':cashlessOnly?'💳 現金不可の注文経路あり':fullyMobile?'📱 スマホ内で支払い可能':phoneCash?'📱 注文後に店頭現金精算可':'？ 支払方法未確認');
    const sourceUrls=(x.sources||[]).map(y=>typeof y==='string'?y:y?.url).filter(Boolean);
    const notes=[...(Array.isArray(x.notes)?x.notes:[])];
    if(tok){if(x.alternative)notes.push('スマホなし代替：'+x.alternative);if(x.payment)notes.push('会計：'+x.payment)}
    else{
      if(Array.isArray(x.flows)&&x.flows.length>1)notes.push('注文経路別情報：'+x.flows.map(f=>[f.scope,f.orderLabel].filter(Boolean).join('／')).join(' ｜ '));
      if(x.alternative && x.alternative!=='unverified')notes.push('代替注文：'+x.alternative);
    }
    if(x.reason)notes.push('保留理由：'+x.reason);
    const registered=friend?'line-required':line?'line-order':(!unknown(x.lineFriendRequired)&&x.lineFriendRequired==='no'?'none':'unknown');
    const smartphoneNeed=hold?'hold':(!phone?'not-needed':alternativeCode==='yes'?'fallback':'optional-unknown');
    return {
      id:x.id,pref:x.pref||'',city:x.city||'',name:x.name||'',address:x.address||'住所未照合',chain:'追加調査・'+(tok?'東京':'全国'),
      orderType:kind,orderClass:kind,orderClassLabel:({smartphone:'📱 自分のスマホ／QR',staff:'👤 店員・口頭',ticket:'🎫 券売機・食券',touch:'🖥️ 卓上端末',terminal:'🧾 セルフ端末',unknown:'？ 注文経路未確認'})[kind],
      orderLabel:order,flow:[x.primaryScope==='takeout'||x.scope==='takeout'?'持ち帰り':'店内利用',order],
      verified:'2026-12-06',sourceKind:hold?'調査保留':(x.status==='confirmed'?'公式等で確認':'公開情報・利用報告'),
      sourceLabel:'元資料を参照',source:sourceUrls[0]||'',source2:sourceUrls[1]||'',
      sourceUrls,sourceFlows:x.flows||[],notes,phoneNote:tok?(x.alternative||''):'',
      smartphoneNeed,smartphoneNeedLabel:hold?'⏸ 調査保留':!phone?'🟢 スマホ注文は確認されず':alternativeCode==='yes'?'🟢 スマホなしの別経路あり':'🔵 スマホ注文あり／代替未確認',
      alternativeCode,alternativeLabel,registrationCode:registered,
      registrationLabel:friend?'LINE友だち追加が必要な注文経路':line?'LINE注文の報告あり／友だち追加必須は未確定':'LINE登録要否未確認／または不要',
      paymentCode:cashOnly?'cash-only':cashlessOnly?'cashless-only':fullyMobile?'cashless-confirmed':'unknown',paymentLabel,
      cashRequired:cashOnly,phoneCashEvidence:phoneCash&&kind==='smartphone',
      walletOnly:!phone||alternativeCode==='yes'?'yes':'unknown',
      phoneOnly:cashOnly?'no':fullyMobile?'yes':'unknown',
      confidenceCode:hold?'hold':x.status==='confirmed'?'confirmed':'likely',
      confidenceLabel:hold?'⏸ 保留':x.status==='confirmed'?'✓ 資料確認':'△ 利用報告・要照合',
      researchOnly,researchStatus:hold?'調査保留':(x.status==='confirmed'?'資料確認':'未確定項目あり'),
      originalOrderResearch:x,sourcePref:x.pref
    };
  };
  for(const [collection,hold] of [[adds,false],[holds,true]])for(const x of collection){
    if(!x || !x.name || !x.pref)continue;
    const key=[norm(x.pref),norm(x.city),norm(x.name)].join('|');
    if(seenIds.has(x.id)||(!hold&&seenNames.has(key))){report.duplicates++;continue}
    if(!hold)seenNames.add(key);
    seenIds.add(x.id);
    STORES.push(map(x,hold));if(hold)report.held++;else report.added++;
  }
  delete window.__ORDERMAP_19RAW;
  return report;
};
