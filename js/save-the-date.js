/**
 * Lagnam — Cross-Platform "Save the Date" iCalendar (.ics) Generator
 * Generates an RFC 5545 compliant calendar invitation for Apple Calendar,
 * Google Calendar, Microsoft Outlook, and other standard calendar apps.
 */

export const ICS_FILENAME = 'Purvita-Akshat-Wedding.ics';

export const WEDDING_EVENT = {
  title: 'Purvita & Akshat Wedding',
  dateDisplay: '02 February 2027',
  venue: 'H.B PATEL FARM',
  address: 'HB Patel Farm, Laxmi Pura Road',
  mapsUrl:
    'https://www.google.com/maps/place/H.B+PATEL+FARM/@22.3330158,73.1415985,17z/data=!3m1!4b1!4m6!3m5!1s0x395fc997565f9cd5:0x4a08394e26762bbd!8m2!3d22.3330158!4d73.1441734!16s%2Fg%2F11h2jv2jcx',
  timezone: 'Asia/Kolkata',
  dtStartLocal: '20270202T100000',
  dtEndLocal: '20270202T220000',
  geo: '22.3330158;73.1441734'
};

/**
 * Escapes special characters in RFC 5545 TEXT property values.
 */
export function escapeIcsText(value) {
  return String(value)
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

/**
 * Formats a Date into UTC iCalendar timestamp (YYYYMMDDTHHMMSSZ).
 */
export function formatUtcTimestamp(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return (
    date.getUTCFullYear() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    'T' +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    pad(date.getUTCSeconds()) +
    'Z'
  );
}

/**
 * Generates a unique UID per invitation download.
 */
export function createUniqueUid() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${crypto.randomUUID()}@purvitaakshat.wedding`;
  }
  const rand = Math.random().toString(36).slice(2, 10);
  return `purvita-akshat-20270202-${Date.now()}-${rand}@purvitaakshat.wedding`;
}

/**
 * Folds a single iCalendar content line to <= 75 UTF-8 octets per RFC 5545 Section 3.1.
 */
export function foldIcsLine(line) {
  const encoder = new TextEncoder();
  const maxBytes = 75;
  if (encoder.encode(line).length <= maxBytes) return line;

  const chunks = [];
  let current = '';
  let currentBytes = 0;

  for (const ch of line) {
    const chBytes = encoder.encode(ch).length;
    const limit = chunks.length === 0 ? maxBytes : maxBytes - 1; // continuation lines start with 1 space byte
    if (currentBytes + chBytes > limit && current.length > 0) {
      chunks.push(current);
      current = ch;
      currentBytes = chBytes;
    } else {
      current += ch;
      currentBytes += chBytes;
    }
  }
  if (current.length > 0) {
    chunks.push(current);
  }
  return chunks.join('\r\n ');
}

/**
 * Builds an RFC 5545 compliant iCalendar (.ics) string for Purvita & Akshat's Wedding.
 */
export function buildWeddingIcs(now = new Date(), uid = createUniqueUid()) {
  const dtStamp = formatUtcTimestamp(now);
  const locationText = `${WEDDING_EVENT.venue}, ${WEDDING_EVENT.address}`;
  const descriptionText = [
    WEDDING_EVENT.title,
    `Date: ${WEDDING_EVENT.dateDisplay}`,
    `Venue: ${WEDDING_EVENT.venue}`,
    `Address: ${WEDDING_EVENT.address}`,
    `Google Maps: ${WEDDING_EVENT.mapsUrl}`
  ].join('\n');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Purvita & Akshat Wedding//Save the Date//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcsText(WEDDING_EVENT.title)}`,
    `X-WR-TIMEZONE:${WEDDING_EVENT.timezone}`,
    'BEGIN:VTIMEZONE',
    `TZID:${WEDDING_EVENT.timezone}`,
    `X-LIC-LOCATION:${WEDDING_EVENT.timezone}`,
    'BEGIN:STANDARD',
    'TZOFFSETFROM:+0530',
    'TZOFFSETTO:+0530',
    'TZNAME:IST',
    'DTSTART:19700101T000000',
    'END:STANDARD',
    'END:VTIMEZONE',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART;TZID=${WEDDING_EVENT.timezone}:${WEDDING_EVENT.dtStartLocal}`,
    `DTEND;TZID=${WEDDING_EVENT.timezone}:${WEDDING_EVENT.dtEndLocal}`,
    `SUMMARY:${escapeIcsText(WEDDING_EVENT.title)}`,
    `LOCATION:${escapeIcsText(locationText)}`,
    `DESCRIPTION:${escapeIcsText(descriptionText)}`,
    `URL;VALUE=URI:${WEDDING_EVENT.mapsUrl}`,
    `GEO:${WEDDING_EVENT.geo}`,
    'STATUS:CONFIRMED',
    'TRANSP:OPAQUE',
    'SEQUENCE:0',
    'END:VEVENT',
    'END:VCALENDAR'
  ];

  return lines.map(foldIcsLine).join('\r\n') + '\r\n';
}

export const ANDROID_FALLBACK_MESSAGE =
  'Calendar invitation downloaded (Purvita-Akshat-Wedding.ics). Open Downloads or My Files and tap it to open in your phone\u2019s calendar app (if it opens a different calendar, clear its "Open by default" setting for .ics files).';

export const SHARE_CANCELLED_MESSAGE =
  'Calendar sharing was cancelled. Choose an option below to add the wedding to your calendar:';

export const SHARE_SUCCESS_MESSAGE =
  'Calendar invitation shared. Please confirm saving the event in your calendar app.';

export const DESKTOP_DOWNLOAD_MESSAGE =
  'Your calendar invitation (Purvita-Akshat-Wedding.ics) has been downloaded. Open it with Outlook, Apple Calendar, or your preferred calendar app to confirm saving.';

export const IOS_OPEN_MESSAGE =
  'Calendar invitation opened. Review the details and tap Add in Apple Calendar to save it.';

/**
 * Builds a prefilled Google Calendar event creation URL as an optional web alternative.
 */
export function buildGoogleCalendarUrl(event = WEDDING_EVENT) {
  const location = `${event.venue}, ${event.address}`;
  const details = [
    event.title,
    `Date: ${event.dateDisplay}`,
    `Venue: ${event.venue}`,
    `Address: ${event.address}`,
    `Google Maps: ${event.mapsUrl}`
  ].join('\n');

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: `${event.dtStartLocal}/${event.dtEndLocal}`,
    ctz: event.timezone,
    location,
    details
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/**
 * Detects the visitor's OS platform using capability hints and standard platform signals
 * without unreliable manufacturer/device-brand UA sniffing.
 * Returns: 'android' | 'ios' | 'mac' | 'windows' | 'other'
 */
export function detectCalendarPlatform(nav = typeof navigator !== 'undefined' ? navigator : {}) {
  const ua = String(nav.userAgent || '');
  const platform = String(nav.platform || '');
  const maxTouchPoints = Number(nav.maxTouchPoints || 0);

  if (/Android/i.test(ua)) {
    return 'android';
  }

  // Matches iPhone, iPad, iPod, and iPadOS 13+ (which reports Macintosh with touch points)
  if (/iPhone|iPad|iPod/i.test(ua) || /iPhone|iPad|iPod/i.test(platform) || (/Macintosh/i.test(ua) && maxTouchPoints > 1)) {
    return 'ios';
  }

  if (/Macintosh|Mac OS X|MacIntel|MacPPC|Mac68K/i.test(ua) || /Mac/i.test(platform)) {
    return 'mac';
  }

  if (/Windows|Win32|Win64|WOW64/i.test(ua) || /Win/i.test(platform)) {
    return 'windows';
  }

  return 'other';
}

/**
 * Feature-checks whether this runtime looks like a mobile/touch environment suitable for Web Share file handoff.
 */
export function isTouchCapableEnvironment(nav = typeof navigator !== 'undefined' ? navigator : {}) {
  if (Number(nav.maxTouchPoints || 0) > 0) return true;
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    try {
      return window.matchMedia('(pointer: coarse)').matches;
    } catch (_) {
      return false;
    }
  }
  return false;
}

/**
 * Identifies browser name and OS label for diagnostic logging.
 */
export function detectBrowserDiagnostics(nav = typeof navigator !== 'undefined' ? navigator : {}) {
  const ua = String(nav.userAgent || '');
  const os = detectCalendarPlatform(nav);
  const osLabelMap = {
    android: 'Android',
    ios: 'iOS',
    mac: 'macOS',
    windows: 'Windows',
    other: 'Other'
  };

  let browserName = 'Unknown';
  if (/SamsungBrowser/i.test(ua)) {
    browserName = 'Samsung Internet';
  } else if (/EdgA|EdgiOS|Edg/i.test(ua)) {
    browserName = 'Microsoft Edge';
  } else if (/OPR|Opera/i.test(ua)) {
    browserName = 'Opera';
  } else if (/Firefox|FxiOS/i.test(ua)) {
    browserName = 'Firefox';
  } else if (/Chrome|CriOS/i.test(ua)) {
    browserName = 'Chrome';
  } else if (/Safari/i.test(ua)) {
    browserName = 'Safari';
  }

  return {
    browserName,
    operatingSystem: osLabelMap[os] || 'Other'
  };
}

/**
 * Displays a small, non-intrusive ivory-and-gold calendar notice with optional alternative actions
 * (Try again, Download calendar event, Add to Google Calendar).
 */
export function showCalendarNotice(options = {}) {
  if (typeof document === 'undefined' || !document.body) return;

  const {
    message = ANDROID_FALLBACK_MESSAGE,
    showRetry = false,
    showDownload = true,
    showGoogleCalendar = true
  } = typeof options === 'string' ? { message: options } : options;

  let notice = document.getElementById('saveDateFallbackNotice');
  if (notice && notice.parentNode) {
    notice.parentNode.removeChild(notice);
  }

  notice = document.createElement('div');
  notice.id = 'saveDateFallbackNotice';
  notice.setAttribute('role', 'status');
  notice.setAttribute('aria-live', 'polite');
  notice.style.cssText = [
    'position:fixed',
    'left:50%',
    'bottom:20px',
    'transform:translateX(-50%)',
    'z-index:9998',
    'width:min(92vw, 440px)',
    'padding:14px 38px 14px 16px',
    'background:#FAF4EA',
    'color:#4A1C1A',
    'border:1.5px solid #C59B27',
    'border-radius:14px',
    'box-shadow:0 12px 32px rgba(40, 14, 12, 0.24)',
    "font-family:'Playfair Display', Georgia, serif",
    'font-size:0.9rem',
    'line-height:1.45',
    'text-align:left',
    'box-sizing:border-box'
  ].join(';');

  const textSpan = document.createElement('p');
  textSpan.className = 'save-date-notice-text';
  textSpan.style.cssText = 'margin:0;color:#4A1C1A;';
  textSpan.textContent = message;
  notice.appendChild(textSpan);

  if (showRetry || showDownload || showGoogleCalendar) {
    const actionsRow = document.createElement('div');
    actionsRow.className = 'save-date-notice-actions';
    actionsRow.style.cssText = [
      'display:flex',
      'flex-wrap:wrap',
      'gap:8px',
      'margin-top:10px'
    ].join(';');

    const pillStyle = [
      'display:inline-flex',
      'align-items:center',
      'justify-content:center',
      'padding:6px 12px',
      'border-radius:9999px',
      'font-family:"Playfair Display", Georgia, serif',
      'font-size:0.8rem',
      'font-weight:600',
      'text-decoration:none',
      'cursor:pointer',
      'line-height:1.2',
      'border:1px solid #C59B27',
      'background:#FFFDF9',
      'color:#4A1C1A'
    ].join(';');

    if (showRetry) {
      const retryBtn = document.createElement('button');
      retryBtn.type = 'button';
      retryBtn.dataset.action = 'retry';
      retryBtn.textContent = 'Try again';
      retryBtn.style.cssText = pillStyle;
      retryBtn.addEventListener('click', () => {
        handleSaveTheDate();
      });
      actionsRow.appendChild(retryBtn);
    }

    if (showDownload) {
      const dlBtn = document.createElement('button');
      dlBtn.type = 'button';
      dlBtn.dataset.action = 'download';
      dlBtn.textContent = 'Download calendar event';
      dlBtn.style.cssText = `${pillStyle};background:#6A2026;color:#FFFFFF;border-color:#6A2026;`;
      dlBtn.addEventListener('click', () => {
        downloadWeddingIcs();
        textSpan.textContent = DESKTOP_DOWNLOAD_MESSAGE;
      });
      actionsRow.appendChild(dlBtn);
    }

    if (showGoogleCalendar) {
      const gcalLink = document.createElement('a');
      gcalLink.dataset.action = 'google';
      gcalLink.href = buildGoogleCalendarUrl();
      gcalLink.target = '_blank';
      gcalLink.rel = 'noopener noreferrer';
      gcalLink.textContent = 'Add to Google Calendar';
      gcalLink.style.cssText = pillStyle;
      actionsRow.appendChild(gcalLink);
    }

    notice.appendChild(actionsRow);
  }

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.setAttribute('aria-label', 'Dismiss calendar notice');
  closeBtn.textContent = '\u00D7';
  closeBtn.style.cssText = [
    'position:absolute',
    'top:8px',
    'right:10px',
    'width:24px',
    'height:24px',
    'border:none',
    'background:transparent',
    'color:#6A2026',
    'font-size:1.15rem',
    'line-height:1',
    'cursor:pointer',
    'padding:0'
  ].join(';');
  closeBtn.addEventListener('click', () => {
    if (notice && notice.parentNode) notice.parentNode.removeChild(notice);
  });
  notice.appendChild(closeBtn);

  document.body.appendChild(notice);
}

