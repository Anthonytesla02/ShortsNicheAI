import { NicheFinderOrchestrator } from './orchestrator';

async function main() {
  const geminiApiKey = process.env.GEMINI_API_KEY;
  
  if (!geminiApiKey) {
    console.error('❌ Error: GEMINI_API_KEY environment variable is not set');
    console.error('Please set your Gemini API key in the Replit Secrets');
    process.exit(1);
  }

  console.log('═══════════════════════════════════════════════════════');
  console.log('  YouTube Shorts Niche Finder - AI-Powered Discovery  ');
  console.log('═══════════════════════════════════════════════════════\n');

  const orchestrator = new NicheFinderOrchestrator(geminiApiKey);
  
  try {
    await orchestrator.run();
  } catch (error) {
    console.error('\n❌ Fatal error:', error);
    process.exit(1);
  }
}

main();
