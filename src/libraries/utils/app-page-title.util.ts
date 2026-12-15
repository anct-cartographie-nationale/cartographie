export const appPageTitle =
  (appName: string) =>
  (...pageTitle: string[]): string =>
    pageTitle.length === 0 ? appName : [pageTitle.join(' - '), appName].join(' | ');
