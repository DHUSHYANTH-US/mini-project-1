// The bridge sends only parameterized, allowlisted queries to a protected Supabase
// Edge Function, avoiding the database's IPv6-only direct endpoint on Vercel.
export function createBridgePool(url,key) {
  if (!url || !key) throw new Error('Database bridge configuration is missing.');
  return {
    async query(query,params=[]) {
      const response=await fetch(url,{method:'POST',headers:{'content-type':'application/json','x-giftora-key':key},body:JSON.stringify({query,params}),signal:AbortSignal.timeout(15000)});
      let result;try{result=await response.json()}catch{throw new Error('Database bridge did not return JSON.')}
      if (!response.ok) { const error=new Error('Database bridge query failed.');error.code=result.code||`BRIDGE_${response.status}`;throw error; }
      if (!Array.isArray(result.rows)) throw new Error('Database bridge returned an invalid result.');
      return {rows:result.rows};
    },
    async end() {}
  };
}
