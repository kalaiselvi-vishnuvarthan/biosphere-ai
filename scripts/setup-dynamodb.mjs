import { DynamoDBClient, ListTablesCommand, CreateTableCommand } from '@aws-sdk/client-dynamodb';
import dotenv from 'dotenv';
import { cleanEnvValue, getSafeAwsCredentials } from '../server/envConfig.mjs';
dotenv.config();

const region = cleanEnvValue(process.env.AWS_REGION) || 'us-east-1';
const awsCredState = getSafeAwsCredentials();

const clientConfig = { region };
if (awsCredState.configured && awsCredState.credentials) {
  clientConfig.credentials = awsCredState.credentials;
}

const client = new DynamoDBClient(clientConfig);

const withChatTables = process.argv.includes('--with-chat');

const requiredTables = [
  {
    TableName: cleanEnvValue(process.env.DYNAMODB_TABLE_USERS) || 'BioSphere_Users',
    KeySchema: [{ AttributeName: 'userId', KeyType: 'HASH' }],
    AttributeDefinitions: [{ AttributeName: 'userId', AttributeType: 'S' }],
    BillingMode: 'PAY_PER_REQUEST',
  },
  {
    TableName: cleanEnvValue(process.env.DYNAMODB_TABLE_IDENTITIES) || 'BioSphere_IdentityMappings',
    KeySchema: [{ AttributeName: 'identityKey', KeyType: 'HASH' }],
    AttributeDefinitions: [{ AttributeName: 'identityKey', AttributeType: 'S' }],
    BillingMode: 'PAY_PER_REQUEST',
  },
  {
    TableName: cleanEnvValue(process.env.DYNAMODB_TABLE_VERIFICATIONS) || 'BioSphere_VerificationCodes',
    KeySchema: [{ AttributeName: 'identifier', KeyType: 'HASH' }],
    AttributeDefinitions: [{ AttributeName: 'identifier', AttributeType: 'S' }],
    BillingMode: 'PAY_PER_REQUEST',
  },
  {
    TableName: cleanEnvValue(process.env.DYNAMODB_TABLE_SESSIONS) || 'BioSphere_Sessions',
    KeySchema: [{ AttributeName: 'sessionId', KeyType: 'HASH' }],
    AttributeDefinitions: [{ AttributeName: 'sessionId', AttributeType: 'S' }],
    BillingMode: 'PAY_PER_REQUEST',
  },
  ...(withChatTables
    ? [
        {
          TableName: cleanEnvValue(process.env.DYNAMODB_TABLE_CHAT_CONVERSATIONS) || 'BioSphere_ChatConversations',
          KeySchema: [
            { AttributeName: 'userId', KeyType: 'HASH' },
            { AttributeName: 'conversationId', KeyType: 'RANGE' },
          ],
          AttributeDefinitions: [
            { AttributeName: 'userId', AttributeType: 'S' },
            { AttributeName: 'conversationId', AttributeType: 'S' },
          ],
          BillingMode: 'PAY_PER_REQUEST',
        },
        {
          TableName: cleanEnvValue(process.env.DYNAMODB_TABLE_CHAT_MESSAGES) || 'BioSphere_ChatMessages',
          KeySchema: [
            { AttributeName: 'conversationId', KeyType: 'HASH' },
            { AttributeName: 'sortKey', KeyType: 'RANGE' },
          ],
          AttributeDefinitions: [
            { AttributeName: 'conversationId', AttributeType: 'S' },
            { AttributeName: 'sortKey', AttributeType: 'S' },
          ],
          BillingMode: 'PAY_PER_REQUEST',
        },
        {
          TableName: cleanEnvValue(process.env.DYNAMODB_TABLE_CHAT_FEEDBACK) || 'BioSphere_ChatFeedback',
          KeySchema: [
            { AttributeName: 'userId', KeyType: 'HASH' },
            { AttributeName: 'feedbackId', KeyType: 'RANGE' },
          ],
          AttributeDefinitions: [
            { AttributeName: 'userId', AttributeType: 'S' },
            { AttributeName: 'feedbackId', AttributeType: 'S' },
          ],
          BillingMode: 'PAY_PER_REQUEST',
        },
        {
          TableName: cleanEnvValue(process.env.DYNAMODB_TABLE_USAGE_EVENTS) || 'BioSphere_UsageEvents',
          KeySchema: [
            { AttributeName: 'userId', KeyType: 'HASH' },
            { AttributeName: 'eventId', KeyType: 'RANGE' },
          ],
          AttributeDefinitions: [
            { AttributeName: 'userId', AttributeType: 'S' },
            { AttributeName: 'eventId', AttributeType: 'S' },
          ],
          BillingMode: 'PAY_PER_REQUEST',
        },
      ]
    : []),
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
