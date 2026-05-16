require('dotenv').config({ path: '.env.local' });
const { Spanner } = require('@google-cloud/spanner');

async function run() {
  const spanner = new Spanner({ projectId: process.env.GCP_PROJECT_ID });
  const instance = spanner.instance(process.env.SPANNER_INSTANCE_ID || 'sandbox');
  const database = instance.database(process.env.SPANNER_DATABASE_ID || 'n3xus_db');

  try {
    const [rows] = await database.run({ sql: "SELECT 1 AS mentor_name" });
    console.log("Raw row:", rows[0]);
    console.log("Direct access:", rows[0].mentor_name);
    console.log("toJSON access:", rows[0].toJSON().mentor_name);
  } catch(e) {
    console.log("Error:", e.message);
  }
}
run();
