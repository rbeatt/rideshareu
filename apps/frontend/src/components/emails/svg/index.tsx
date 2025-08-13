export const carSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-car"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></svg>`;
export const calendarSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-calendar"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg>`;
export const clockSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-clock"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`;
export const usersSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-users"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`;
export const poundsSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-pound-sterling"><path d="M18 7c0-5.333-8-5.333-8 0"/><path d="M10 7v14"/><path d="M6 21h12"/><path d="M6 13h10"/></svg>`;
export const walkingSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-person-standing"><circle cx="12" cy="5" r="1"/><path d="m9 20 3-6 3 6"/><path d="m6 8 6 2 6-2"/><path d="M12 10v4"/></svg>`;
export const bikeSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-bike"><circle cx="18.5" cy="17.5" r="3.5"/><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="15" cy="5" r="1"/><path d="M12 17.5V14l-3-3 4-3 2 3h2"/></svg>`;

export const CarImage = () => (
  // eslint-disable-next-line @next/next/no-img-element
  <img
    src={`data:image/svg+xml;base64,${btoa(carSvg)}`}
    alt="Car Icon"
    style={{ width: '24px', height: '24px' }}
  />
);

export const CalendarImage = () => (
  // eslint-disable-next-line @next/next/no-img-element
  <img
    src={`data:image/svg+xml;base64,${btoa(calendarSvg)}`}
    alt="Calendar Icon"
    style={{ width: '24px', height: '24px' }}
  />
);

export const ClockImage = () => (
  // eslint-disable-next-line @next/next/no-img-element
  <img
    src={`data:image/svg+xml;base64,${btoa(clockSvg)}`}
    alt="Clock Icon"
    style={{ width: '24px', height: '24px' }}
  />
);

export const UsersImage = () => (
  // eslint-disable-next-line @next/next/no-img-element
  <img
    src={`data:image/svg+xml;base64,${btoa(usersSvg)}`}
    alt="Users Icon"
    style={{ width: '24px', height: '24px' }}
  />
);

export const PoundsImage = () => (
  // eslint-disable-next-line @next/next/no-img-element
  <img
    src={`data:image/svg+xml;base64,${btoa(poundsSvg)}`}
    alt="Pounds Icon"
    style={{ width: '24px', height: '24px' }}
  />
);

export const WalkingImage = () => (
  // eslint-disable-next-line @next/next/no-img-element
  <img
    src={`data:image/svg+xml;base64,${btoa(walkingSvg)}`}
    alt="Pounds Icon"
    style={{ width: '24px', height: '24px' }}
  />
);

export const BikeImage = () => (
  // eslint-disable-next-line @next/next/no-img-element
  <img
    src={`data:image/svg+xml;base64,${btoa(bikeSvg)}`}
    alt="Pounds Icon"
    style={{ width: '24px', height: '24px' }}
  />
);
