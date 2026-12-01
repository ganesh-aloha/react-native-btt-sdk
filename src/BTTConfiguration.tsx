import BTTOptions, { CrashLevel } from './BTTOptions';
import setUpInterceptors from './networking/interceptors';
import BTTDM from './BTTDM';
import BttSdk from './BttSdk';
import Logger from './Logger';
import BTTCrashTracker from './BTTCrashTracker';
import type { SdkConfiguration } from './BTTSdkConfiguration';
import BTTSdkConfiguration from './BTTSdkConfiguration';
import BTTNativeLogs from './BTTNativeLogs';

class BTTConfiguration {
  static async configure(siteId: String, bttOptions: BTTOptions) {
    const dictionary = {
      btt_site_id: siteId,
      trackAnr: bttOptions.trackAnr,
      performanceMonitoring: bttOptions.performanceMonitoring,
      performanceMonitoringInterval: bttOptions.performanceMonitoringInterval,
      memoryWarning: bttOptions.memoryWarning,
      debug: bttOptions.debug,
      launchTime: bttOptions.launchTime,
      screenTracking: bttOptions.screenTracking,
      trackNetworkState: bttOptions.trackNetworkState,
      trackAnrIntervalSec: bttOptions.trackAnrIntervalSec,
      networkSampleRate: bttOptions.networkSampleRate,
      cacheMemoryLimit: bttOptions.cacheMemoryLimit,
      cacheExpiryDuration: bttOptions.cacheExpiryDuration,
      crashLevel: bttOptions.crashLevel.toString(),
    };
    // Set before bttConfigure: native sends configuration events (logged via Logger, which checks
    // bttOptions.debug) while configure is still running.
    BTTDM.instance.bttOptions = bttOptions;
    setUpInterceptors();
    // Subscribe before bttConfigure: native delivers the current configuration as soon as
    // the listener is registered during configure.
    BTTSdkConfiguration.startListening();
    if (bttOptions.debug) {
      BTTNativeLogs.startListening();
    } else {
      BTTNativeLogs.stopListening();
    }
    const sessionId = await BttSdk.bttConfigure(dictionary);
    BTTDM.instance.sessionID = sessionId;
    Logger.instance.log(
      `Configuration Done. Options: ${bttOptions}, Session ID: ${sessionId}`
    );

    if(bttOptions.crashLevel !== CrashLevel.None) {
      BTTCrashTracker.init();
    }
  }

  static getSessionId() {
    return BTTDM.instance.sessionID;
  }

  /**
   * Latest configuration received from the native SDK, including the current
   * session's sampling decisions. Undefined until the first configuration arrives.
   */
  static getSdkConfiguration(): SdkConfiguration | undefined {
    return BTTSdkConfiguration.current;
  }
}

export default BTTConfiguration;