/**
 * Backward-compatible alias for showing the calendar notice.
 */
export function showAndroidFallbackNotice(message = ANDROID_FALLBACK_MESSAGE) {
  showCalendarNotice({
    message,
    showRetry: true,
    showDownload: true,
    showGoogleCalendar: true
  });
}

/**
 * Triggers a cross-platform download of the .ics calendar invitation.
 */
export function downloadWeddingIcs(icsContent = buildWeddingIcs()) {
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const link = document.createElement('a');

  if (typeof link.download !== 'undefined' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
    const blobUrl = URL.createObjectURL(blob);
    link.href = blobUrl;
    link.download = ICS_FILENAME;
    link.rel = 'noopener';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    // Delay revocation so mobile and Safari download managers finish reading the blob
    setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
    return;
  }

  // Fallback for browsers without <a download> support (e.g., older embedded mobile webviews)
  const dataUri = `data:text/calendar;charset=utf-8,${encodeURIComponent(icsContent)}`;
  window.location.href = dataUri;
}

/**
 * Logs Android Save the Date diagnostic telemetry for device/browser testing.
 */
function logAndroidDiagnostics(diag) {
  console.info('[SaveTheDate][Android]', diag);
}

/**
 * Resolves the hosted static .ics URL relative to the current page when served over HTTP(S).
 */
