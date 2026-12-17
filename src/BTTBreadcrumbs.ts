import { Linking } from 'react-native';
import BttSdk from './BttSdk';
import Logger from './Logger';

/** Sent to native as the `eventType` of a `system.event` breadcrumb. */
export type BreadcrumbEventType = 'deeplink' | 'js.error' | 'custom';

/** Native keeps the breadcrumbs in memory and sends them with every error, so keep each one short. */
const MAX_EVENT_LENGTH = 200;

/** Removes the parts of a URL that can carry personal data: credentials, query string and fragment. */
export function sanitizeUrl(url: string): string {
  return url.replace(/[?#].*$/s, '').replace(/^([^/]*:\/\/)[^/]*@/, '$1');
}

export function describeError(error: any): string {
  if (error && typeof error === 'object') {
    const name = error.name || 'Error';
    return error.message ? `${name}: ${error.message}` : String(name);
  }
  return String(error);
}

class BTTBreadcrumbs {
  private static isStarted = false;

  /** Starts the automatic breadcrumbs. Safe to call again. */
  static start() {
    if (BTTBreadcrumbs.isStarted) return;
    BTTBreadcrumbs.isStarted = true;

    BTTBreadcrumbs.trackDeepLinks();
  }

  /** Adds one breadcrumb. Never throws: a breadcrumb must not break the app. */
  static add(eventType: BreadcrumbEventType, event: string) {
    try {
      const text = String(event).trim().slice(0, MAX_EVENT_LENGTH);
      if (text) {
        BttSdk.addBreadcrumb(eventType, text);
      }
    } catch (error) {
      Logger.instance.log(`Could not add ${eventType} breadcrumb: ${error}`);
    }
  }

  static addError(eventType: BreadcrumbEventType, error: unknown) {
    try {
      BTTBreadcrumbs.add(eventType, describeError(error));
    } catch {
      // The error can't be turned into text
    }
  }

  private static trackDeepLinks() {
    const onUrl = (url: string | null) => {
      if (url) BTTBreadcrumbs.add('deeplink', sanitizeUrl(url));
    };

    try {
      Linking.addEventListener('url', ({ url }) => onUrl(url));
      Linking.getInitialURL()
        .then(onUrl)
        .catch(() => {});
    } catch (error) {
      Logger.instance.log(`Could not track deep links: ${error}`);
    }
  }
}

export default BTTBreadcrumbs;
