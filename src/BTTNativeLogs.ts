import { NativeEventEmitter } from 'react-native';
import type { EmitterSubscription } from 'react-native';
import BttSdk from './BttSdk';

/**
 * Event emitted by the native modules (Android `BttSdkModule.NATIVE_LOG`, iOS `BttSdk.nativeLog`)
 * for each native SDK log line. Native only sends it when the `debug` option is on.
 */
export const NATIVE_LOG_EVENT = 'BttNativeLog';

type NativeLogLevel = 'debug' | 'info' | 'warn' | 'error';

interface NativeLog {
  level: NativeLogLevel;
  message: string;
}

const PREFIX = '[BlueTriangle native]';

/** Prints native SDK logs to the React Native console. */
class BTTNativeLogs {
  private static subscription?: EmitterSubscription;

  /**
   * Must run before `bttConfigure` so the logs written while the native SDK configures itself are
   * printed too. Safe to call again.
   */
  static startListening() {
    if (BTTNativeLogs.subscription) {
      return;
    }
    
    const emitter = new NativeEventEmitter(BttSdk);
    BTTNativeLogs.subscription = emitter.addListener(
      NATIVE_LOG_EVENT,
      (log: NativeLog) => BTTNativeLogs.print(log)
    );
  }

  static stopListening() {
    BTTNativeLogs.subscription?.remove();
    BTTNativeLogs.subscription = undefined;
  }

  private static print({ level, message }: NativeLog) {
    switch (level) {
      case 'error':
        console.error(PREFIX, message);
        break;
      case 'warn':
        console.warn(PREFIX, message);
        break;
      case 'info':
        console.info(PREFIX, message);
        break;
      default:
        // console.log rather than console.debug: DevTools hides debug (Verbose) messages by default.
        console.log(PREFIX, message);
    }
  }
}

export default BTTNativeLogs;
