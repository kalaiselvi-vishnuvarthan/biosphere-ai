import { DynamoDBClient, ListTablesCommand, DescribeTableCommand, GetItemCommand } from '@aws-sdk/client-dynamodb';
import dotenv from 'dotenv';
dotenv.config();

const regions = ['us-east-1', 'us-east-2', 'us-west-2', 'ap-south-1', 'eu-west-1'];

async function testRegion(region) {
  const client = new DynamoDBClient({
    region,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
    },
  });

  try {
    const res = await client.send(new ListTablesCommand({}));
    console.log(`[${region}] SUCCESS! Tables:`, res.TableNames);
    return { region, success: true, tables: res.TableNames };
  } catch (err) {
    const isScp = err.message?.includes('service control policy');
    console.log(`[${region}] FAILED: ${err.name} - ${err.message.split('\n')[0]}`);
    return { region, success: false, error: err.message, isScp };
  }
}

async function testSpecificTable(region, tableName) {
  const client = new DynamoDBClient({
    region,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
    },
  });

  try {
    const res = await client.send(new DescribeTableCommand({ TableName: tableName }));
    console.log(`[${region}] DescribeTable(${tableName}) SUCCESS:`, res.Table?.TableStatus);
  } catch (err) {
    console.log(`[${region}] DescribeTable(${tableName}) FAILED: ${err.name} - ${err.message}`);
  }
}

async function main() {
  console.log('Testing regions for SCP restriction:');
  for (const reg of regions) {
    await testRegion(reg);
  }
  console.log('\nTesting specific table DescribeTable in us-east-1:');
  await testSpecificTable('us-east-1', 'BioSphere_Users');
}

main();
