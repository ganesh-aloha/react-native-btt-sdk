import type { EmitterSubscription } from 'react-native';
import { NativeEventEmitter } from 'react-native';
import BTTDM from './BTTDM';
import BttSdk from './BttSdk';
import Logger from './Logger';
import { setInterceptionEnabled } from './networking/interceptors';
import BTTNavigationContainerTracker from './BTTNavigationContainerTracker';

/**
 * Event emitted by the native modules (Android `BttSdkModule.SDK_CONFIGURATION_CHANGE`,
 * iOS `BttSdk.sdkConfigurationChange`)
 * whenever the native SDK's session configuration changes.
 */
export const SDK_CONFIGURATION_CHANGE_EVENT = 'SdkConfigurationChange';

/**
 * Mirrors the native `SdkConfiguration` (Android `IConfigListener`, iOS `BlueTriangle.onConfigurationChanged`).
 * Values are the current native session's configuration, including its per-session sampling decisions.
 */
export interface SdkConfiguration {
  enableAllTracking: boolean;
  ignoreScreens: string[];
  enableScreenTracking: boolean;
  /** Network sample rate as a whole-number percentage (0-100). */
  networkSampleRateSDK: number;
  enableGrouping: boolean;
  groupingIdleTime: number;
  enableCrashTracking: boolean;
  enableANRTracking: boolean;
  enableMemoryWarning: boolean;
  enableLaunchTime: boolean;
  enableWebViewStitching: boolean;
  enableNetworkStateTracking: boolean;
  enableGroupingTapDetection: boolean;
  configKey: string;
  checkoutTrackingEnabled: boolean;
  checkoutClassName: string[];
  checkoutURL: string;
  checkoutAmount: number;
  checkoutCartCount: number;
  checkoutCartCountCheckout: number;
  checkoutOrderNumber: string;
  checkoutTimeValue: number;
  ignoreBreadcrumbs: string[];
  enableBreadcrumbs: boolean;
  enableAppInstall: boolean;
  enableForceRestart: boolean;
  forceRestartDuration: number;
  enableScreenResponsiveness: boolean;
  fatalErrorSampleRate: number | null;
  nonFatalErrorSampleRate: number | null;
  /** Whether the current session is sampled in for network capture. */
  shouldNetworkCapture: boolean;
  /** Whether the current session is sampled in for fatal error reporting. */
  shouldReportFatalErrors: boolean;
  /** Whether the current session is sampled in for non-fatal error reporting. */
  shouldReportNonFatalErrors: boolean;
}

class BTTSdkConfiguration {
  private static subscription?: EmitterSubscription;
  /**
   * Subscribes to native configuration changes. Must run before `bttConfigure`, because the native
   * SDK delivers the current configuration as soon as the listener is registered. Safe to call again.
   */
  static startListening() {
    if (BTTSdkConfiguration.subscription) {
      return;
    }

    const emitter = new NativeEventEmitter(BttSdk);
    BTTSdkConfiguration.subscription = emitter.addListener(
      SDK_CONFIGURATION_CHANGE_EVENT,
      (config: SdkConfiguration) => BTTSdkConfiguration.onChange(config)
    );
  }

  static stopListening() {
    BTTSdkConfiguration.subscription?.remove();
    BTTSdkConfiguration.subscription = undefined;
  }

  /** Latest configuration received from the native SDK, or undefined if none has arrived yet. */
  static get current(): SdkConfiguration | undefined {
    return BTTDM.instance.sdkConfiguration;
  }

  private static onChange(config: SdkConfiguration) {
    BTTDM.instance.sdkConfiguration = config;
    Logger.instance.log(
      `SDK configuration changed: enableAllTracking=${config.enableAllTracking}, ` +
      `shouldNetworkCapture=${config.shouldNetworkCapture}, ` +
      `shouldReportFatalErrors=${config.shouldReportFatalErrors}, ` +
      `shouldReportNonFatalErrors=${config.shouldReportNonFatalErrors}`
    );

    // Only intercept HTTP requests while the current session is sampled in for network capture.
    setInterceptionEnabled(config.shouldNetworkCapture);
    // Start or stop automatic screen tracking to match enableScreenTracking.
    BTTNavigationContainerTracker.onSdkConfigurationChanged();
  }
}

export default BTTSdkConfiguration;
