import { DynamoDBClient, ListTablesCommand, CreateTableCommand, DescribeTableCommand } from '@aws-sdk/client-dynamodb';
import dotenv from 'dotenv';
dotenv.config();

const region = process.env.AWS_REGION || 'us-east-1';

const clientConfig = { region };
if (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) {
  clientConfig.credentials = {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  };
}

const client = new DynamoDBClient(clientConfig);

const requiredTables = [
  {
    TableName: process.env.DYNAMODB_TABLE_USERS || 'BioSphere_Users',
    KeySchema: [{ AttributeName: 'userId', KeyType: 'HASH' }],
    AttributeDefinitions: [{ AttributeName: 'userId', AttributeType: 'S' }],
    BillingMode: 'PAY_PER_REQUEST',
  },
  {
    TableName: process.env.DYNAMODB_TABLE_IDENTITIES || 'BioSphere_IdentityMappings',
    KeySchema: [{ AttributeName: 'identityKey', KeyType: 'HASH' }],
    AttributeDefinitions: [{ AttributeName: 'identityKey', AttributeType: 'S' }],
    BillingMode: 'PAY_PER_REQUEST',
  },
  {
    TableName: process.env.DYNAMODB_TABLE_VERIFICATIONS || 'BioSphere_VerificationCodes',
    KeySchema: [{ AttributeName: 'identifier', KeyType: 'HASH' }],
    AttributeDefinitions: [{ AttributeName: 'identifier', AttributeType: 'S' }],
    BillingMode: 'PAY_PER_REQUEST',
  },
  {
    TableName: process.env.DYNAMODB_TABLE_SESSIONS || 'BioSphere_Sessions',
    KeySchema: [{ AttributeName: 'sessionId', KeyType: 'HASH' }],
    AttributeDefinitions: [{ AttributeName: 'sessionId', AttributeType: 'S' }],
    BillingMode: 'PAY_PER_REQUEST',
  },
];

async function setup() {
  console.log('========================================================');
  console.log(`BioSphere AI — DynamoDB Setup & Provisioning (${region})`);
  console.log('========================================================\n');

  try {
    console.log('[1/2] Connecting to AWS DynamoDB...');
    const listRes = await client.send(new ListTablesCommand({}));
    const existing = listRes.TableNames || [];
    console.log(`>> Connection successful. Existing tables in region:`, existing);

    console.log('\n[2/2] Checking & Provisioning Required Tables...');
    for (const tableDef of requiredTables) {
      if (existing.includes(tableDef.TableName)) {
        console.log(`   ✓ Table "${tableDef.TableName}" already exists.`);
      } else {
        console.log(`   + Creating table "${tableDef.TableName}"...`);
        try {
          await client.send(new CreateTableCommand(tableDef));
          console.log(`   ✓ Table "${tableDef.TableName}" creation submitted.`);
        } catch (createErr) {
          console.error(`   ✗ Error creating "${tableDef.TableName}":`, createErr.message);
        }
      }
    }

    console.log('\n>> DynamoDB setup script completed.');
  } catch (err) {
    console.error('\n>> DynamoDB Setup Failed:');
    console.error(`   Error: ${err.name} - ${err.message}`);
    if (err.message.includes('service control policy') || err.message.includes('explicit deny')) {
      console.error('\n   Root Cause: AWS Organization Service Control Policy (SCP) explicitly denies DynamoDB on this account.');
      console.error('   Action Required: Organization admin must allow dynamodb:* for account in SCP.');
    }
    process.exit(1);
  }
}

setup();