export function getHostedIcsUrl() {
  if (typeof window === 'undefined' || !window.location) return null;
  if (!/^https?:$/i.test(window.location.protocol)) return null;
  try {
    return new URL(`./${ICS_FILENAME}`, window.location.href).href;
  } catch (_) {
    return null;
  }
}

/**
 * Checks on click whether the hosted static .ics file is served with text/calendar MIME
 * (so iOS Safari can hand it directly to Apple Calendar without a manual Files step).
 * Must never be called automatically during page load.
 */
export function probeHostedIcsAvailability() {
  const url = getHostedIcsUrl();
  if (!url || typeof fetch !== 'function') return Promise.resolve(false);

  return fetch(url, { method: 'HEAD' })
    .then((res) => {
      const contentType = (res.headers && res.headers.get('content-type')) || '';
      return Boolean(res.ok && /text\/calendar/i.test(contentType));
    })
    .catch(() => false);
}

/**
 * Selects a Web Share payload whose exact shape passes navigator.canShare().
 * Passing the exact same object to canShare() and share() avoids Safari/browser mismatches.
 */
export function resolveSharePayload(nav, icsFile) {
  if (!nav || typeof nav.share !== 'function' || typeof nav.canShare !== 'function' || !icsFile) {
    return null;
  }

  const candidates = [
    { files: [icsFile], title: WEDDING_EVENT.title },
    { files: [icsFile] }
  ];

  for (const candidate of candidates) {
    try {
      if (nav.canShare(candidate)) {
        return candidate;
      }
    } catch (_) {
      // Try next candidate
    }
  }

  return null;
}

