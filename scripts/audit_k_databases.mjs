import { getKClient, K_DATABASE_IDS } from '../server/tursoKnowledgeClient.mjs';

async function audit() {
  console.log('=== Current K-1 to K-10 Database Audit ===');
  for (const id of K_DATABASE_IDS) {
    try {
      const client = getKClient(id);
      const tablesRes = await client.execute("SELECT name FROM sqlite_master WHERE type='table';");
      const tables = tablesRes.rows.map(r => r.name).filter(n => !n.startsWith('sqlite_'));
      const counts = [];
      for (const t of tables) {
        const c = await client.execute(`SELECT COUNT(*) as cnt FROM ${t};`);
        counts.push(`${t}: ${c.rows[0].cnt}`);
      }
      console.log(`K-${id}: [${counts.join(', ')}]`);
    } catch (err) {
      console.log(`K-${id}: Error - ${err.message}`);
    }
  }
}

audit();
