import BTTHTTPTracker from './BTTHTTPTracker';
import XHRInterceptor from './XHRInterceptor';

const setUpXMLHTTPRequestInterceptor = () => {
  XHRInterceptor.enableInterception();
  var tracker: BTTHTTPTracker;
  var httpMethod: string;
  var requestUrl: string;

  XHRInterceptor.setOpenCallback((method: string, url: string) => {
    httpMethod = method;
    requestUrl = url;
  });

  XHRInterceptor.setSendCallback((data?: any) => {
    try {
      if (data) {
        var dataLength = data.length.toString();
        tracker = new BTTHTTPTracker(
          httpMethod || 'GET',
          requestUrl,
          dataLength
        );
        tracker.start();
      } else {
        tracker = new BTTHTTPTracker(httpMethod || 'GET', requestUrl, '');
        tracker.start();
      }
    } catch (e) {
      console.error(e);
    }
  });

  var contentType: string | undefined;
  var contentSize: string;

  XHRInterceptor.setHeaderReceivedCallback(
    (
      responseContentType: string | undefined,
      responseSize: number | undefined
    ) => {
      contentType = responseContentType;
      if (responseSize !== undefined) {
        contentSize = responseSize.toString();
      }
    }
  );
  XHRInterceptor.setResponseCallback((status: number) => {
    tracker.submitResponse(
      contentType ? contentType : '',
      contentSize,
      status.toString()
    );
  });
};
/**
 * Turns HTTP interception on or off. Disabling restores the original XMLHttpRequest methods
 * and clears the callbacks, so enabling again re-installs them. Safe to call repeatedly.
 */
export const setInterceptionEnabled = (enabled: boolean) => {
  if (enabled) {
    if (!XHRInterceptor.isInterceptorEnabled()) {
      setUpXMLHTTPRequestInterceptor();
      console.log('XHRInterceptor enabled');
    }
  } else {
    XHRInterceptor.disableInterception();
    console.log('XHRInterceptor disabled');
  }
};

export default () => {
  setUpXMLHTTPRequestInterceptor();
};
