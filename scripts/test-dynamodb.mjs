import { DynamoDBClient, ListTablesCommand, DescribeTableCommand } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand, GetCommand, DeleteCommand } from '@aws-sdk/lib-dynamodb';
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

const rawClient = new DynamoDBClient(clientConfig);
const docClient = DynamoDBDocumentClient.from(rawClient);

const tables = [
  process.env.DYNAMODB_TABLE_USERS || 'BioSphere_Users',
  process.env.DYNAMODB_TABLE_IDENTITIES || 'BioSphere_IdentityMappings',
  process.env.DYNAMODB_TABLE_VERIFICATIONS || 'BioSphere_VerificationCodes',
  process.env.DYNAMODB_TABLE_SESSIONS || 'BioSphere_Sessions',
];

async function run() {
  console.log('======================================================');
  console.log(`BioSphere AI — Real AWS DynamoDB Read/Write Test`);
  console.log(`Region: ${region}`);
  console.log(`Access Key: ${process.env.AWS_ACCESS_KEY_ID ? `${process.env.AWS_ACCESS_KEY_ID.substring(0, 8)}...` : 'Using AWS Credential Provider Chain'}`);
  console.log('======================================================\n');

  try {
    console.log('[1/3] Testing AWS Connection & Table Discovery (ListTables)...');
    const listRes = await rawClient.send(new ListTablesCommand({}));
    const existing = listRes.TableNames || [];
    console.log(`>> SUCCESS: Connected to AWS DynamoDB in ${region}.`);
    console.log(`>> Existing Tables in account:`, existing);

    console.log('\n[2/3] Checking Required Authentication Tables...');
    for (const table of tables) {
      if (existing.includes(table)) {
        console.log(`   ✓ Found table: ${table}`);
      } else {
        console.warn(`   ! Missing table: ${table} (Run node scripts/setup-dynamodb.mjs)`);
      }
    }

    console.log('\n[3/3] Executing Real Read/Write/Delete Test on DynamoDB...');
    const testKey = `__test_${Date.now()}__`;
    const targetTable = tables[2]; // BioSphere_VerificationCodes

    await docClient.send(
      new PutCommand({
        TableName: targetTable,
        Item: {
          identifier: testKey,
          testPayload: 'real_dynamodb_read_write_verification',
          timestamp: new Date().toISOString(),
        },
      })
    );
    console.log(`>> SUCCESS: PutItem wrote test record "${testKey}" to ${targetTable}.`);

    const readRes = await docClient.send(
      new GetCommand({
        TableName: targetTable,
        Key: { identifier: testKey },
      })
    );

    if (readRes.Item && readRes.Item.testPayload === 'real_dynamodb_read_write_verification') {
      console.log(`>> SUCCESS: GetItem successfully verified test record from ${targetTable}.`);
    } else {
      throw new Error('Read test verification failed: item did not match expected payload.');
    }

    await docClient.send(
      new DeleteCommand({
        TableName: targetTable,
        Key: { identifier: testKey },
      })
    );
    console.log(`>> SUCCESS: DeleteItem cleaned up test record from ${targetTable}.`);

    console.log('\n>> DynamoDB Read/Write Validation: 100% PASSED');
  } catch (err) {
    console.error('\n>> DynamoDB Read/Write Validation: FAILED');
    console.error(`   Error Name: ${err.name}`);
    console.error(`   Message: ${err.message}`);

    const isScp = err.message?.includes('service control policy') || err.message?.includes('explicit deny');
    if (isScp) {
      console.error('\n--- ROOT CAUSE DIAGNOSIS ---');
      console.error('An AWS Organization Service Control Policy (SCP) explicitly denies DynamoDB actions on this AWS account.');
      console.error('Resolution Steps:');
      console.error('1. Log in to AWS Organizations management console.');
      console.error('2. Locate the SCP policy denying DynamoDB (or attach an allow policy).');
      console.error('3. Permit dynamodb:* on resource arn:aws:dynamodb:us-east-1:*:table/*.');
    } else if (err.name === 'ResourceNotFoundException') {
      console.error('\n--- ROOT CAUSE DIAGNOSIS ---');
      console.error('The table does not exist in this region yet. Run `node scripts/setup-dynamodb.mjs` to create the tables.');
    }
    process.exit(1);
  }
}

run();