/**
 * Capability-based Web Share handoff for mobile/touch browsers supporting sharing .ics Files.
 * Must be called synchronously inside the click event handler to retain user activation.
 */
export function openNativeWebShareCalendar(nav = typeof navigator !== 'undefined' ? navigator : {}, contextLabel = 'android') {
  const { browserName, operatingSystem } = detectBrowserDiagnostics(nav);
  const hasShare = Boolean(nav && typeof nav.share === 'function');
  const hasCanShare = Boolean(nav && typeof nav.canShare === 'function');
  const icsContent = buildWeddingIcs();
  const icsBlob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const icsFile = typeof File === 'function'
    ? new File([icsBlob], ICS_FILENAME, { type: 'text/calendar' })
    : null;

  const sharePayload = resolveSharePayload(nav, icsFile);
  const isShareable = Boolean(sharePayload);

  const baseDiag = {
    browserName,
    operatingSystem,
    navigatorShareAvailable: hasShare,
    navigatorCanShareAvailable: hasCanShare,
    icsFileShareable: isShareable
  };

  if (isShareable) {
    try {
      // Call navigator.share directly inside the click call stack to preserve transient user activation
      const sharePromise = nav.share(sharePayload);

      return Promise.resolve(sharePromise).then(
        () => {
          showCalendarNotice({
            message: SHARE_SUCCESS_MESSAGE,
            showRetry: false,
            showDownload: false,
            showGoogleCalendar: true
          });
          const result = {
            ...baseDiag,
            shareSheetOpened: true,
            userCancelled: false,
            fallbackDownloadTriggered: false,
            method: `${contextLabel}-web-share`
          };
          if (operatingSystem === 'Android') logAndroidDiagnostics(result);
          return result;
        },
        (err) => {
          const cancelled = Boolean(err && err.name === 'AbortError');
          if (cancelled) {
            // Do not auto-download on user cancellation; present clear alternatives instead
            showCalendarNotice({
              message: SHARE_CANCELLED_MESSAGE,
              showRetry: true,
              showDownload: true,
              showGoogleCalendar: true
            });
            const result = {
              ...baseDiag,
              shareSheetOpened: true,
              userCancelled: true,
              fallbackDownloadTriggered: false,
              method: `${contextLabel}-web-share-cancelled`
            };
            if (operatingSystem === 'Android') logAndroidDiagnostics(result);
            return result;
          }

          downloadWeddingIcs(icsContent);
          showCalendarNotice({
            message: ANDROID_FALLBACK_MESSAGE,
            showRetry: true,
            showDownload: true,
            showGoogleCalendar: true
          });
          const result = {
            ...baseDiag,
            shareSheetOpened: false,
            userCancelled: false,
            fallbackDownloadTriggered: true,
            method: `${contextLabel}-ics-fallback-error`,
            errorName: err && err.name ? err.name : 'Error'
          };
          if (operatingSystem === 'Android') logAndroidDiagnostics(result);
          return result;
        }
      );
    } catch (_) {
      // Synchronous rejection falls through to ICS download below
    }
  }

  downloadWeddingIcs(icsContent);
  showCalendarNotice({
    message: ANDROID_FALLBACK_MESSAGE,
    showRetry: true,
    showDownload: true,
    showGoogleCalendar: true
  });
  const result = {
    ...baseDiag,
    shareSheetOpened: false,
    userCancelled: false,
    fallbackDownloadTriggered: true,
    method: `${contextLabel}-ics-fallback-unsupported`
  };
  if (operatingSystem === 'Android') logAndroidDiagnostics(result);
  return Promise.resolve(result);
}

