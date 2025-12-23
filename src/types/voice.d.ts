declare module 'node-record-lpcm16' {
  import { Readable } from 'stream';
  
  interface RecordOptions {
    sampleRateHertz?: number;
    threshold?: number;
    verbose?: boolean;
    recordProgram?: string;
    silence?: string;
  }
  
  function start(options?: RecordOptions): Readable;
  
  export = { start };
}

declare module '@google-cloud/speech' {
  export class SpeechClient {
    constructor(options?: any);
    streamingRecognize(request: any): any;
  }
} 