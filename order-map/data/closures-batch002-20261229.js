/* Restaurant closure difference batch 002, checked 2026-12-29.
   Applies only to the original Nanmerikawa Zankyo row; the neighboring Botan row is untouched.
   Do not delete historical order/payment records. */
window.applyOrderMapClosures002 = function(STORES){
 const report={batch:"closures-002",requested:1,closed:0,alreadyApplied:0,missing:[],guardMismatch:[],unaffectedNeighbor:"chukasoba-botan-namerikawa"};
 const found=STORES.filter(s=>s.id==="n28d55d4b3765");
 if(found.length!==1){report.missing.push("n28d55d4b3765");return report;}
 const s=found[0];
 if(s.closureStatus==="closed" && s.closureDate==="2026-11-30"){report.alreadyApplied=1;return report;}
 const expected={name:"麺屋 残響",pref:"富山県",city:"滑川市",address:"富山県滑川市上小泉2139",researchOnly:false};
 for(const [k,v] of Object.entries(expected)){
  if(JSON.stringify(s[k])!==JSON.stringify(v)){report.guardMismatch.push({key:k,expected:v,actual:s[k]});}
 }
 if(report.guardMismatch.length)return report;
 s.closureStatus="closed";
 s.businessStatus="closed";
 s.closureDate="2026-11-30";
 s.closureDateMeaning="最終営業日";
 s.closureCheckedAt="2026-12-29";
 s.closureNote="2026年11月30日が最終営業日。閉店告知の日付延長を確認。上小泉2139-3の中華そば牡丹は別区画の別店舗であり、この閉店処理の対象外。";
 s.closureSources=[
  {url:"https://toyama-watch.com/archives/22721",title:"富山ウォッチ：閉店最終日の延長と11月30日告知",checked:"2026-12-29"},
  {url:"https://toyamamikke.com/toyama-chukasoba-botan-reopen/",title:"富山Mikke：12月6日更新で11月30日最終営業を確認。牡丹は別店舗",checked:"2026-12-29"}
 ];
 s.address="富山県滑川市上小泉2139-1";
 s.orderLabel="【閉店前の記録】商品別の札を取って着席→席で現金払い→麺量を口頭指定";
 s.paymentLabel="【閉店前の記録】現金のみ";
 s.researchOnly=true;
 s.researchStatus="閉店確認・履歴保存（2026年11月30日が最終営業日）";
 s.confidenceLabel="閉店確認・注文情報は営業当時の記録";
 s.verified="2026-12-29（閉店資料照合）";
 s.notes=[...(s.notes||[]),"2026年11月30日をもって営業終了。10月末・11月8日の予定から延長。旧営業時の注文・決済情報は履歴としてのみ保存し、現在の利用可能性を示さない。別区画の「中華そば牡丹」は営業記録を維持。"];
 report.closed=1;
 return report;
};