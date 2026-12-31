import { DynamoDBClient, ListTablesCommand, CreateTableCommand } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb';
import dotenv from 'dotenv';
import { cleanEnvValue, getSafeAwsCredentials } from './envConfig.mjs';
dotenv.config();

const region = cleanEnvValue(process.env.AWS_REGION) || 'us-east-1';

export const TABLE_USERS = cleanEnvValue(process.env.DYNAMODB_TABLE_USERS) || 'BioSphere_Users';
export const TABLE_PROGRESS = cleanEnvValue(process.env.DYNAMODB_TABLE_PROGRESS) || 'BioSphere_UserProgress';
export const TABLE_QUIZ = cleanEnvValue(process.env.DYNAMODB_TABLE_QUIZ_ATTEMPTS) || 'BioSphere_QuizAttempts';

const awsCredState = getSafeAwsCredentials();
const clientConfig = { region };
if (awsCredState.configured && awsCredState.credentials) {
  clientConfig.credentials = awsCredState.credentials;
}

// Low-level AWS SDK client
export const rawClient = new DynamoDBClient(clientConfig);

// Document client for easy JSON unmarshalling
export const docClient = DynamoDBDocumentClient.from(rawClient, {
  marshallOptions: { removeUndefinedValues: true },
});

/**
 * Perform a live check on DynamoDB in configured region and return safe diagnostics.
 */
export async function checkDynamoConnection() {
  if (!awsCredState.configured) {
    return {
      connected: false,
      region,
      tables: { usersTable: TABLE_USERS, progressTable: TABLE_PROGRESS, quizTable: TABLE_QUIZ },
      error: awsCredState.hasPlaceholder
        ? 'AWS credentials contain placeholder values in server environment.'
        : 'AWS credentials not configured in server environment.',
      errorCode: 'MISSING_CREDENTIALS',
      scpDenial: false,
      remediation: 'Provide valid AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY in server environment variables.',
    };
  }

  try {
    const listRes = await rawClient.send(new ListTablesCommand({}));
    const existing = listRes.TableNames || [];
    const required = [
      TABLE_USERS,
      cleanEnvValue(process.env.DYNAMODB_TABLE_IDENTITIES) || 'BioSphere_IdentityMappings',
      cleanEnvValue(process.env.DYNAMODB_TABLE_VERIFICATIONS) || 'BioSphere_VerificationCodes',
      cleanEnvValue(process.env.DYNAMODB_TABLE_SESSIONS) || 'BioSphere_Sessions',
      TABLE_PROGRESS,
      TABLE_QUIZ,
    ];
    const tablesStatus = {};
    for (const tbl of required) {
      tablesStatus[tbl] = existing.includes(tbl) ? 'EXISTS' : 'MISSING';
    }

    return {
      connected: true,
      region,
      tables: { usersTable: TABLE_USERS, progressTable: TABLE_PROGRESS, quizTable: TABLE_QUIZ },
      tablesStatus,
      existingTablesInRegion: existing,
      scpDenial: false,
      message: `Successfully connected to AWS DynamoDB in ${region}.`,
    };
  } catch (err) {
    const errMsg = err.message || '';
    const isScp = errMsg.includes('service control policy') || errMsg.includes('explicit deny');
    const isAccessDenied = err.name === 'AccessDeniedException';
    const isInvalidCreds =
      err.name === 'UnrecognizedClientException' ||
      err.name === 'InvalidClientTokenId' ||
      err.name === 'ExpiredTokenException' ||
      err.name === 'SignatureDoesNotMatch';

    return {
      connected: false,
      region,
      tables: { usersTable: TABLE_USERS, progressTable: TABLE_PROGRESS, quizTable: TABLE_QUIZ },
      error: err.message,
      errorCode: err.name || 'DynamoDBError',
      scpDenial: isScp,
      remediation: isScp
        ? 'An AWS Organization SCP explicitly denies DynamoDB actions. The AWS Organization admin must permit dynamodb:* for this account.'
        : isInvalidCreds
        ? 'AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY were rejected by AWS (UnrecognizedClientException). Rotate/replace IAM credentials (and add AWS_SESSION_TOKEN if using temporary STS keys).'
        : isAccessDenied
        ? 'IAM user lacks required dynamodb permissions (ListTables, DescribeTable, GetItem, PutItem, UpdateItem, DeleteItem).'
        : 'Check AWS region and network connectivity.',
    };
  }
}

/**
 * Provision required tables if permitted.
 */
export async function ensureTables() {
  const tableDefinitions = [
    {
      TableName: TABLE_USERS,
      KeySchema: [{ AttributeName: 'userId', KeyType: 'HASH' }],
      AttributeDefinitions: [{ AttributeName: 'userId', AttributeType: 'S' }],
      BillingMode: 'PAY_PER_REQUEST',
    },
    {
      TableName: TABLE_PROGRESS,
      KeySchema: [
        { AttributeName: 'userId', KeyType: 'HASH' },
        { AttributeName: 'progressKey', KeyType: 'RANGE' },
      ],
      AttributeDefinitions: [
        { AttributeName: 'userId', AttributeType: 'S' },
        { AttributeName: 'progressKey', AttributeType: 'S' },
      ],
      BillingMode: 'PAY_PER_REQUEST',
    },
    {
      TableName: TABLE_QUIZ,
      KeySchema: [
        { AttributeName: 'userId', KeyType: 'HASH' },
        { AttributeName: 'attemptId', KeyType: 'RANGE' },
      ],
      AttributeDefinitions: [
        { AttributeName: 'userId', AttributeType: 'S' },
        { AttributeName: 'attemptId', AttributeType: 'S' },
      ],
      BillingMode: 'PAY_PER_REQUEST',
    },
  ];

  const results = [];
  for (const def of tableDefinitions) {
    try {
      const res = await rawClient.send(new CreateTableCommand(def));
      results.push({ table: def.TableName, status: 'CREATED', res });
    } catch (err) {
      if (err.name === 'ResourceInUseException') {
        results.push({ table: def.TableName, status: 'ALREADY_EXISTS' });
      } else {
        results.push({ table: def.TableName, status: 'FAILED', error: err.message });
      }
    }
  }
  return results;
}

/**
 * Get user profile from DynamoDB.
 */
export async function getDynamoUserProfile(userId) {
  const result = await docClient.send(
    new GetCommand({
      TableName: TABLE_USERS,
      Key: { userId },
    })
  );
  return result.Item || null;
}

/**
 * Save user profile to DynamoDB.
 */
export async function saveDynamoUserProfile(profile) {
  const item = {
    ...profile,
    updatedAt: new Date().toISOString(),
  };
  await docClient.send(
    new PutCommand({
      TableName: TABLE_USERS,
      Item: item,
    })
  );
  return item;
}

/**
 * Record a quiz attempt in DynamoDB.
 */
export async function recordDynamoQuizAttempt(userId, attempt) {
  const attemptItem = {
    userId,
    attemptId: attempt.id || `${Date.now()}`,
    ...attempt,
    submittedAt: attempt.date || new Date().toISOString(),
  };
  await docClient.send(
    new PutCommand({
      TableName: TABLE_QUIZ,
      Item: attemptItem,
    })
  );
  return attemptItem;
}
