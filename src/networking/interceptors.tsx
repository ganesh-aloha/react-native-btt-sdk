import BTTHTTPTracker from './BTTHTTPTracker';
import XHRInterceptor from './XHRInterceptor';

const setUpXMLHTTPRequestInterceptor = () => {
  XHRInterceptor.enableInterception();
  // One tracker per request, so overlapping requests don't mix
  const trackers = new WeakMap<XMLHttpRequest, BTTHTTPTracker>();
  var httpMethod: string;
  var requestUrl: string;

  XHRInterceptor.setOpenCallback((method: string, url: string) => {
    httpMethod = method;
    requestUrl = url;
  });

  XHRInterceptor.setSendCallback((data, request) => {
    try {
      var tracker: BTTHTTPTracker;
      if (data) {
        var dataLength = data.length?.toString() ?? '';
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
      if (request) trackers.set(request, tracker);
    } catch (e) {
      console.error(e);
    }
  });

  XHRInterceptor.setResponseCallback(
    (status, _timeout, _response, _url, _type, request) => {
      const contentType = request.getResponseHeader('Content-Type');
      const contentLength = request.getResponseHeader('Content-Length');
      trackers
        .get(request)
        ?.submitResponse(
          contentType?.split(';')[0] ?? '',
          (parseInt(contentLength ?? '', 10) || 0).toString(),
          status.toString()
        );
    }
  );
};
export default () => {
  setUpXMLHTTPRequestInterceptor();
};
