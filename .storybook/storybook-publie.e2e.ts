import { expect, test } from '@playwright/test';
import { afficherLaStory, storiesPubliees } from './stories-publiees';

for (const story of storiesPubliees('storybook-static/index.json')) {
  test(story.titre, async ({ page }) => {
    expect(await afficherLaStory(page, story)).toEqual([]);
  });
}