/**
 * Backward-compatible alias for Android native calendar handling.
 */
export function openAndroidNativeCalendar(nav = typeof navigator !== 'undefined' ? navigator : {}) {
  return openNativeWebShareCalendar(nav, 'android');
}

function iosDownloadFallback(icsContent) {
  downloadWeddingIcs(icsContent);
  showCalendarNotice({
    message: 'Calendar file downloaded. Tap the download icon in your browser and open Purvita-Akshat-Wedding.ics to add it to Apple Calendar.',
    showRetry: true,
    showDownload: true,
    showGoogleCalendar: true
  });
  return { method: 'ios-ics-download-fallback' };
}

/**
 * iPhone & iPad flow (runs only on explicit Save the Date click):
 * 1. Check whether the hosted text/calendar .ics URL is available over HTTP(S) and navigate to it
 *    so iOS Safari opens Apple Calendar's native "Add Event" preview sheet directly.
 * 2. Otherwise fall back to Web Share (when supported) or downloading Purvita-Akshat-Wedding.ics.
 */
export function openAppleIosCalendar(nav = typeof navigator !== 'undefined' ? navigator : {}) {
  const icsContent = buildWeddingIcs();
  const icsBlob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const icsFile = typeof File === 'function'
    ? new File([icsBlob], ICS_FILENAME, { type: 'text/calendar' })
    : null;
  const sharePayload = resolveSharePayload(nav, icsFile);
  const hostedUrl = getHostedIcsUrl();

  if (hostedUrl) {
    return probeHostedIcsAvailability().then((isHostedAvailable) => {
      if (isHostedAvailable) {
        window.location.assign(hostedUrl);
        showCalendarNotice({
          message: IOS_OPEN_MESSAGE,
          showRetry: false,
          showDownload: true,
          showGoogleCalendar: true
        });
        return { method: 'ios-hosted-ics-open', url: hostedUrl };
      }

      return iosDownloadFallback(icsContent);
    });
  }

  if (sharePayload) {
    return openNativeWebShareCalendar(nav, 'ios');
  }

  return Promise.resolve(iosDownloadFallback(icsContent));
}

