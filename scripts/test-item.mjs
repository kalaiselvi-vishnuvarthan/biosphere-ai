import { DynamoDBClient, PutItemCommand, GetItemCommand } from '@aws-sdk/client-dynamodb';
import dotenv from 'dotenv';
dotenv.config();

const client = new DynamoDBClient({
  region: 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
  },
});

async function testItem() {
  try {
    const res = await client.send(
      new GetItemCommand({
        TableName: 'BioSphere_Users',
        Key: { userId: { S: 'test' } },
      })
    );
    console.log('GetItem result:', res);
  } catch (err) {
    console.log('GetItem error:', err.name, '-', err.message);
  }
}

testItem();
