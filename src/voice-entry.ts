import VoiceCommandSystem from './voice-commands';

async function main() {
  try {
    const voiceSystem = new VoiceCommandSystem();
    await voiceSystem.start();
  } catch (error: any) {
    console.error('❌ Error starting voice system:', error.message);
    process.exit(1);
  }
}

main(); 