#!/usr/bin/env node

/**
 * Convex Migration Script
 * 
 * This script handles Convex schema migrations and initialization.
 * Run this after making changes to the Convex schema.
 * 
 * Usage: node scripts/migrate-convex.js [--dev|--prod]
 */

const { spawn } = require('child_process');
const path = require('path');

const mode = process.argv.includes('--prod') ? 'prod' : 'dev';

console.log(`🚀 Running Convex migration in ${mode} mode...`);

async function runMigration() {
  try {
    if (mode === 'dev') {
      console.log('📋 Running development migration...');
      await runCommand('npx', ['convex', 'dev', '--once', '--until-success'], {
        cwd: process.cwd(),
        env: { ...process.env, NODE_ENV: 'development' }
      });
    } else {
      console.log('📦 Running production migration...');
      await runCommand('npx', ['convex', 'deploy'], {
        cwd: process.cwd(),
        env: { ...process.env, NODE_ENV: 'production' }
      });
    }

    console.log('✅ Migration completed successfully!');
    
    // Optionally verify the deployment
    console.log('🔍 Verifying deployment...');
    await runCommand('npx', ['convex', 'codegen', '--check'], {
      cwd: process.cwd()
    });
    
    console.log('🎉 Convex migration completed successfully!');
    
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
  }
}

function runCommand(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    const proc = spawn(command, args, {
      stdio: 'inherit',
      ...options
    });
    
    proc.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Command failed with exit code ${code}`));
      }
    });
    
    proc.on('error', (error) => {
      reject(error);
    });
  });
}

// Check if we're in the right directory
if (!require('fs').existsSync('convex.config.ts')) {
  console.error('❌ convex.config.ts not found. Make sure you\'re in the project root.');
  process.exit(1);
}

runMigration();