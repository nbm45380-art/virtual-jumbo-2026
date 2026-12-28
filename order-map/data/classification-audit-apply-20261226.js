/* Guarded correction engine: no new stores and no unverified guesses.
   Executes only after all existing source merges and overlays. */
window.applyOrderMapClassificationAudits=function(STORES){
  const index=new Map();
  const duplicateIds=[];
  for(const s of STORES){
    if(index.has(s.id)) duplicateIds.push(s.id);
    else index.set(s.id,s);
  }
  const reports=[];
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  for(const [batchName,list] of [['2026-12-25 (001)',window.ORDERMAP_AUDIT_001||[]],['2026-12-26 (002)',window.ORDERMAP_AUDIT_002||[]],['2026-12-26 (003)',window.ORDERMAP_AUDIT_003||[]],['2026-12-27 (004)',window.ORDERMAP_AUDIT_004||[]],['2026-12-28 (005)',window.ORDERMAP_AUDIT_005||[]]]){
    const rep={batch:batchName,requested:list.length,applied:0,missing:[],guardMismatch:[],absentMismatch:[],alreadyApplied:[]};
    for(const p of list){
      if(!p||!p.id||!p.mapPatch||!p.expectedFields)continue;
      const s=index.get(p.id);
      if(!s){rep.missing.push(p.id);continue;}
      const fields=Object.keys(p.expectedFields);
      const expectedOk=fields.every(k=>Object.prototype.hasOwnProperty.call(s,k)&&same(s[k],p.expectedFields[k]));
      const absent=(p.expectedAbsentFields||[]).filter(k=>Object.prototype.hasOwnProperty.call(s,k));
      const notAbsentOrFalse=(p.expectedAbsentOrFalseFields||[]).filter(k=>Object.prototype.hasOwnProperty.call(s,k)&&s[k]!==false);
      if(!expectedOk||absent.length||notAbsentOrFalse.length){
        const nowMatches=Object.entries(p.mapPatch).every(([k,v])=>same(s[k],v));
        if(nowMatches)rep.alreadyApplied.push(p.id);
        else if(absent.length||notAbsentOrFalse.length)rep.absentMismatch.push({id:p.id,fields:[...absent,...notAbsentOrFalse]});
        else rep.guardMismatch.push(p.id);
        continue;
      }
      Object.assign(s,p.mapPatch);
      s.auditSources=p.sources||[];
      s.auditVerified=batchName;
      rep.applied++;
    }
    reports.push(rep);
  }
  return {storeRows:STORES.length,duplicateIds,reports};
};
