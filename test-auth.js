// Simple test to check if authentication buttons are visible
import { exec } from 'child_process';

console.log('Testing authentication state...');

// Try to get the HTML content and check for auth buttons
exec('curl -s http://localhost:5173 | grep -i "sign.*in\\|sign.*up"', (error, stdout, stderr) => {
  if (error) {
    console.log('Error fetching page:', error.message);
    return;
  }
  
  if (stdout.trim()) {
    console.log('✅ Authentication buttons found in HTML:');
    console.log(stdout.trim());
  } else {
    console.log('❌ No authentication buttons found in HTML');
    console.log('This could mean:');
    console.log('1. The page is still loading (React hydration)');
    console.log('2. There are JavaScript errors preventing rendering');
    console.log('3. The authentication state is not being handled correctly');
  }
});

// Check if there are any JavaScript errors in the console
console.log('\nChecking for JavaScript errors...');
// This would require checking the browser console, but we can't do that from CLI
console.log('Please check the browser console for any JavaScript errors');