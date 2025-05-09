const applySocialSharingTables = require('./db/apply-social-sharing-tables');

// Run the setup script
async function setupSocialSharing() {
  try {
    await applySocialSharingTables();
    console.log('Social sharing setup completed successfully!');
  } catch (error) {
    console.error('Setup failed:', error);
    process.exit(1);
  }
}

setupSocialSharing()
  .then(() => {
    console.log('All done!');
    process.exit(0);
  })
  .catch(err => {
    console.error('Error in setup script:', err);
    process.exit(1);
  });