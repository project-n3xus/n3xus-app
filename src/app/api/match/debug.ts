import { Spanner } from '@google-cloud/spanner';
import * as dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: '.env.local' });

async function debug() {
  console.log("Starting Spanner debug script...");
  console.log("PROJECT_ID:", process.env.GCP_PROJECT_ID);
  
  try {
    const spanner = new Spanner({ projectId: process.env.GCP_PROJECT_ID });
    console.log("Spanner client created successfully.");
    
    const instance = spanner.instance(process.env.SPANNER_INSTANCE_ID || 'n3xus-instance');
    console.log("Instance object created.");
    
    const database = instance.database(process.env.SPANNER_DATABASE_ID || 'n3xus_db');
    console.log("Database object created.");
    
    console.log("Attempting a simple query...");
    const [rows] = await database.run('SELECT 1');
    console.log("Query successful:", rows);
    
  } catch (error) {
    console.error("DEBUG ERROR:", error);
  }
}

debug();
