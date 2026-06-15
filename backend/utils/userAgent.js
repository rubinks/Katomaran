import UAParser from 'ua-parser-js';

export const parseUserAgent = (userAgent) => {
  const parser = new UAParser(userAgent);
  const result = parser.getResult();

  return {
    browser: `${result.browser.name || 'Unknown'} ${result.browser.version || ''}`.trim(),
    device: result.device.type || 'Desktop',
    os: `${result.os.name || 'Unknown'} ${result.os.version || ''}`.trim()
  };
};
