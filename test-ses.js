import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2';

// Initialize AWS SES client
const sesClient = new SESv2Client({
  region: process.env.AWS_REGION === 'eu-east-1' ? 'eu-west-1' : process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

const FROM_EMAIL = process.env.AWS_SES_FROM_EMAIL || 'noreply@freightmind.com';

console.log('AWS SES Configuration Test');
console.log('========================');
console.log('AWS_ACCESS_KEY_ID:', process.env.AWS_ACCESS_KEY_ID ? 'Set' : 'Missing');
console.log('AWS_SECRET_ACCESS_KEY:', process.env.AWS_SECRET_ACCESS_KEY ? 'Set' : 'Missing');
console.log('AWS_REGION:', process.env.AWS_REGION || 'us-east-1');
console.log('AWS_SES_FROM_EMAIL:', FROM_EMAIL);
console.log('========================');

async function testSESConnection() {
  try {
    // Test with a simple command to verify credentials
    const command = new SendEmailCommand({
      FromEmailAddress: FROM_EMAIL,
      Destination: {
        ToAddresses: [FROM_EMAIL], // Send test email to the same verified address
      },
      Content: {
        Simple: {
          Subject: {
            Data: 'FreightMind AWS SES Test',
            Charset: 'UTF-8',
          },
          Body: {
            Text: {
              Data: 'This is a test email to verify AWS SES configuration for FreightMind.',
              Charset: 'UTF-8',
            },
            Html: {
              Data: '<h2>FreightMind AWS SES Test</h2><p>This is a test email to verify AWS SES configuration.</p>',
              Charset: 'UTF-8',
            },
          },
        },
      },
    });

    console.log('Sending test email...');
    const result = await sesClient.send(command);
    console.log('✓ AWS SES test email sent successfully!');
    console.log('Message ID:', result.MessageId);
    return true;
  } catch (error) {
    console.log('✗ AWS SES test failed:');
    console.log('Error:', error.message);
    if (error.name === 'MessageRejected') {
      console.log('Tip: Make sure your FROM email address is verified in AWS SES');
    }
    if (error.name === 'InvalidParameterValue') {
      console.log('Tip: Check your AWS region and email address format');
    }
    return false;
  }
}

testSESConnection().then(() => {
  console.log('Test completed.');
}).catch(console.error);