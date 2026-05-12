/**
 * Lightweight User-Agent parser — no external dependencies.
 * Extracts device type, browser name+version, and OS from UA string.
 *
 * Uses Sec-CH-UA-Platform-Version client hint to correctly detect
 * Windows 11 (since Chrome reports both Win 10 and 11 as "Windows NT 10.0").
 */

export function parseUserAgent(ua = "", platformVersion = "") {
  return {
    deviceType: getDeviceType(ua),
    browser: getBrowser(ua),
    os: getOS(ua, platformVersion),
  };
}

function getDeviceType(ua) {
  if (/Mobile|Android|iPhone|iPod|Windows Phone|BlackBerry/i.test(ua)) {
    return "mobile";
  }
  if (/iPad|Tablet/i.test(ua)) {
    return "mobile"; // tablets count towards mobile slot
  }
  return "desktop";
}

function getBrowser(ua) {
  // Order matters — check specific browsers before generic ones
  const browsers = [
    { name: "Edge", regex: /Edg(?:e|A|iOS)?\/(\\d+)/ },
    { name: "Chrome", regex: /Chrome\/(\\d+)/ },
    { name: "Firefox", regex: /Firefox\/(\\d+)/ },
    { name: "Safari", regex: /Version\/(\\d+).*Safari/ },
    { name: "Opera", regex: /OPR\/(\\d+)/ },
    { name: "Samsung Browser", regex: /SamsungBrowser\/(\\d+)/ },
  ];

  for (const { name, regex } of browsers) {
    const match = ua.match(regex);
    if (match) return `${name} ${match[1]}`;
  }

  return "Unknown Browser";
}

function getOS(ua, platformVersion = "") {
  // Windows — use Client Hint to differentiate Win 10 vs Win 11
  if (/Windows NT 10/i.test(ua)) {
    // Sec-CH-UA-Platform-Version sends the real Windows version.
    // Windows 11 reports major version >= 13 in this header.
    // Format can be "13.0.0", "14.0.0", etc. or just "13" depending on the browser.
    if (platformVersion) {
      const cleaned = platformVersion.replace(/"/g, "").trim();
      const major = parseInt(cleaned.split(".")[0], 10);
      if (!isNaN(major) && major >= 13) {
        return "Windows 11";
      }
    }
    return "Windows 10";
  }
  if (/Windows NT 6.3/i.test(ua)) return "Windows 8.1";
  if (/Windows NT 6.1/i.test(ua)) return "Windows 7";

  // macOS
  const macMatch = ua.match(/Mac OS X (\d+)[._](\d+)/);
  if (macMatch) return `macOS ${macMatch[1]}.${macMatch[2]}`;

  // iOS
  const iosMatch = ua.match(/iPhone OS (\d+)_(\d+)/);
  if (iosMatch) return `iOS ${iosMatch[1]}.${iosMatch[2]}`;

  // iPad
  const ipadMatch = ua.match(/iPad.*OS (\d+)_(\d+)/);
  if (ipadMatch) return `iPadOS ${ipadMatch[1]}.${ipadMatch[2]}`;

  // Android
  const androidMatch = ua.match(/Android (\d+(?:\.\d+)?)/);
  if (androidMatch) return `Android ${androidMatch[1]}`;

  // Linux
  if (/Linux/i.test(ua)) return "Linux";

  return "Unknown OS";
}