/**
 * Routes Save the Date clicks using capability detection + OS awareness
 * across Android, iOS, macOS, Windows, and other platforms.
 */
export function handleSaveTheDate(nav = typeof navigator !== 'undefined' ? navigator : {}) {
  const platform = detectCalendarPlatform(nav);

  if (platform === 'android') {
    return openNativeWebShareCalendar(nav, 'android');
  }
  if (platform === 'ios') {
    return openAppleIosCalendar(nav);
  }

  // On unknown/other platforms that are touch-capable, prefer Web Share file handoff when supported
  if (platform === 'other' && isTouchCapableEnvironment(nav)) {
    return openNativeWebShareCalendar(nav, 'touch');
  }

  // Windows, macOS, and other desktop platforms download the RFC 5545 .ics invitation
  downloadWeddingIcs();
  showCalendarNotice({
    message: DESKTOP_DOWNLOAD_MESSAGE,
    showRetry: false,
    showDownload: true,
    showGoogleCalendar: true
  });
  return Promise.resolve({ method: `ics-download-${platform}` });
}

function initSaveTheDateButton() {
  const btn = document.getElementById('saveTheDateBtn');
  if (!btn) return;

  let isHandling = false;

  btn.addEventListener('click', (event) => {
    event.preventDefault();
    if (isHandling) return;
    isHandling = true;

    Promise.resolve(handleSaveTheDate()).finally(() => {
      isHandling = false;
    });
  });
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSaveTheDateButton);
  } else {
    initSaveTheDateButton();
  }
}
