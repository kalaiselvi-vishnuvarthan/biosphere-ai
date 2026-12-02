import { DynamoDBClient, ListTablesCommand, DescribeTableCommand, CreateTableCommand } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, PutCommand, UpdateCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import dotenv from 'dotenv';
dotenv.config();

const region = process.env.AWS_REGION || 'us-east-1';
const accessKeyId = process.env.AWS_ACCESS_KEY_ID || '';
const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY || '';

export const TABLE_USERS = process.env.DYNAMODB_TABLE_USERS || 'BioSphere_Users';
export const TABLE_PROGRESS = process.env.DYNAMODB_TABLE_PROGRESS || 'BioSphere_UserProgress';
export const TABLE_QUIZ = process.env.DYNAMODB_TABLE_QUIZ_ATTEMPTS || 'BioSphere_QuizAttempts';

// Low-level AWS SDK client
export const rawClient = new DynamoDBClient({
  region,
  credentials: {
    accessKeyId,
    secretAccessKey,
  },
});

// Document client for easy JSON unmarshalling
export const docClient = DynamoDBDocumentClient.from(rawClient);

/**
 * Perform a live check on DynamoDB in us-east-1 and return comprehensive diagnostics.
 */
export async function checkDynamoConnection() {
  if (!accessKeyId || !secretAccessKey) {
    return {
      connected: false,
      region,
      tables: { usersTable: TABLE_USERS, progressTable: TABLE_PROGRESS, quizTable: TABLE_QUIZ },
      error: 'AWS credentials not configured in server environment (.env).',
      errorCode: 'MISSING_CREDENTIALS',
      remediation: 'Provide AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY in server-side .env file.',
    };
  }

  try {
    const listRes = await rawClient.send(new ListTablesCommand({}));
    return {
      connected: true,
      region,
      tables: { usersTable: TABLE_USERS, progressTable: TABLE_PROGRESS, quizTable: TABLE_QUIZ },
      existingTablesInRegion: listRes.TableNames || [],
      message: `Successfully connected to AWS DynamoDB in ${region}.`,
    };
  } catch (err) {
    const errMsg = err.message || '';
    const isScp = errMsg.includes('service control policy') || errMsg.includes('explicit deny');
    const isAccessDenied = err.name === 'AccessDeniedException';

    return {
      connected: false,
      region,
      tables: { usersTable: TABLE_USERS, progressTable: TABLE_PROGRESS, quizTable: TABLE_QUIZ },
      error: err.message,
      errorCode: err.name || 'DynamoDBError',
      scpDenial: isScp,
      accountArn: 'arn:aws:iam::388371826642:user/antigravityadmin',
      remediation: isScp
        ? 'AWS Organization SCP (policy: arn:aws:organizations::392038041738:policy/o-5w4vt99lt5/service_control_policy/p-652b6tph) has an explicit deny on DynamoDB actions. The AWS Organization admin must permit dynamodb:* for account 388371826642.'
        : isAccessDenied
        ? 'IAM user needs dynamodb permissions (ListTables, DescribeTable, PutItem, GetItem).'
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
