#!/usr/bin/env node

import { execSync } from 'child_process';
import { readFileSync } from 'fs';
import { join } from 'path';

async function setupCloudflareKV() {
  console.log('🚀 Setting up Cloudflare KV for CodeGenius AI...\n');

  try {
    // Check if wrangler is installed
    try {
      execSync('wrangler --version', { stdio: 'pipe' });
    } catch {
      console.log('❌ Wrangler CLI is not installed. Please install it first:');
      console.log('   npm install -g wrangler');
      console.log('   or');
      console.log('   pnpm add -g wrangler');
      process.exit(1);
    }

    // Check if user is logged in
    try {
      execSync('wrangler whoami', { stdio: 'pipe' });
    } catch {
      console.log('❌ Please login to Cloudflare first:');
      console.log('   wrangler login');
      process.exit(1);
    }

    // Create KV namespace
    console.log('📦 Creating KV namespace...');
    try {
      execSync('wrangler kv namespace create KV', { stdio: 'inherit' });
      console.log('✅ KV namespace created successfully!');
    } catch (error) {
      console.log('⚠️  KV namespace may already exist or there was an error.');
    }

    // Create preview namespace
    console.log('\n📦 Creating preview KV namespace...');
    try {
      execSync('wrangler kv namespace create KV --preview', { stdio: 'inherit' });
      console.log('✅ Preview KV namespace created successfully!');
    } catch (error) {
      console.log('⚠️  Preview KV namespace may already exist or there was an error.');
    }

    console.log('\n🎉 Cloudflare KV setup completed!');
    console.log('\n📋 Next steps:');
    console.log('1. Update your wrangler.jsonc with the actual KV namespace IDs');
    console.log('2. Run: npm run build');
    console.log('3. Run: npm run deploy');
    console.log('4. Your chats will now be stored in Cloudflare KV!');

    console.log('\n💡 To manually create KV namespaces:');
    console.log('   wrangler kv namespace create KV');
    console.log('   wrangler kv namespace create KV --preview');

  } catch (error) {
    console.error('❌ Error setting up Cloudflare KV:', error.message);
    process.exit(1);
  }
}

setupCloudflareKV();