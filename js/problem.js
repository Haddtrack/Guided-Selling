/*
 * Specific Problem page logic
 * Each card either opens the Solution Finder with that challenge ticked (no href),
 * or goes straight to a page (href). Needs js/ht-runtime.js loaded first.
 */
class Component extends DCLogic {
  renderVals() {
    const finder = HT_CONFIG.finderUrl;
    const join = (url, query) => url + (url.includes('?') ? '&' : '?') + query;
    const pains = [
      { id: 'cameras', img: 'cameras.svg', href: 'https://www.haddtrack.com.au/solutions/video-telematics', tag: 'Video', t: 'Cameras' },
      { id: 'nhvr', img: 'nhvr.svg', href: HT_CONFIG.fatigueUrl, tag: 'Compliance', t: 'Fatigue & NHVR compliance' },
      { id: 'digital', img: 'digital-mt801.jpg', href: HT_CONFIG.goElectronicUrl, tag: 'Go electronic', t: 'Go electronic: EWD, inspections, maintenance, higher mass & more' },
      { id: 'fbt', img: 'fbt.svg', href: 'https://www.haddtrack.com.au/services/fbt-service', tag: 'Tax', t: 'FBT survey' },
      { id: 'driver', img: 'driver.svg', href: 'https://www.haddtrack.com.au/solutions/video-telematics', tag: 'Safety', t: 'Driver behaviour & incidents' },
      { id: 'fleet', img: 'fleet.svg', href: 'https://www.haddtrack.com.au/solutions/fuel-tax-credits-ftc', tag: 'Costs', t: 'Fuel, Fuel Tax Credits & running costs' },
      { id: 'transport', img: 'transport.svg', href: HT_CONFIG.dispatchUrl, tag: 'Operations', t: 'Dispatch & customer ETAs' },
      { id: 'asset', img: 'asset-battery-tracker.png', href: HT_CONFIG.assetTrackingUrl, tag: 'Assets', t: 'Tracking trailers & equipment' },
      { id: 'reefer', img: 'reefer-temperature-sensor.png', href: HT_CONFIG.temperatureMonitoringUrl, tag: 'Cold chain', t: 'Refrigeration & temperature monitoring' },
      { id: 'byod', img: 'byod.svg', href: 'https://www.haddtrack.com.au/services/haddtracks-mobile-device-management-mdm', tag: 'Devices', t: 'Use own tablets or phones' },
      { id: 'dashboard', img: 'dashboard.svg', href: 'https://www.haddtrack.com.au/services/dashboards', tag: 'Reporting', t: 'Dashboard to meet our specific business needs' },
      { id: 'satellite', img: 'satellite.svg', href: HT_CONFIG.starlinkWifiUrl, tag: 'Coverage', t: 'Track my vehicles when they’re not on the Mobile Network' },
      { id: 'locate', img: 'locate.svg', href: 'https://www.haddtrack.com.au/contact', tag: 'Other', t: 'Something else' }
    ].map((p) => ({ ...p, img: 'assets/problems/' + p.img, href: p.href || join(finder, 'pain=' + encodeURIComponent(p.id)) }));
    return { accent: this.props.accent ?? '#DAA627', pains, finderUrl: finder };
  }
}

HT.mount(Component, 'ht-problem-template', 'ht-problem');
